// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { UrlbarShared } from "chrome://browser/content/urlbar/UrlbarShared.mjs";

const SEARCH_MODE_ANIMATION_RESET_MS = 1000;
const SITE_SEARCH_SPACE_KEY_PREF = "zen.urlbar.site-search.space-key";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ZenSiteSearch: "resource:///modules/ZenSiteSearch.sys.mjs",
});

ChromeUtils.defineLazyGetter(
  lazy,
  "l10n",
  () => new Localization(["browser/zen-general.ftl"], true)
);

/**
 * Zen's behaviour on top of Firefox's URL bar.
 */
export class nsZenUrlbarController {
  // The URL bar session that currently replaces a new tab.
  #prevUrlbarLabel = null;
  #lastSearch = "";
  #clearTimeout = null;
  #lastTab = null;
  #openedOnTab = null;
  #drafts = new WeakMap();
  #sessionCounter = 0;
  #owner = null;

  // Search mode animation.
  #animatingSearchMode = false;
  #animatingSearchModeTimeout = null;

  #siteSearchHint = null;

  constructor() {
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "waitToClear",
      "zen.urlbar.wait-to-clear",
      0
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "showDomainOnly",
      "zen.urlbar.show-domain-only-in-sidebar",
      true
    );
  }

  init() {
    const { registerZenUrlbarProviders } = ChromeUtils.importESModule(
      "resource:///modules/ZenUBProvider.sys.mjs"
    );
    const { nsZenSiteDataPanel: ZenSiteDataPanel } = ChromeUtils.importESModule(
      "resource:///modules/ZenSiteDataPanel.sys.mjs"
    );
    registerZenUrlbarProviders();
    window.gZenSiteDataPanel = new ZenSiteDataPanel(window);
    gURLBar._zenTrimURL = this.trimURL.bind(this);
    gURLBar._setPlaceholder(null);

    window.addEventListener("Zen:UrlbarSearchModeChanged", event =>
      this.#onSearchModeChanged(event)
    );

    // Capture before the tab switch can blur the field or replace its value.
    gBrowser.tabpanels.addEventListener(
      "select",
      event => {
        if (
          event.target === gBrowser.tabpanels &&
          !gBrowser.selectedTab?.selected
        ) {
          this.#saveDraft();
        }
      },
      true
    );

    gURLBar.inputField.addEventListener("focus", () => this.#restoreDraft());
    gBrowser.addTabsProgressListener({
      onLocationChange: (browser, progress, request, location, flags) => {
        // Page-driven changes such as pushState don't end an edit.
        const sameDocument =
          flags & Ci.nsIWebProgressListener.LOCATION_CHANGE_SAME_DOCUMENT;
        if (progress.isTopLevel && (!sameDocument || browser.isNavigating)) {
          this.#drafts.delete(browser);
        }
      },
    });

    this.#initAcrylicUnderlay();
    this.#initSiteSearch();
  }

  #initAcrylicUnderlay() {
    const wrapper = document.getElementById("zen-main-app-wrapper");
    if (!wrapper) {
      return;
    }
    const underlay = document.createXULElement("box");
    underlay.id = "zen-urlbar-underlay";
    wrapper.append(underlay);

    const sync = () => {
      if (!gURLBar.hasAttribute("breakout-extend")) {
        underlay.removeAttribute("shown");
        return;
      }
      const rect = window.windowUtils.getBoundsWithoutFlushing(gURLBar);
      underlay.style.top = `${rect.top}px`;
      underlay.style.left = `${rect.left}px`;
      underlay.style.width = `${rect.width}px`;
      underlay.style.height = `${rect.height}px`;
      underlay.setAttribute("shown", "true");
    };

    new MutationObserver(sync).observe(gURLBar, {
      attributeFilter: ["breakout-extend"],
    });
    new ResizeObserver(sync).observe(gURLBar);
    window.addEventListener("resize", () => {
      window.promiseDocumentFlushed(() => {}).then(sync);
    });
  }

  get #newtabButtons() {
    return gNavToolbox.querySelectorAll("#tabs-newtab-button");
  }

  // Section: notification

  /**
   * Shows a strip along the bottom of the URL bar, replacing the one that is
   * there. Every button removes it after running its command.
   *
   * @param {object} options
   * @param {{id: string, args?: object}} options.title
   * @param {{id: string, args?: object}} [options.description]
   * @param {{l10nId: string, command?: function(): void}[]} [options.buttons]
   * @returns {Element} The notification.
   */
  showNotification({ title, description, buttons = [] }) {
    document.getElementById("zen-urlbar-notification")?.remove();
    const fragment = window.MozXULElement.parseXULToFragment(`
      <hbox id="zen-urlbar-notification" align="center">
        <image id="zen-urlbar-notification-icon" />
        <vbox id="zen-urlbar-notification-text" flex="1">
          <label id="zen-urlbar-notification-title" crop="end" />
          <label id="zen-urlbar-notification-description" crop="end" />
        </vbox>
      </hbox>
    `);
    const notification = fragment.firstElementChild;
    document.l10n.setAttributes(
      fragment.querySelector("#zen-urlbar-notification-title"),
      title.id,
      title.args
    );
    const descriptionLabel = fragment.querySelector(
      "#zen-urlbar-notification-description"
    );
    if (description) {
      document.l10n.setAttributes(
        descriptionLabel,
        description.id,
        description.args
      );
    } else {
      descriptionLabel.remove();
    }
    for (const { l10nId, command } of buttons) {
      const button = document.createXULElement("button");
      document.l10n.setAttributes(button, l10nId);
      button.addEventListener("command", () => {
        command?.();
        this.removeNotification();
        gURLBar.focus();
      });
      notification.append(button);
    }
    gURLBar.setAttribute("zen-urlbar-notification", "true");
    gURLBar.append(fragment);
    requestAnimationFrame(() => notification.setAttribute("shown", "true"));
    return notification;
  }

  removeNotification() {
    const notification = document.getElementById("zen-urlbar-notification");
    if (!notification) {
      return;
    }
    const remove = () => {
      notification.remove();
      if (!document.getElementById("zen-urlbar-notification")) {
        gURLBar.removeAttribute("zen-urlbar-notification");
      }
    };
    if (!notification.hasAttribute("shown")) {
      remove();
      return;
    }
    notification.addEventListener("transitionend", remove, { once: true });
    notification.removeAttribute("shown");
  }

  // Section: new tab replacement

  /**
   * Whether closeSeq is the URL bar session currently replacing a new tab.
   *
   * @param {number} closeSeq
   * @returns {boolean}
   */
  isOwner(closeSeq) {
    return this.#owner === closeSeq;
  }

  /**
   * Opens the floating URL bar instead of a new tab when the preference
   * allows it.
   *
   * @param {boolean} werePassedURL - Whether the new tab already has a URL.
   * @param {boolean} searchClipboard - Whether the clipboard is being searched.
   * @param {string} where - Where the tab would open ("tab", "window", ...).
   * @param {boolean} [overridePreferance] - Open regardless of the preference.
   * @param {object} [closeToken] - Receives the session id for matchesCloseToken.
   * @returns {boolean} Whether the URL bar handled the new tab.
   */
  handleNewTab(
    werePassedURL,
    searchClipboard,
    where,
    overridePreferance = false,
    closeToken = {}
  ) {
    // Keep this here. It's better to make sure every
    // call has a different token rather then forgetting
    // to increment it in one of the early returns.
    const closeSeq = ++this.#sessionCounter;
    closeToken.id = closeSeq;

    if (gZenUIManager.testingEnabled && !overridePreferance) {
      return false;
    }

    if (document.documentElement.hasAttribute("zen-welcome-stage")) {
      return false;
    }

    const shouldOpenURLBar =
      overridePreferance ||
      (gZenVerticalTabsManager._canReplaceNewTab &&
        !werePassedURL &&
        !searchClipboard &&
        where === "tab");

    if (!shouldOpenURLBar) {
      return false;
    }

    // Close the new tab popup on cmd/ctrl + t
    if (!overridePreferance && gURLBar.hasAttribute("zen-newtab")) {
      // The _zenHandleUrlbarClose holds a token in it's closure.
      // Call that instead.
      if (gURLBar._zenHandleUrlbarClose) {
        gURLBar._zenHandleUrlbarClose();
      } else {
        this.handleUrlbarClose(closeSeq);
      }
      return true;
    }

    if (this.#clearTimeout) {
      clearTimeout(this.#clearTimeout);
      this.#clearTimeout = null;
    }

    this.#lastTab = gBrowser.selectedTab;
    if (!this.#lastTab) {
      console.warn("No selected tab found when creating new tab");
      return false;
    }

    if (!this.#lastTab.closing) {
      this.#lastTab._visuallySelected = false;
    }

    this.#saveDraft();
    this.#prevUrlbarLabel = gURLBar._untrimmedValue || "";

    // A new tab starts from a clean urlbar: drop any one-off search mode
    // (e.g. the Tabs "%" filter) left over from searching in the previous
    // tab, otherwise Enter in the new tab bar stays scoped to that mode.
    // Fixes gh-17257.
    if (gURLBar.searchMode) {
      gURLBar.searchMode = null;
    }

    gURLBar._zenHandleUrlbarClose = (onSwitch, onElementPicked) =>
      this.handleUrlbarClose(closeSeq, onSwitch, onElementPicked);
    this.#owner = closeSeq;
    gURLBar.setAttribute("zen-newtab", true);

    for (const button of this.#newtabButtons) {
      button.setAttribute("in-urlbar", true);
    }

    try {
      gURLBar.search(this.#lastSearch || "");
      document.getElementById("Browser:OpenLocation").doCommand();
    } catch (e) {
      console.error("Error opening location in new tab:", e);
      this.handleUrlbarClose(closeSeq, false, false);
      return false;
    }
    return true;
  }

  /**
   * Check whether the closeToken given by handleNewTab
   * corresponds to a close event.
   *
   * @param {object} closeToken - Token previously passed to handleNewTab.
   * @param {CustomEvent} event - A ZenURLBarClosed event.
   * @returns {boolean}
   */
  matchesCloseToken(closeToken, event) {
    return (
      typeof closeToken?.id === "number" &&
      event?.detail?.closeSeq === closeToken.id
    );
  }

  // The single toolbar shows the loaded address while unfocused. Keep the edit
  // separate so that it is only shown again when the user resumes editing.
  #saveDraft() {
    const browser = gBrowser.selectedBrowser;
    if (
      !gZenVerticalTabsManager._hasSetSingleToolbar ||
      !gURLBar.focused ||
      !gURLBar.hasAttribute("usertyping") ||
      !browser?.userTypedValue ||
      browser.didStartLoadSinceLastUserTyping()
    ) {
      return;
    }
    if (!gURLBar.hasAttribute("zen-newtab")) {
      if (gURLBar.searchMode) {
        return;
      }
      this.#drafts.set(browser, browser.userTypedValue);
    }
    browser.userTypedValue = null;
  }

  #restoreDraft() {
    const browser = gBrowser.selectedBrowser;
    const value = this.#drafts.get(browser);
    if (!value || gURLBar.hasAttribute("zen-newtab")) {
      return;
    }
    this.#drafts.delete(browser);
    if (browser.userTypedValue) {
      return;
    }
    gURLBar.userTypedValue = value;
    gURLBar.setValue(value, { valueIsTyped: true });
    gURLBar.toggleAttribute("usertyping", true);
    gURLBar.setPageProxyState("invalid", false);
    gURLBar.select();

    // F6 can focus the field without opening the popup, bypassing the
    // usual revert on popup close. Switching windows also fires blur,
    // but the field keeps focus in this window until the user leaves it.
    const onBlur = () => {
      if (gURLBar.focused) {
        return;
      }
      gURLBar.inputField.removeEventListener("blur", onBlur);
      if (
        gZenVerticalTabsManager._hasSetSingleToolbar &&
        !gURLBar.view.isOpen &&
        !gURLBar.hasAttribute("zen-newtab") &&
        gBrowser.selectedBrowser === browser &&
        browser.userTypedValue === value &&
        !browser.didStartLoadSinceLastUserTyping()
      ) {
        gURLBar.handleRevert();
      }
    };
    gURLBar.inputField.addEventListener("blur", onBlur);
  }

  #clearSessionData() {
    this.#prevUrlbarLabel = null;
    this.#lastSearch = "";
  }

  /**
   * Puts the URL bar back to showing the selected tab, dropping what was
   * typed into it.
   */
  revert() {
    const isLoadingAnotherTab =
      this.#openedOnTab?.deref() !== gBrowser.selectedTab &&
      !!gBrowser.selectedBrowser.userTypedValue;
    if (!isLoadingAnotherTab) {
      gURLBar.handleRevert();
    }
  }

  /**
   * Closes the URL bar session started by handleNewTab and restores the tab
   * and URL bar state it replaced.
   *
   * @param {number} closeSeq - Session id from handleNewTab.
   * @param {boolean} [onSwitch] - Closing because the user switched tabs.
   * @param {boolean} [onElementPicked] - Closing because a result was picked.
   */
  handleUrlbarClose(closeSeq, onSwitch = false, onElementPicked = false) {
    if (gURLBar._zenHandleUrlbarClose) {
      gURLBar._zenHandleUrlbarClose = null;
    }

    const isFocusedBefore = gURLBar.focused;
    setTimeout(() => {
      /* If someone else opened the url bar in the meantime don't be
       * stingy and leave it open for them.*/
      if (this.isOwner(closeSeq)) {
        // We use this attribute on Tabbrowser::addTab
        gURLBar.removeAttribute("zen-newtab");

        const lastTab = this.#lastTab;
        if (
          lastTab &&
          !lastTab.closing &&
          lastTab.documentGlobal &&
          !lastTab.documentGlobal.closed &&
          gBrowser.selectedTab === lastTab
        ) {
          lastTab._visuallySelected = true;
          this.#lastTab = null;
        }

        for (const button of this.#newtabButtons) {
          button.removeAttribute("in-urlbar");
        }

        if (onSwitch) {
          this.#clearSessionData();
        } else {
          this.#lastSearch = gURLBar._untrimmedValue || "";
          if (this.#clearTimeout) {
            clearTimeout(this.#clearTimeout);
          }
          this.#clearTimeout = setTimeout(
            () => this.#clearSessionData(),
            this.waitToClear
          );
        }

        if (this.#prevUrlbarLabel) {
          gURLBar.setURI({
            uri: this.#prevUrlbarLabel,
            dueToTabSwitch: onSwitch,
            isSameDocument: !onSwitch,
          });
        }

        this.revert();
      }

      if (isFocusedBefore) {
        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("ZenURLBarClosed", {
              detail: { onSwitch, onElementPicked, closeSeq },
            })
          );

          if (!this.isOwner(closeSeq)) {
            return;
          }
          this.#owner = null;

          gURLBar.view.close({ elementPicked: onElementPicked });
          gURLBar.updateTextOverflow();

          if (onElementPicked && onSwitch) {
            gURLBar.setURI({ dueToTabSwitch: onSwitch });
          }

          const selectedTab = gBrowser.selectedTab;
          if (
            selectedTab &&
            selectedTab.linkedBrowser &&
            !selectedTab.closing &&
            onSwitch
          ) {
            const browserState = gURLBar.getBrowserState(
              selectedTab.linkedBrowser
            );
            if (browserState) {
              browserState.urlbarFocused = false;
            }
          }
        }, 0);
      } else if (this.isOwner(closeSeq)) {
        this.#owner = null;
      }
    }, 0);
  }

  // Section: open and close

  onUrlbarOpen() {
    this.#openedOnTab = new WeakRef(gBrowser.selectedTab);
    setTimeout(() => {
      const hadValid = gURLBar.getAttribute("pageproxystate") === "valid";
      gURLBar.setPageProxyState("invalid", false);
      gURLBar.setAttribute("had-proxystate", hadValid);
    }, 0);
  }

  onUrlbarClose() {
    gURLBar.removeAttribute("zen-inline-urlbar");
    if (gURLBar.getAttribute("had-proxystate") == "true") {
      gURLBar.setPageProxyState("valid", false);
    }
    gURLBar.removeAttribute("had-proxystate");
  }

  // Section: search mode

  #onSearchModeChanged(event) {
    if (gReduceMotion) {
      return;
    }
    const { searchMode } = event.detail;
    if (!gURLBar.hasAttribute("breakout-extend") || this.#animatingSearchMode) {
      return;
    }
    this.#animatingSearchMode = true;
    gZenUIManager.motion
      .animate(gURLBar, { scale: [1, 0.98, 1] }, { duration: 0.25 })
      .then(() => {
        this.#animatingSearchMode = false;
      });
    if (searchMode) {
      gURLBar.setAttribute("animate-searchmode", "true");
      this.#animatingSearchModeTimeout = setTimeout(() => {
        requestAnimationFrame(() => {
          gURLBar.removeAttribute("animate-searchmode");
          this.#animatingSearchModeTimeout = null;
        });
      }, SEARCH_MODE_ANIMATION_RESET_MS);
    }
  }

  /**
   * Switches the floating URL bar into Zen's commands search mode.
   *
   * @param {Event} event - The keyboard event that requested commands mode.
   */
  enableCommandsMode(event) {
    event.preventDefault();
    if (!gURLBar.hasAttribute("breakout-extend") || this.#animatingSearchMode) {
      return;
    }
    const currentSearchMode = gURLBar.getSearchMode(gBrowser.selectedBrowser);
    let searchMode = null;
    if (!currentSearchMode) {
      searchMode = {
        source: UrlbarShared.RESULT_SOURCE.ZEN_ACTIONS,
        isPreview: true,
      };
    }
    this.#resetSearchModeAnimation();
    gURLBar.searchMode = searchMode;
    gURLBar.startQuery({
      allowAutofill: false,
      event,
    });
  }

  #resetSearchModeAnimation() {
    gURLBar.removeAttribute("animate-searchmode");
    if (this.#animatingSearchModeTimeout) {
      clearTimeout(this.#animatingSearchModeTimeout);
      this.#animatingSearchModeTimeout = null;
    }
  }

  // Section: site search

  #initSiteSearch() {
    const fragment = window.MozXULElement.parseXULToFragment(`
      <html:div id="zen-site-search-hint" hidden="">
        <html:span id="zen-site-search-hint-label" />
        <html:kbd data-l10n-id="zen-site-search-hint-key" />
      </html:div>
    `);
    this.#siteSearchHint = fragment.firstElementChild;
    gURLBar.querySelector(".urlbar-input-box").after(fragment);

    this.#siteSearchHint.addEventListener("mousedown", event => {
      event.preventDefault();
      const site = this.#siteSearchCandidate;
      if (site) {
        this.#enterSiteSearch(site, event);
      }
    });

    gURLBar.inputField.addEventListener(
      "keydown",
      event => {
        const { selectionEnd, value } = gURLBar.inputField;
        if (
          event.key == " " &&
          !event.isComposing &&
          Services.prefs.getBoolPref(SITE_SEARCH_SPACE_KEY_PREF, false) &&
          selectionEnd == value.length
        ) {
          this.maybeEnterSiteSearch(event, true);
        }
      },
      true
    );

    const updateHint = () => this.#updateSiteSearchHint();
    for (const type of ["input", "keyup", "focus", "blur"]) {
      gURLBar.inputField.addEventListener(type, updateHint);
    }
    gURLBar.controller.addListener({ onQueryResults: updateHint });
    gURLBar.addEventListener("searchmodechanged", () =>
      this.#syncSiteSearchMode()
    );
  }

  /**
   * The site the URL bar would search if Tab was pressed now.
   *
   * @returns {?object}
   */
  get #siteSearchCandidate() {
    if (
      !gURLBar.focused ||
      !gURLBar.hasAttribute("breakout-extend") ||
      gURLBar.searchMode
    ) {
      return null;
    }
    const value = gURLBar.value;
    return lazy.ZenSiteSearch.match(
      gURLBar._autofillPlaceholder
        ? value.slice(0, gURLBar.inputField.selectionStart)
        : value,
      value
    );
  }

  #updateSiteSearchHint() {
    const site = this.#siteSearchCandidate;
    if (site) {
      const label = this.#siteSearchHint.firstElementChild;
      const siteName = site.engineName ?? site.name;
      if (label.dataset.name !== siteName) {
        label.dataset.name = siteName;
        label.textContent = lazy.l10n.formatValueSync("zen-site-search-hint", {
          name: siteName,
        });
      }
      const key = this.#siteSearchHint.lastElementChild;
      const keyId = Services.prefs.getBoolPref(
        SITE_SEARCH_SPACE_KEY_PREF,
        false
      )
        ? "zen-site-search-hint-key-or-space"
        : "zen-site-search-hint-key";
      if (key.dataset.l10nId !== keyId) {
        document.l10n.setAttributes(key, keyId);
      }
    }
    this.#siteSearchHint.hidden = !site;
  }

  #syncSiteSearchMode() {
    const siteId = gURLBar.searchMode?.zenSiteSearch;
    const site = siteId && lazy.ZenSiteSearch.getById(siteId);
    if (siteId && !site) {
      gURLBar.searchMode = null;
      return;
    }
    if (site) {
      gURLBar.style.setProperty("--zen-primary-color", site.color);
      const picker = window.gZenThemePicker;
      if (picker) {
        gURLBar.style.setProperty(
          "--zen-theme-shaded-dark",
          picker.toolbarTextStyles(picker.hexToRgb(site.color), false)[
            "--zen-theme-shaded-dark"
          ]
        );
      }
      gURLBar._searchModeIndicatorTitle.textContent = site.name;
      document.l10n.setAttributes(
        gURLBar.inputField,
        "urlbar-placeholder-search-mode-other-engine",
        { name: site.name }
      );
    } else {
      gURLBar.style.removeProperty("--zen-primary-color");
      gURLBar.style.removeProperty("--zen-theme-shaded-dark");
    }
    this.#updateSiteSearchHint();
  }

  #enterSiteSearch(site, event) {
    this.#resetSearchModeAnimation();
    gURLBar.searchMode = site.engineName
      ? { engineName: site.engineName, isPreview: false }
      : {
          source: UrlbarShared.RESULT_SOURCE.ZEN_SITE_SEARCH,
          zenSiteSearch: site.id,
          isPreview: false,
        };
    gURLBar.value = "";
    gURLBar.userTypedValue = "";
    gURLBar.startQuery({ allowAutofill: false, event });
  }

  /**
   * Turns a key press into a search of the site the URL bar is pointing at.
   *
   * @param {KeyboardEvent} event
   * @param {boolean} executeAction - False when the key is only being checked.
   * @returns {boolean} Whether the key was taken.
   */
  maybeEnterSiteSearch(event, executeAction) {
    if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
      return false;
    }
    const site = this.#siteSearchCandidate;
    if (!site) {
      return false;
    }
    event.preventDefault();
    if (executeAction) {
      this.#enterSiteSearch(site, event);
    }
    return true;
  }

  // Section: URL display and link handling

  /**
   * Trims the URL shown in the URL bar. In the single toolbar layout only
   * the domain is shown unless the URL bar is expanded.
   *
   * @param {string} aURL
   * @returns {string}
   */
  trimURL(aURL) {
    if (gURLBar.hasAttribute("breakout-extend")) {
      return aURL;
    }
    if (
      (gZenVerticalTabsManager._hasSetSingleToolbar && this.showDomainOnly) ||
      gZenVerticalTabsManager.isLittleWindow
    ) {
      let url = BrowserUIUtils.removeSingleTrailingSlashFromURL(aURL);
      let stripped = url.startsWith("https://") ? url.split("/")[2] : url;
      if (stripped.startsWith("www.")) {
        stripped = stripped.substring(4);
      }
      return stripped;
    }
    return BrowserUIUtils.trimURL(aURL);
  }

  #urlStringsDomainMatch(url1, url2) {
    if (!url1.startsWith("http") || !url2?.startsWith("http")) {
      return false;
    }
    return Services.io.newURI(url1).host === Services.io.newURI(url2).host;
  }

  /**
   * Opens links to other domains from a pinned tab in a new tab, when the
   * preference asks for it.
   *
   * @param {string} url - The URL about to load.
   * @param {MozBrowser} browser - The browser the load was requested in.
   * @param {string} openUILinkWhere - Firefox's choice of where to open.
   * @returns {string} Where the link should open.
   */
  getOpenUILinkWhere(url, browser, openUILinkWhere) {
    try {
      const tab = gBrowser.getTabForBrowser(browser);
      if (
        openUILinkWhere === "current" &&
        !this.#urlStringsDomainMatch(url, browser.currentURI.spec) &&
        tab.pinned &&
        Services.prefs.getBoolPref("zen.tabs.open-pinned-in-new-tab")
      ) {
        return "tab";
      }
    } catch (e) {
      console.error("Error in getOpenUILinkWhere:", e);
    }
    return openUILinkWhere;
  }
}
