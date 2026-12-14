/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  canDrawThumbnail: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  blockedText: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  canRetry: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  confirmUnblock: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  downloadString: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  isBlocked: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  joinDownloadStatus: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  retryDownload: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  transferText: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  DownloadsCommon:
    "moz-src:///browser/components/downloads/DownloadsCommon.sys.mjs",
  BrowserUtils: "resource://gre/modules/BrowserUtils.sys.mjs",
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  DownloadUtils: "resource://gre/modules/DownloadUtils.sys.mjs",
  DownloadsViewUI:
    "moz-src:///browser/components/downloads/DownloadsViewUI.sys.mjs",
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  hiddenMediaPaths: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  hideMediaPath: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  ZenLibraryMediaMenu: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
  ZenRecentFiles: "moz-src:///zen/library/ZenLibraryUtils.sys.mjs",
});

Object.defineProperty(lazy, "zenLibraryFiles", {
  get: () =>
    Cc["@mozilla.org/zen/library-files;1"].getService(Ci.nsIZenLibraryFiles),
});

const RECENT_PREFS = [
  "zen.library.media.enabled",
  "zen.library.media.recents",
  "zen.library.media.hidden",
];

const ENTRIES = 4;
const CLOSE_DELAY_MS = 200;
const FILE_MIME = "application/x-moz-file";
const BADGE_MARKUP = `
  <span class="zen-library-download-badge no-squircles">
    <svg xmlns="http://www.w3.org/2000/svg"
         class="zen-library-download-progress no-squircles"
         viewBox="0 0 31 31">
      <circle class="zen-library-download-progress-track"
              cx="15.5" cy="15.5" r="14"/>
      <circle class="zen-library-download-progress-arc"
              cx="15.5" cy="15.5" r="14" pathLength="100"/>
    </svg>
  </span>
`;

const littleWindowDownloads = new WeakSet();

function isFromLittleWindow(download) {
  if (littleWindowDownloads.has(download)) {
    return true;
  }
  const context = BrowsingContext.get(download.source?.browsingContextId ?? 0);
  if (!context?.topChromeWindow?.gZenLittleWindow) {
    return false;
  }
  littleWindowDownloads.add(download);
  return true;
}

class ZenLibraryDownloadStack {
  #button;
  #badge;
  #list;
  #library = null;
  #entries = [];
  #data;
  #downloads = [];
  #inBatch = false;
  #loaded = false;
  #recentNewDownload = false;
  #closeTimer = null;
  #contextMenuOpen = false;
  #unsubscribeRecents = null;
  #hiddenPaths = null;
  #fileMenu = null;
  #prefObserver = {
    observe: (subject, topic, pref) => {
      if (pref === "zen.library.media.hidden") {
        this.#hiddenPaths = null;
        this.#update();
      } else {
        this.#syncRecents();
      }
    },
  };

  /**
   * @param {Element} button - The library toolbar button
   */
  constructor(button) {
    this.#button = button;
    button.setAttribute("command", "cmd_zenToggleLibrary");
    button.classList.add("toolbarbutton-badge-stack-host");
    button.appendChild(this.#parse(`<box class="zen-library-sprite"/>`));
    button.appendChild(
      this.#parse(
        `<box class="toolbarbutton-badge-stack">${BADGE_MARKUP}</box>`
      )
    );
    this.#badge = button.querySelector(".zen-library-download-badge");
    this.#badge.id = "library-button-badge";
    this.#list = this.#buildList();

    button.addEventListener("mouseenter", this);
    button.addEventListener("mouseleave", this);
    this.#list.addEventListener("mouseenter", this);
    this.#list.addEventListener("mouseleave", this);
    this.#window.addEventListener("unload", this, { once: true });

    // This session's downloads, the way the downloads panel takes them.
    this.#data = lazy.DownloadsCommon.getData(this.#window);
    this.#data.addView(this);

    for (const pref of RECENT_PREFS) {
      Services.prefs.addObserver(pref, this.#prefObserver);
    }
    this.#syncRecents();
  }

  get #wantsRecents() {
    return (
      Services.prefs.getBoolPref("zen.library.media.enabled", false) &&
      Services.prefs.getBoolPref("zen.library.media.recents", false) &&
      !this.#isPrivate &&
      lazy.zenLibraryFiles.recentsAvailable
    );
  }

  #syncRecents() {
    this.#hiddenPaths = null;
    if (this.#wantsRecents) {
      this.#unsubscribeRecents ??= lazy.ZenRecentFiles.subscribe(() =>
        this.#update()
      );
    } else {
      this.#stopRecents();
    }
    this.#update();
  }

  #stopRecents() {
    this.#unsubscribeRecents?.();
    this.#unsubscribeRecents = null;
  }

  get #recentFiles() {
    return this.#unsubscribeRecents ? lazy.ZenRecentFiles.files : new Map();
  }

  get #rows() {
    this.#hiddenPaths ??= lazy.hiddenMediaPaths();
    const downloaded = new Set(
      this.#downloads.map(download => download.target?.path).filter(Boolean)
    );
    const rows = this.#downloads.map(download => ({
      download,
      time: download.startTime ? new Date(download.startTime).getTime() : 0,
    }));
    for (const file of this.#recentFiles.values()) {
      if (!downloaded.has(file.path) && !this.#hiddenPaths.has(file.path)) {
        rows.push({ file, time: file.lastModified });
      }
    }
    return rows.sort((a, b) => a.time - b.time).slice(-ENTRIES);
  }

  get #isPrivate() {
    return lazy.PrivateBrowsingUtils.isWindowPrivate(this.#window);
  }

  #markDownloadsSeen() {
    for (const win of lazy.BrowserWindowTracker.orderedWindows) {
      if (lazy.PrivateBrowsingUtils.isWindowPrivate(win) !== this.#isPrivate) {
        continue;
      }
      const stack = stacks.get(win.document);
      if (stack) {
        stack.#recentNewDownload = false;
        stack.#updateBadgeShowing();
      }
    }
  }

  destroy() {
    this.#window.removeEventListener("unload", this);
    this.#data.removeView(this);
    for (const pref of RECENT_PREFS) {
      Services.prefs.removeObserver(pref, this.#prefObserver);
    }
    this.#stopRecents();
    this.#fileMenu?.destroy();
    this.#fileMenu = null;
    this.#window.clearTimeout(this.#closeTimer);
    this.#list.remove();
  }

  get #window() {
    return this.#button.documentGlobal;
  }

  get #footButtons() {
    return this.#list.parentElement;
  }

  get #downloadsListWrapper() {
    return this.#window.document.getElementById(
      "TabsToolbar-customization-target"
    );
  }

  #parse(markup) {
    return this.#window.MozXULElement.parseXULToFragment(markup);
  }

  handleEvent(event) {
    switch (event.type) {
      case "mouseenter":
        this.#window.clearTimeout(this.#closeTimer);
        if (event.currentTarget === this.#button) {
          this.#open();
        }
        break;
      case "mouseleave":
        this.#scheduleClose();
        break;
      case "unload":
        this.destroy();
        break;
    }
  }

  #scheduleClose() {
    this.#window.clearTimeout(this.#closeTimer);
    this.#closeTimer = this.#window.setTimeout(() => {
      if (!this.#contextMenuOpen) {
        this.#close();
      }
    }, CLOSE_DELAY_MS);
  }

  #open() {
    if (this.#unsubscribeRecents) {
      lazy.ZenRecentFiles.prune();
    }
    if (
      !this.#rows.length ||
      this.#footButtons.hasAttribute("zen-library-stack-open")
    ) {
      return;
    }
    this.#aimBadge();
    this.#markDownloadsSeen();
    this.#downloadsListWrapper.removeAttribute("zen-library-stack-closing");
    for (const host of [this.#footButtons, this.#downloadsListWrapper]) {
      host.setAttribute("zen-library-stack-open", "true");
    }
    for (const { download } of this.#entries) {
      if (download?.succeeded) {
        download.refresh().catch(console.error);
      }
    }
  }

  #close() {
    if (!this.#footButtons.hasAttribute("zen-library-stack-open")) {
      return;
    }
    this.#markDownloadsSeen();
    for (const host of [this.#footButtons, this.#downloadsListWrapper]) {
      host.removeAttribute("zen-library-stack-open");
    }
    const wrapper = this.#downloadsListWrapper;
    wrapper.setAttribute("zen-library-stack-closing", "true");
    const fading = wrapper
      .getAnimations()
      .filter(animation => animation.transitionProperty === "mask-size")
      .map(animation => animation.finished);
    Promise.allSettled(fading).then(() => {
      // Opening again mid-close takes the attribute off by itself.
      if (!this.#footButtons.hasAttribute("zen-library-stack-open")) {
        wrapper.removeAttribute("zen-library-stack-closing");
      }
    });
  }

  /**
   * Points the button's badge at its matching entry's badge, where it flies
   * to as the list opens, from wherever it is right now.
   */
  #aimBadge() {
    const entry = this.#entries.find(
      candidate => candidate.download === this.#badgeDownload
    );
    if (!entry || entry.hidden) {
      this.#badge.style.removeProperty("--zen-library-badge-to-x");
      this.#badge.style.removeProperty("--zen-library-badge-to-y");
      return;
    }
    const target = entry.querySelector(".zen-library-download-badge");
    const from = this.#window.windowUtils.getBoundsWithoutFlushing(this.#badge);
    const to = target.getBoundingClientRect();
    const style = this.#window.getComputedStyle(this.#badge);
    const badgeTransform =
      style.transform === "none"
        ? new this.#window.DOMMatrixReadOnly()
        : new this.#window.DOMMatrixReadOnly(style.transform);
    // The entry is still translated down while closed; land where it ends.
    const entryTransform = this.#window.getComputedStyle(entry).transform;
    const rise =
      entryTransform === "none"
        ? 0
        : new this.#window.DOMMatrixReadOnly(entryTransform).f;
    this.#badge.style.setProperty(
      "--zen-library-badge-to-x",
      `${badgeTransform.e + to.left - from.left}px`
    );
    this.#badge.style.setProperty(
      "--zen-library-badge-to-y",
      `${badgeTransform.f + to.top - from.top - rise}px`
    );
  }

  #buildList() {
    const document = this.#window.document;
    const footButtons = document.getElementById("zen-sidebar-foot-buttons");
    // Not a widget of the toolbar, so its customization leaves it alone.
    footButtons.appendChild(
      this.#parse(
        `<box id="zen-library-download-list" skipintoolbarset="true"></box>`
      )
    );
    const list = document.getElementById("zen-library-download-list");
    for (let i = 0; i < ENTRIES; i++) {
      list.appendChild(
        this.#parse(`
          <div class="zen-library-download-list-download">
            ${BADGE_MARKUP}
            <vbox class="zen-library-download-list-title-container">
              <span class="zen-library-download-list-title"></span>
              <span class="zen-library-download-list-subtitle"></span>
            </vbox>
            <toolbarbutton class="toolbarbutton-1 zen-library-download-action no-squircles" />
          </div>
        `)
      );
    }
    this.#entries = [...list.children];
    for (const entry of this.#entries) {
      entry.setAttribute("draggable", "true");
      entry.addEventListener("dragstart", event => {
        if (entry.file) {
          this.#onFileDragStart(event, entry.file);
        } else {
          this.#onDragStart(event, entry.download);
        }
      });
      entry.addEventListener("click", event => {
        if (event.button !== 0) {
          return;
        }
        if (entry.file) {
          this.#openFile(entry.file);
        } else {
          this.#openDownload(entry.download);
        }
      });
      entry.addEventListener("contextmenu", event => {
        if (entry.file) {
          this.#showFileMenu(event, entry.file);
        } else {
          this.#showContextMenu(event, entry.download);
        }
      });
      const action = entry.querySelector(".zen-library-download-action");
      action.addEventListener("click", event => event.stopPropagation());
      action.addEventListener("command", () => {
        if (entry.file) {
          new lazy.FileUtils.File(entry.file.path).reveal();
        } else {
          this.#rowAction(entry.download);
        }
      });
    }
    return list;
  }

  /**
   * @param {object} download - Any download
   * @returns {boolean} Whether its file is there to be shown
   */
  #hasFile(download) {
    return (
      !!download?.succeeded && !download.deleted && !!download.target?.exists
    );
  }

  /**
   * What the button of an entry does.
   *
   * @param {object} download - The entry's download
   */
  #rowAction(download) {
    if (!download) {
      return;
    }
    if (!download.stopped) {
      this.#cancelDownload(download);
      return;
    }
    if (this.#hasFile(download)) {
      lazy.DownloadsCommon.showDownloadedFile(
        new lazy.FileUtils.File(download.target.path)
      );
    }
  }

  /**
   * Cancels a download under way, partial file and all.
   *
   * @param {Download} download
   */
  #cancelDownload(download) {
    if (!download || download.stopped) {
      return;
    }
    download.cancel().catch(() => {});
    download
      .removePartialData()
      .catch(console.error)
      .finally(() => download.target.refresh());
  }

  /**
   * @param {object} download
   * @returns {boolean} Whether it will be opened as soon as it is here
   */
  #opensWhenDone(download) {
    return !download.stopped && !!download.launchWhenSucceeded;
  }

  /**
   * Clicking a download that is still coming in asks for it to be opened as
   * soon as it is here, the way the downloads panel does.
   *
   * @param {object} download
   */
  #toggleOpenWhenDone(download) {
    download.launchWhenSucceeded = !download.launchWhenSucceeded;
    download._launchedFromPanel = download.launchWhenSucceeded;
    this.#updateList();
  }

  #openDownload(download) {
    if (!download.stopped) {
      this.#toggleOpenWhenDone(download);
      return;
    }
    if (lazy.isBlocked(download)) {
      lazy.confirmUnblock(
        download,
        this.#window,
        this.#openDownload.bind(this)
      );
      return;
    }
    if (download.succeeded) {
      lazy.DownloadsCommon.openDownload(download).catch(console.error);
      return;
    }
    if (lazy.canRetry(download)) {
      lazy.retryDownload(download, this.#window);
      return;
    }
    if (download.source?.url) {
      this.#window.openTrustedLinkIn(download.source.url, "tab");
    }
  }

  #openFile(file) {
    try {
      new lazy.FileUtils.File(file.path).launch();
    } catch (error) {
      this.#window.openTrustedLinkIn(PathUtils.toFileURI(file.path), "tab");
    }
  }

  #onFileDragStart(event, file) {
    const localFile = new lazy.FileUtils.File(file.path);
    if (!localFile.exists()) {
      event.preventDefault();
      return;
    }
    const { dataTransfer } = event;
    dataTransfer.mozSetDataAt(FILE_MIME, localFile, 0);
    dataTransfer.effectAllowed = "copyMove";
    dataTransfer.setData("text/uri-list", PathUtils.toFileURI(file.path));
    dataTransfer.addElement(event.currentTarget);
  }

  #showFileMenu(event, file) {
    event.preventDefault();
    event.stopPropagation();
    this.#fileMenu ??= new lazy.ZenLibraryMediaMenu(this.#window, {
      onHide: item => lazy.hideMediaPath(item.path),
      onHidden: () => {
        this.#contextMenuOpen = false;
        this.#scheduleClose();
      },
    });
    this.#contextMenuOpen = true;
    this.#fileMenu.openAtPointer(event, file);
  }

  #updateFileEntry(entry, file) {
    const badge = entry.querySelector(".zen-library-download-badge");
    badge.toggleAttribute("downloading", false);
    const preview =
      !file.cloudPlaceholder && lazy.canDrawThumbnail(file.path)
        ? PathUtils.toFileURI(file.path)
        : null;
    badge.style.setProperty(
      "--download-image",
      `${preview ? `url('${preview}'), ` : ""}url('moz-icon://${file.path}?size=32&state=normal')`
    );
    badge.querySelector(
      ".zen-library-download-progress-arc"
    ).style.strokeDasharray = "0 100";
    const name = PathUtils.filename(file.path);
    entry.querySelector(".zen-library-download-list-title").textContent = name;
    entry.setAttribute("tooltiptext", name);
    const subtitle = entry.querySelector(".zen-library-download-list-subtitle");
    subtitle.removeAttribute("data-l10n-id");
    const [size, unit] = lazy.DownloadUtils.convertByteUnits(file.size);
    const [date] = lazy.DownloadUtils.getReadableDates(
      new Date(file.lastModified)
    );
    subtitle.textContent = this.#joinStatus(`${size} ${unit}`, date);
    entry.toggleAttribute("downloading", false);
    entry.toggleAttribute("open-when-done", false);
    entry.toggleAttribute("show-in-folder", true);
    this.#window.document.l10n.setAttributes(
      entry.querySelector(".zen-library-download-action"),
      "library-downloads-show-tooltip"
    );
  }

  #onDragStart(event, download) {
    if (!this.#hasFile(download)) {
      event.preventDefault();
      return;
    }
    const file = new lazy.FileUtils.File(download.target.path);
    const { dataTransfer } = event;
    dataTransfer.mozSetDataAt(FILE_MIME, file, 0);
    dataTransfer.effectAllowed = "copyMove";
    dataTransfer.setData("text/uri-list", Services.io.newFileURI(file).spec);
    dataTransfer.addElement(event.currentTarget);
    // eslint-disable-next-line mozilla/valid-services
    Services.zen.playHapticFeedback();
  }

  #updateList() {
    const shown = this.#rows;
    const unused = ENTRIES - shown.length;
    const badgeDownload = this.#badgeDownload;
    this.#entries.forEach((entry, i) => {
      const row = shown[i - unused];
      const download = row?.download;
      entry.hidden = !row;
      entry.download = download ?? null;
      entry.file = row?.file ?? null;
      entry.toggleAttribute(
        "badge-target",
        !!download && download === badgeDownload
      );
      if (row?.file) {
        this.#updateFileEntry(entry, row.file);
        return;
      }
      if (!download) {
        return;
      }
      this.#updateBadge(
        entry.querySelector(".zen-library-download-badge"),
        download
      );
      entry.querySelector(".zen-library-download-list-title").textContent =
        this.#fileName(download);
      entry.setAttribute("tooltiptext", this.#fileName(download));
      const subtitle = entry.querySelector(
        ".zen-library-download-list-subtitle"
      );
      if (this.#opensWhenDone(download)) {
        this.#window.document.l10n.setAttributes(
          subtitle,
          "library-downloads-open-when-done"
        );
      } else {
        subtitle.removeAttribute("data-l10n-id");
        subtitle.textContent = this.#statusText(download);
      }
      entry.toggleAttribute("downloading", !download.stopped);
      entry.toggleAttribute("open-when-done", this.#opensWhenDone(download));
      // The one button an entry has calls off a download on its way in, and
      // shows the file once it is here.
      entry.toggleAttribute("show-in-folder", this.#hasFile(download));
      this.#window.document.l10n.setAttributes(
        entry.querySelector(".zen-library-download-action"),
        download.stopped
          ? "library-downloads-show-tooltip"
          : "library-downloads-cancel-tooltip"
      );
    });
    this.#window
      .promiseDocumentFlushed(() => this.#list.getBoundingClientRect().height)
      .then(height => {
        this.#downloadsListWrapper.style.setProperty(
          "--zen-library-stack-height",
          `${height}px`
        );
      });
  }

  #updateBadge(badge, download) {
    const pending = this.#isPending(download);
    badge.toggleAttribute("downloading", pending);
    if (badge === this.#badge) {
      badge.parentElement.toggleAttribute("downloading", pending);
    }
    if (download) {
      const preview = this.#previewUrl(download);
      badge.style.setProperty(
        "--download-image",
        `${preview ? `url('${preview}'), ` : ""}url('${this.#iconUrl(download)}')`
      );
    } else {
      badge.style.removeProperty("--download-image");
    }
    badge.querySelector(
      ".zen-library-download-progress-arc"
    ).style.strokeDasharray = `${
      download?.hasProgress ? download.progress : 0
    } 100`;
  }

  get #badgeDownload() {
    return (
      this.#downloads.findLast(download => this.#isPending(download)) ??
      this.#downloads.at(-1)
    );
  }

  #updateBadgeShowing() {
    this.#footButtons.toggleAttribute(
      "zen-library-badge",
      this.#isPending(this.#badgeDownload) || this.#recentNewDownload
    );
  }

  // DownloadList view

  onDownloadBatchStarting() {
    this.#inBatch = true;
  }

  onDownloadBatchEnded() {
    this.#inBatch = false;
    this.#loaded = true;
    this.#update();
  }

  onDownloadAdded(download, { insertBefore } = {}) {
    if (isFromLittleWindow(download)) {
      return;
    }
    const index = insertBefore ? this.#downloads.indexOf(insertBefore) : -1;
    if (index === -1) {
      this.#downloads.push(download);
    } else {
      this.#downloads.splice(index, 0, download);
    }
    if (this.#loaded) {
      this.#recentNewDownload = true;
    }
    this.#update();
  }

  onDownloadChanged() {
    this.#update();
  }

  onDownloadRemoved(download) {
    const index = this.#downloads.indexOf(download);
    if (index !== -1) {
      this.#downloads.splice(index, 1);
    }
    if (!this.#downloads.length) {
      this.#recentNewDownload = false;
    }
    this.#update();
  }

  #update() {
    if (this.#inBatch) {
      return;
    }
    const download = this.#badgeDownload;
    this.#updateList();
    this.#updateBadge(this.#badge, download);
    this.#updateBadgeShowing();
    this.#applyDownloadState();
  }

  /**
   * Keeps the badge download's state on the library while it is open, for
   * its downloads tab to show.
   *
   * @param {Element} library
   */
  attachLibrary(library) {
    this.#library = library;
    this.#applyDownloadState();
  }

  detachLibrary(library) {
    if (this.#library === library) {
      this.#library = null;
    }
  }

  #applyDownloadState() {
    if (!this.#library) {
      return;
    }
    const download = this.#badgeDownload;
    this.#library.toggleAttribute(
      "zen-library-downloading",
      this.#isPending(download)
    );
    this.#library.style.setProperty(
      "--zen-library-download-progress",
      `${download?.hasProgress ? Math.round(download.progress) : 0}%`
    );
  }

  // Helpers

  #fileName(download) {
    return download.target.path
      ? PathUtils.filename(download.target.path)
      : download.source.url;
  }

  /**
   * @param {object} download - The download an entry stands for
   * @returns {string|null} The finished file itself, when it is a picture
   */
  #previewUrl(download) {
    const path = download.succeeded && download.target.path;
    if (!path || !lazy.canDrawThumbnail(path)) {
      return null;
    }
    return PathUtils.toFileURI(path);
  }

  #isPending(download) {
    return (
      !!download &&
      (!download.stopped || (download.canceled && download.hasPartialData))
    );
  }

  #joinStatus(...parts) {
    return lazy.joinDownloadStatus(...parts);
  }

  #iconUrl(download) {
    if (!download.target.path) {
      return "moz-icon://.unknown?size=32";
    }
    return `moz-icon://${download.target.path}?size=32${
      download.succeeded ? "&state=normal" : ""
    }`;
  }

  #statusText(download) {
    if (!download.stopped) {
      return lazy.transferText(download, { speed: true });
    }
    if (download.deleted) {
      return lazy.downloadString("downloads-file-deleted");
    }
    if (download.succeeded) {
      if (!download.target.exists) {
        return lazy.downloadString("downloads-file-moved-or-missing");
      }
      const parsed = URL.parse(download.source.url);
      const uri = parsed && Services.io.newURI(parsed.href);
      const host = uri
        ? lazy.BrowserUtils.formatURIForDisplay(uri, { onlyBaseDomain: true })
        : "";
      const [date] = lazy.DownloadUtils.getReadableDates(
        new Date(download.endTime)
      );
      return this.#joinStatus(
        lazy.DownloadsViewUI.getSizeWithUnits(download),
        host,
        date
      );
    }
    if (download.canceled && download.hasPartialData) {
      return this.#joinStatus(
        lazy.downloadString("downloads-state-paused"),
        lazy.transferText(download)
      );
    }
    if (download.error?.becauseBlockedByParentalControls) {
      return lazy.downloadString("downloads-state-blocked-parental-controls");
    }
    if (download.error?.becauseBlockedByReputationCheck) {
      return lazy.blockedText(download);
    }
    return lazy.downloadString(
      download.canceled ? "downloads-state-canceled" : "downloads-state-failed"
    );
  }

  #contextMenuItems(download) {
    const C = lazy.DownloadsCommon;
    const state = C.stateOfDownload(download);
    const isActive =
      state === C.DOWNLOAD_DOWNLOADING || state === C.DOWNLOAD_PAUSED;
    const fileExists =
      state === C.DOWNLOAD_FINISHED &&
      download.target?.exists !== false &&
      !download.deleted;
    const sourceUrl = download.source?.originalUrl || download.source?.url;
    const items = [];
    if (state === C.DOWNLOAD_DOWNLOADING) {
      items.push({
        l10nId: "downloads-cmd-pause",
        onClick: () => download.cancel().catch(() => {}),
      });
    } else if (state === C.DOWNLOAD_PAUSED) {
      items.push({
        l10nId: "downloads-cmd-resume",
        onClick: () => download.start?.().catch(() => {}),
      });
    } else if (lazy.canRetry(download)) {
      items.push({
        l10nId: "library-downloads-menu-retry",
        onClick: () => lazy.retryDownload(download, this.#window),
      });
    }
    if (fileExists) {
      items.push({
        l10nId: "downloads-cmd-show-menuitem-2",
        onClick: () =>
          C.showDownloadedFile(new lazy.FileUtils.File(download.target.path)),
      });
    }
    if (sourceUrl) {
      items.push({
        l10nId: "downloads-cmd-go-to-download-page",
        onClick: () => this.#window.openTrustedLinkIn(sourceUrl, "tab"),
      });
      items.push({
        l10nId: "downloads-cmd-copy-download-link",
        onClick: () =>
          Cc["@mozilla.org/widget/clipboardhelper;1"]
            .getService(Ci.nsIClipboardHelper)
            .copyString(sourceUrl),
      });
    }
    items.push({ separator: true });
    if (fileExists) {
      items.push({
        l10nId: "downloads-cmd-delete-file",
        onClick: () =>
          C.deleteDownloadFiles(
            download,
            lazy.DownloadsViewUI.clearHistoryOnDelete
          ).catch(console.error),
      });
    }
    if (!isActive) {
      items.push({
        l10nId: "downloads-cmd-remove-from-history",
        onClick: () => C.deleteDownload(download).catch(console.error),
      });
    }
    if (this.#data.canRemoveFinished) {
      items.push({
        l10nId: "library-downloads-menu-clear-preview",
        onClick: () => this.#data.removeFinished(),
      });
    }
    return items;
  }

  #showContextMenu(event, download) {
    if (!download) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    const document = this.#window.document;
    const popup = document.createXULElement("menupopup");
    for (const item of this.#contextMenuItems(download)) {
      if (item.separator) {
        if (popup.lastChild && popup.lastChild.tagName !== "menuseparator") {
          popup.appendChild(document.createXULElement("menuseparator"));
        }
        continue;
      }
      const menuitem = document.createXULElement("menuitem");
      menuitem.setAttribute("data-l10n-id", item.l10nId);
      menuitem.addEventListener(
        "command",
        () => {
          try {
            item.onClick();
          } catch (ex) {
            console.error(ex);
          }
        },
        { once: true }
      );
      popup.appendChild(menuitem);
    }
    if (popup.lastChild?.tagName === "menuseparator") {
      popup.lastChild.remove();
    }
    if (!popup.childElementCount) {
      return;
    }

    this.#contextMenuOpen = true;
    popup.addEventListener(
      "popuphidden",
      () => {
        this.#contextMenuOpen = false;
        popup.remove();
        this.#scheduleClose();
      },
      { once: true }
    );
    document.getElementById("mainPopupSet").appendChild(popup);
    popup.openPopupAtScreen(event.screenX, event.screenY, true);
  }
}

const stacks = new WeakMap();

export const ZenLibraryWidget = {
  id: "zen-library-button",
  l10nId: "zen-library-button",
  _introducedByPref: "zen.library.enabled",

  onCreated(node) {
    stacks.set(node.ownerDocument, new ZenLibraryDownloadStack(node));
  },

  onDestroyed(document) {
    stacks.get(document)?.destroy();
    stacks.delete(document);
  },

  attachLibrary(library) {
    stacks.get(library.ownerDocument)?.attachLibrary(library);
  },

  detachLibrary(library) {
    stacks.get(library.ownerDocument)?.detachLibrary(library);
  },
};
