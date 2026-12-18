/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  Downloads: "resource://gre/modules/Downloads.sys.mjs",
  DownloadsCommon:
    "moz-src:///browser/components/downloads/DownloadsCommon.sys.mjs",
  DownloadUtils: "resource://gre/modules/DownloadUtils.sys.mjs",
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

Object.defineProperty(lazy, "zenLibraryFiles", {
  get: () =>
    Cc["@mozilla.org/zen/library-files;1"].getService(Ci.nsIZenLibraryFiles),
});

ChromeUtils.defineLazyGetter(lazy, "mimeService", () =>
  Cc["@mozilla.org/mime;1"].getService(Ci.nsIMIMEService)
);

ChromeUtils.defineLazyGetter(
  lazy,
  "l10n",
  () =>
    new Localization(["browser/zen-library.ftl", "browser/downloads.ftl"], true)
);

ChromeUtils.defineLazyGetter(
  lazy,
  "numberFormat",
  () => new Services.intl.NumberFormat()
);

// What a file holds

/**
 * Groups the browser cannot name on its own. Pictures, video and sound come
 * from the content type instead, so they are not listed here.
 */
const GROUP_EXTENSIONS = {
  documents:
    "pdf doc docx xls xlsx ppt pptx txt md rtf odt ods odp csv epub pages numbers key",
  archives: "zip rar 7z tar gz bz2 xz tgz zst",
  apps: "dmg pkg exe msi app deb rpm appimage apk jar",
};

/**
 * The few the browser has no type for, or types differently from how these
 * lists read them. Matroska is unknown to it, and Ogg is reported as a
 * container rather than as sound.
 */
const EXTRA_KINDS = new Map([
  ["mkv", "video"],
  ["ogg", "audio"],
]);

const GROUP_BY_EXTENSION = new Map();
for (const [group, extensions] of Object.entries(GROUP_EXTENSIONS)) {
  for (const extension of extensions.split(" ")) {
    GROUP_BY_EXTENSION.set(extension, group);
  }
}

// The library shows a space by building copies of its real tabs and folders,
// which fire the same events the real ones do.
export const LIBRARY_COPY_ATTRIBUTE = "zen-library-copy";

/**
 * Every copy is marked as it is made, tabs and folders alike, and what has to
 * be held back are the events a tab or a folder raises about itself, so the
 * element in hand is the whole answer.
 *
 * @param {EventTarget} target - What an event happened to
 * @returns {boolean} Whether it is one of the library's copies, connected or
 *   already thrown away
 */
export function isLibraryCopy(target) {
  return !!target?.hasAttribute?.(LIBRARY_COPY_ATTRIBUTE);
}

/** The groups a file can be filtered by, in the order they are offered. */
export const FILE_GROUPS = [
  "images",
  "video",
  "audio",
  ...Object.keys(GROUP_EXTENSIONS),
];

/**
 * The extensions the Media scan bothers to carry back out of a folder. What
 * a file holds is still decided by its content type (see {@link mediaKindOf})
 */
export const MEDIA_EXTENSIONS = [
  // Pictures
  ...`jpg jpeg jpe png gif webp avif bmp ico icns svg
      heic heif jxl tif tiff cr2 cr3 nef arw dng raf orf rw2`.split(/\s+/),
  // Video
  ...`mp4 m4v mov webm mkv avi wmv flv mpg mpeg mpe
      3gp 3g2 ogv mts m2ts`.split(/\s+/),
];

export const DOCUMENT_EXTENSIONS = GROUP_EXTENSIONS.documents.split(" ");

const MEDIA_HIDDEN_PREF = "zen.library.media.hidden";
const MAX_HIDDEN_MEDIA = 1000;

export function recentsExtensions() {
  return Services.prefs.getBoolPref("zen.library.media.recents.documents", true)
    ? [...MEDIA_EXTENSIONS, ...DOCUMENT_EXTENSIONS]
    : MEDIA_EXTENSIONS;
}

export function isDocument(fileName) {
  return DOCUMENT_EXTENSIONS.includes(extensionOf(fileName));
}

export function hiddenMediaPaths() {
  let paths = [];
  try {
    paths = JSON.parse(Services.prefs.getStringPref(MEDIA_HIDDEN_PREF, "[]"));
  } catch (error) {
    paths = [];
  }
  return new Set(Array.isArray(paths) ? paths : []);
}

export function hideMediaPath(path) {
  const paths = [...hiddenMediaPaths()].filter(known => known !== path);
  paths.push(path);
  Services.prefs.setStringPref(
    MEDIA_HIDDEN_PREF,
    JSON.stringify(paths.slice(-MAX_HIDDEN_MEDIA))
  );
}

const RECENT_FILES_KEPT = 300;
const RECENT_FILES_FIRST = 40;

class RecentFiles {
  #files = new Map();
  #listeners = new Set();
  #watcher = null;
  #extensions = "";
  #generation = 0;
  #ready = false;
  #readyWaiters = [];
  #prefObserver = { observe: () => this.#restart() };

  get files() {
    return this.#files;
  }

  get ready() {
    return this.#ready;
  }

  subscribe(listener) {
    this.#listeners.add(listener);
    if (this.#listeners.size === 1) {
      Services.prefs.addObserver(
        "zen.library.media.recents.documents",
        this.#prefObserver
      );
    }
    this.#start();
    return () => {
      if (!this.#listeners.delete(listener) || this.#listeners.size) {
        return;
      }
      Services.prefs.removeObserver(
        "zen.library.media.recents.documents",
        this.#prefObserver
      );
      this.#stop();
    };
  }

  whenReady(timeout) {
    if (this.#ready) {
      return Promise.resolve();
    }
    return new Promise(resolve => {
      this.#readyWaiters.push(resolve);
      lazy.setTimeout(resolve, timeout);
    });
  }

  async prune() {
    const paths = [...this.#files.keys()];
    const generation = this.#generation;
    const present = await Promise.all(
      paths.map(path => IOUtils.exists(path).catch(() => false))
    );
    if (generation !== this.#generation) {
      return;
    }
    const gone = paths.filter(
      (path, index) => !present[index] && this.#files.delete(path)
    );
    if (gone.length) {
      this.#notify(gone);
    }
  }

  #restart() {
    this.#stop();
    if (this.#listeners.size) {
      this.#start();
      this.#notify();
    }
  }

  #start() {
    const extensions = recentsExtensions();
    const key = extensions.join(",");
    if (this.#watcher && key === this.#extensions) {
      return;
    }
    this.#stop();
    this.#extensions = key;
    const generation = ++this.#generation;
    const files = lazy.zenLibraryFiles;
    try {
      this.#watcher = files.watchRecents(extensions, (added, removed) => {
        if (generation === this.#generation) {
          this.#apply(added, removed);
        }
      });
    } catch (error) {
      console.error("ZenLibrary: recent files cannot be watched", error);
    }
    const take = (found, last) => {
      if (generation !== this.#generation) {
        return;
      }
      for (const file of found) {
        if (!this.#files.has(file.path)) {
          this.#files.set(file.path, file);
        }
      }
      this.#trim();
      if (found.length || last) {
        this.#markReady();
      }
      this.#notify();
    };
    const find = (count, callback) => {
      try {
        files.findRecents(extensions, count, callback);
      } catch (error) {
        console.error("ZenLibrary: recent files cannot be found", error);
        callback([]);
      }
    };
    find(RECENT_FILES_FIRST, first => {
      take(first, false);
      if (generation === this.#generation) {
        find(RECENT_FILES_KEPT, all => take(all, true));
      }
    });
  }

  #stop() {
    this.#generation++;
    this.#watcher?.stop();
    this.#watcher = null;
    this.#extensions = "";
    this.#files.clear();
    this.#ready = false;
  }

  #markReady() {
    this.#ready = true;
    for (const resolve of this.#readyWaiters.splice(0)) {
      resolve();
    }
  }

  #apply(added, removed) {
    for (const path of removed) {
      this.#files.delete(path);
    }
    for (const file of added) {
      this.#files.set(file.path, file);
    }
    this.#trim();
    this.#notify(removed);
  }

  #trim() {
    if (this.#files.size <= RECENT_FILES_KEPT) {
      return;
    }
    const newest = [...this.#files.values()]
      .sort((a, b) => b.lastModified - a.lastModified)
      .slice(0, RECENT_FILES_KEPT);
    this.#files = new Map(newest.map(file => [file.path, file]));
  }

  #notify(removed = []) {
    for (const listener of [...this.#listeners]) {
      try {
        listener(removed);
      } catch (error) {
        console.error(error);
      }
    }
  }
}

export const ZenRecentFiles = new RecentFiles();

const NOT_DRAWN = new Set([
  "image/svg+xml",
  "image/heic",
  "image/heic-sequence",
  "image/heif",
  "image/heif-sequence",
  "image/jxl",
  "image/tiff",
  "image/x-canon-cr2",
  "image/x-nikon-nef",
  "image/x-sony-arw",
  "image/x-adobe-dng",
]);

/**
 * @param {string} fileName - A file's name, with or without its path
 * @returns {string} Its extension, lowercased, or "" when it has none
 */
export function extensionOf(fileName) {
  const name = fileName?.split(/[/\\]/).pop() ?? "";
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

const TYPE_BY_EXTENSION = new Map();

/**
 * @param {string} fileName - A file's name
 * @returns {string} What the browser believes the file holds, or "" when it
 *   has no idea
 */
export function contentTypeOf(fileName) {
  const extension = extensionOf(fileName);
  if (!extension) {
    return "";
  }
  let type = TYPE_BY_EXTENSION.get(extension);
  if (type === undefined) {
    try {
      type = lazy.mimeService.getTypeFromExtension(extension);
    } catch {
      type = "";
    }
    TYPE_BY_EXTENSION.set(extension, type);
  }
  return type;
}

/**
 * @param {string} fileName - A file's name
 * @returns {string|null} "image", "video" or "audio", or null for anything
 *   that is none of those
 */
export function mediaKindOf(fileName) {
  const type = contentTypeOf(fileName);
  for (const kind of ["image", "video", "audio"]) {
    if (type.startsWith(`${kind}/`)) {
      return kind;
    }
  }
  return EXTRA_KINDS.get(extensionOf(fileName)) ?? null;
}

/**
 * @param {string} fileName - A file's name
 * @returns {string|null} The group it belongs to, of {@link FILE_GROUPS}
 */
export function fileGroupOf(fileName) {
  const kind = mediaKindOf(fileName);
  if (kind) {
    return kind === "image" ? "images" : kind;
  }
  return GROUP_BY_EXTENSION.get(extensionOf(fileName)) ?? null;
}

/**
 * @param {string} fileName - A file's name
 * @returns {boolean} Whether the file itself can stand in for its icon
 */
export function canDrawThumbnail(fileName) {
  const type = contentTypeOf(fileName);
  return type.startsWith("image/") && !NOT_DRAWN.has(type);
}

/**
 * Why a download was stopped before it landed.
 *
 * @param {object} download - A download blocked by the reputation check
 * @returns {string} What to say about it
 */
export function blockedText(download) {
  switch (download.error?.reputationCheckVerdict) {
    case lazy.Downloads.Error.BLOCK_VERDICT_UNCOMMON:
      return downloadString("downloads-blocked-uncommon");
    case lazy.Downloads.Error.BLOCK_VERDICT_INSECURE:
      return downloadString("downloads-blocked-potentially-insecure");
    case lazy.Downloads.Error.BLOCK_VERDICT_POTENTIALLY_UNWANTED:
      return downloadString("downloads-blocked-potentially-unwanted");
    default:
      return downloadString("downloads-blocked-malware");
  }
}

/**
 * Reads one of Firefox's own download strings.
 *
 * @param {string} id - A message id from browser/downloads.ftl.
 * @param {object} [args] - Its arguments, if it takes any.
 * @returns {string} The translated text.
 */
export function downloadString(id, args) {
  return lazy.l10n.formatValueSync(id, args);
}

/**
 * Joins the parts of a download's status the way Firefox writes them.
 *
 * @param {...string} parts - The parts, of which empty ones are dropped.
 * @returns {string} The joined status.
 */
export function joinDownloadStatus(...parts) {
  return parts
    .filter(Boolean)
    .reduce((start, end) =>
      downloadString("downloads-status-separator", { start, end })
    );
}

/**
 * @param {object} download - Any download
 * @returns {boolean} Whether the reputation check stopped it
 */
export function isBlocked(download) {
  return !!download.error?.becauseBlockedByReputationCheck;
}

/**
 * @param {object} download - Any download
 * @returns {boolean} Whether there is anything to try again
 */
export function canRetry(download) {
  return (
    download.stopped &&
    !download.succeeded &&
    !isBlocked(download) &&
    (download.canceled || !!download.error)
  );
}

/**
 * Picks a download back up (see gh-15928).
 *
 * @param {object} download - A download that stopped before it was done
 * @param {Window} window - The window to download into, for the rare entry
 *   that has no download left to pick up
 */
export function retryDownload(download, window) {
  if (download.start) {
    // Errors when retrying are already reported as download failures.
    download.start().catch(() => {});
    return;
  }
  const targetName = download.target.path
    ? PathUtils.filename(download.target.path)
    : null;
  window.DownloadURL(download.source.url, targetName, window.document);
}

/**
 * Asks whether a download the reputation check stopped should be kept after
 * all, the way the downloads panel does, and does what the answer says.
 *
 * @param {object} download - A download blocked by the reputation check
 * @param {Window} window - The window to ask in
 * @param {Function} [openDownload] - Called with the download once it is
 *   unblocked, when the answer is to open it
 * @returns {Promise<void>}
 */
export function confirmUnblock(download, window, openDownload) {
  return lazy.DownloadsCommon.confirmUnblockDownload({
    verdict: download.error.reputationCheckVerdict,
    becauseBlockedByReputationCheck: true,
    window,
    dialogType: "chooseUnblock",
  })
    .then(answer => {
      switch (answer) {
        case "open":
          return download.unblock().then(() => openDownload?.(download));
        case "unblock":
          return download.unblock();
        case "confirmBlock":
          return download.confirmBlock();
        default:
          return undefined;
      }
    })
    .catch(console.error);
}

// What a download has to say for itself

/**
 * What each download's last text settled on as its time left, so that the
 * countdown moves the way it does in the downloads panel rather than with
 * every swing of the transfer rate.
 */
const lastSeconds = new WeakMap();

/**
 * @param {object} download - A download that is still coming in
 * @returns {string} What is left of it, as "1m 14s", or nothing at all while
 *   its speed gives no answer
 */
function timeLeftText(download) {
  const seconds =
    download.hasProgress && download.speed > 0
      ? (download.totalBytes - download.currentBytes) / download.speed
      : -1;
  if (seconds < 0) {
    return "";
  }
  // Only for the smoothing it does; the text it makes is the long form.
  const [, smoothed] = lazy.DownloadUtils.getTimeLeft(
    seconds,
    lastSeconds.get(download) ?? Infinity
  );
  lastSeconds.set(download, smoothed);
  const [time, unit, subTime, subUnit] =
    lazy.DownloadUtils.convertTimeUnits(smoothed);
  const format = value => lazy.numberFormat.format(value);
  return subTime > 0
    ? `${format(time)}${unit} ${format(subTime)}${subUnit}`
    : `${format(time)}${unit}`;
}

/**
 * @param {object} download - A download that is still coming in
 * @returns {string} How fast it is coming in, as "3.2 MB/s", or nothing at
 *   all while it has no speed to go by
 */
function speedText(download) {
  if (download.stopped || !(download.speed > 0)) {
    return "";
  }
  const [rate, unit] = lazy.DownloadUtils.convertByteUnits(download.speed);
  return lazy.l10n.formatValueSync("library-downloads-speed", { rate, unit });
}

/**
 * @param {object} download - A download that is still coming in
 * @param {object} [options]
 * @param {boolean} [options.speed] - Whether to say how fast it is coming in
 * @returns {string} How much of it is here, how fast it comes in and how long
 *   is left of it, as "156 MB/1.07 GB · 3.2 MB/s · 1m 14s"
 */
export function transferText(download, { speed = false } = {}) {
  const [current, currentUnit] = lazy.DownloadUtils.convertByteUnits(
    download.currentBytes
  );
  const rate = speed ? speedText(download) : "";
  if (!download.hasProgress) {
    return [`${current} ${currentUnit}`, rate].filter(Boolean).join(" · ");
  }
  const [total, totalUnit] = lazy.DownloadUtils.convertByteUnits(
    download.totalBytes
  );
  const transfer =
    currentUnit === totalUnit
      ? `${current}/${total} ${totalUnit}`
      : `${current} ${currentUnit}/${total} ${totalUnit}`;
  const left = timeLeftText(download);
  return [transfer, rate, left].filter(Boolean).join(" · ");
}

const COPIED_IMAGE_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
};
const MAX_COPIED_IMAGE_BYTES = 50 * 1024 * 1024;
const SHARE_SERVICES = ["messages", "airdrop"];

export class ZenLibraryMediaMenu {
  #window;
  #menu = null;
  #item = null;
  #onHide;
  #onHidden;

  constructor(win, { onHide = null, onHidden = null } = {}) {
    this.#window = win;
    this.#onHide = onHide;
    this.#onHidden = onHidden;
  }

  openAt(anchor, item) {
    if (!item) {
      return;
    }
    this.#item = item;
    this.#ensure().openPopup(anchor, "after_end", 0, 0, false, false);
  }

  openAtPointer(event, item) {
    if (!item) {
      return;
    }
    this.#item = item;
    this.#ensure().openPopupAtScreen(event.screenX, event.screenY, true, event);
  }

  destroy() {
    this.#menu?.remove();
    this.#menu = null;
  }

  #ensure() {
    if (this.#menu) {
      return this.#menu;
    }
    const menu = this.#window.MozXULElement.parseXULToFragment(`
      <menupopup class="zen-library-media-menu">
        <menuitem data-action="open" data-l10n-id="library-media-menu-open"/>
        <menuitem data-action="copy" data-l10n-id="library-media-menu-copy"/>
        <menuseparator class="zen-library-media-menu-share"/>
        <menuitem data-action="messages" data-l10n-id="library-media-menu-send-messages"/>
        <menuitem data-action="airdrop" data-l10n-id="library-media-menu-airdrop"/>
        <menuseparator/>
        <menuitem data-action="show" data-l10n-id="library-media-menu-show"/>
        <menuseparator class="zen-library-media-menu-hide"/>
        <menuitem data-action="hide" data-l10n-id="library-media-menu-hide"/>
      </menupopup>
    `).firstElementChild;
    menu.addEventListener("popupshowing", event => {
      if (event.target === menu) {
        this.#update();
      }
    });
    menu.addEventListener("popuphidden", event => {
      if (event.target === menu) {
        this.#onHidden?.();
      }
    });
    menu.addEventListener("command", event => {
      if (this.#item) {
        this.#run(event.target.dataset.action, this.#item);
      }
    });
    this.#window.document.getElementById("mainPopupSet").appendChild(menu);
    this.#menu = menu;
    return menu;
  }

  #entry(action) {
    return this.#menu.querySelector(`[data-action="${action}"]`);
  }

  #update() {
    const item = this.#item;
    this.#window.document.l10n.setAttributes(
      this.#entry("copy"),
      this.#copiesImage(item)
        ? "library-media-menu-copy-image"
        : "library-media-menu-copy"
    );
    let canShare = false;
    for (const service of SHARE_SERVICES) {
      const shown = this.#canShare(item, service);
      this.#entry(service).hidden = !shown;
      canShare ||= shown;
    }
    this.#menu.querySelector(".zen-library-media-menu-share").hidden =
      !canShare;
    this.#entry("hide").hidden = !this.#onHide;
    this.#menu.querySelector(".zen-library-media-menu-hide").hidden =
      !this.#onHide;
  }

  #run(action, item) {
    switch (action) {
      case "open":
        try {
          new lazy.FileUtils.File(item.path).launch();
        } catch (error) {
          this.#window.openTrustedLinkIn(PathUtils.toFileURI(item.path), "tab");
        }
        break;
      case "show":
        new lazy.FileUtils.File(item.path).reveal();
        break;
      case "copy":
        this.#copy(item);
        break;
      case "messages":
      case "airdrop":
        try {
          lazy.zenLibraryFiles.shareFile(item.path, action);
        } catch (error) {
          console.error("ZenLibraryMediaMenu: the file was not shared", error);
        }
        break;
      case "hide":
        this.#onHide?.(item);
        break;
    }
  }

  #canShare(item, service) {
    try {
      return lazy.zenLibraryFiles.canShareFile(item.path, service);
    } catch (error) {
      return false;
    }
  }

  #copiesImage(item) {
    return (
      !!COPIED_IMAGE_TYPES[extensionOf(item.path)] && !item.cloudPlaceholder
    );
  }

  async #copy(item) {
    const transferable = Cc[
      "@mozilla.org/widget/transferable;1"
    ].createInstance(Ci.nsITransferable);
    transferable.init(this.#window.docShell.QueryInterface(Ci.nsILoadContext));
    const image = await this.#decodeImage(item);
    if (image) {
      transferable.addDataFlavor("application/x-moz-nativeimage");
      transferable.setTransferData("application/x-moz-nativeimage", image);
    }
    transferable.addDataFlavor("application/x-moz-file");
    transferable.setTransferData(
      "application/x-moz-file",
      new lazy.FileUtils.File(item.path)
    );
    Services.clipboard.setData(
      transferable,
      null,
      Services.clipboard.kGlobalClipboard
    );
  }

  async #decodeImage(item) {
    const type = COPIED_IMAGE_TYPES[extensionOf(item.path)];
    if (
      !type ||
      !this.#copiesImage(item) ||
      item.size > MAX_COPIED_IMAGE_BYTES ||
      lazy.zenLibraryFiles.isCloudPlaceholder(item.path)
    ) {
      return null;
    }
    try {
      const bytes = await IOUtils.read(item.path);
      return Cc["@mozilla.org/image/tools;1"]
        .getService(Ci.imgITools)
        .decodeImageFromArrayBuffer(bytes.buffer, type);
    } catch (error) {
      return null;
    }
  }
}
