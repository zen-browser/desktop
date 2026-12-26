/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { JSONFile } from "resource://gre/modules/JSONFile.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  backend: {
    service: "@mozilla.org/zen/boosts-backend;1",
    iid: Ci.nsIZenBoostsBackend,
  },
});

class nsZenBoostsManager {
  registeredDomains = new Map(); // <domain, { boosts: <id, boostEntry>, activeBoostID: null }>

  #saveFilename = "zen-boosts.jsonlz4";

  #file = null;

  static OBSERVED_TOPICS = ["zen-boost-applied", "zen-space-gradient-update"];

  static CODE_FILES = [
    ["customCSS", "css"],
    ["customJS", "js"],
  ];

  constructor() {
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "boostsEnabledPref",
      "zen.boosts.enabled",
      true,
      () => this.#syncAllBoostsToBackend()
    );
    for (const topic of nsZenBoostsManager.OBSERVED_TOPICS) {
      Services.obs.addObserver(this, topic);
    }
    this.#readBoostsFromStore(() => {
      this.#syncWorkspaceAccents();
      this.#syncAllBoostsToBackend();
      this.notify();
    });
  }

  init() {}

  observe(subject, topic) {
    switch (topic) {
      case "zen-boost-applied":
        this.#applySizeOverride(subject);
        break;
      case "zen-space-gradient-update":
        this.#syncWorkspaceAccents();
        break;
    }
  }

  #syncBoostToBackend(domain) {
    const enabled = this.boostsEnabledPref && !Services.appinfo.inSafeMode;
    if (enabled && this.registeredBoostForDomain(domain)) {
      const { boostData } = this.loadActiveBoostFromStore(domain).boostEntry;
      lazy.backend.setBoostForDomain(domain, boostData);
    } else {
      lazy.backend.removeBoostForDomain(domain);
    }
  }

  #syncAllBoostsToBackend() {
    lazy.backend.removeAllBoosts();
    for (const domain of this.registeredDomains.keys()) {
      this.#syncBoostToBackend(domain);
    }
  }

  #syncWorkspaceAccents() {
    for (const win of Services.wm.getEnumerator("navigator:browser")) {
      const colors =
        win.gZenWorkspaces?.getActiveWorkspace()?.theme?.gradientColors ?? [];
      const primary = colors.find(color => color.isPrimary) ?? colors[0];
      if (primary?.c) {
        lazy.backend.setWorkspaceAccent(win.browsingContext, ...primary.c);
      }
    }
  }

  #applySizeOverride(windowGlobal) {
    const domain = windowGlobal.documentURI?.asciiHost;
    const browser = windowGlobal.browsingContext.top.embedderElement;
    if (!domain || !browser || !this.registeredBoostForDomain(domain)) {
      return;
    }
    const { boostData } = this.loadActiveBoostFromStore(domain).boostEntry;
    this.updateBoostSizeOverride(browser, boostData.sizeOverride);
  }

  updateBoostSizeOverride(browser, sizeOverride, disable = false) {
    if (
      sizeOverride &&
      isFinite(sizeOverride) &&
      (sizeOverride !== 1 || disable)
    ) {
      browser.documentGlobal.FullZoom?.setZoom(sizeOverride, browser);
    }
  }

  /**
   * @returns {object} New domain entry with empty boost map and active boost id
   */
  #createDomainEntry() {
    return {
      boostEntries: new Map(), // <id, boostEntry>
      activeBoostId: null,
    };
  }

  /**
   * Will get or create a domain entry for the given domain
   *
   * @param {string} domain - The domain of which the data will be fetched
   * @returns {object} The domain entry
   */
  #getOrCreateDomainEntry(domain) {
    if (!this.registeredDomains.has(domain)) {
      this.registeredDomains.set(domain, this.#createDomainEntry());
    }
    return this.registeredDomains.get(domain);
  }

  /**
   * Will get a domain entry for the given domain
   *
   * @param {string} domain - The domain of which the data will be fetched
   * @returns {object|null} The domain entry
   */
  #getDomainEntry(domain) {
    if (!this.registeredDomains.has(domain)) {
      return null;
    }
    return this.registeredDomains.get(domain);
  }

  /**
   * Will delete the domain entry for a domain
   *
   * @param {string} domain - The given domain
   */
  #deleteDomainEntry(domain) {
    if (this.registeredDomains.has(domain)) {
      this.registeredDomains.delete(domain);
    }
  }

  /**
   * Gets the active boost id for a given domain
   *
   * @param {string} domain - The target domain
   * @returns {string | null} Will return the active boost id or null
   */
  getActiveBoostId(domain) {
    const domainEntry = this.#getDomainEntry(domain);
    if (domainEntry) {
      return domainEntry.activeBoostId;
    }
    return null;
  }

  /**
   * Deletes a boost for the specified domain and persists the change to disk.
   *
   * @param {object} boost - The targeted boost.
   */
  deleteBoost(boost) {
    const { domain, id } = boost;

    if (this.registeredDomains.has(domain)) {
      let domainEntry = this.#getOrCreateDomainEntry(domain);
      if (domainEntry.boostEntries.has(id)) {
        domainEntry.boostEntries.delete(id);
      }
      if (domainEntry.activeBoostId == id) {
        domainEntry.activeBoostId = null;
      }

      if (domainEntry.boostEntries.size === 0) {
        this.#deleteDomainEntry(domain);
      }
    }

    this.#syncBoostToBackend(domain);
    this.notify();

    this.#writeToDisk(this.registeredDomains);
  }

  /**
   * @returns {object} Returns a new empty boost entry
   */
  getEmptyBoostEntry() {
    return {
      boostData: {
        boostName: "My Boost",

        /* These initial values depend on
        each other. Changing one means having to
        recalculate all of them manually. */
        dotAngleDeg: 131.61,
        dotPos: { x: 0.76, y: 0.66 },
        dotDistance: 0.91,

        secondaryDotAngleDegDelta: 55,
        secondaryDotPos: { x: 0.5, y: 0.81 },

        brightness: 0.5,
        saturation: 0.5,
        contrast: 0.75,

        fontFamily: "",

        enableColorBoost: false,
        smartInvert: false,

        // Choses theme based on Zen's workspace theme
        autoTheme: false,

        textCaseOverride: "none",
        sizeOverride: 1,

        zapSelectors: [],
        focusSelectors: [],
        customCSS: "",
        customJS: "",

        changeWasMade: false,
      },
    };
  }

  /**
   * Will create a new boost
   *
   * @param {string} domain - The domain which will be affected by the boost
   * @returns {object|null} The created boost with { id, domain, boostEntry: { boostData } } or null
   */
  createNewBoost(domain) {
    if (!domain) {
      console.error("[ZenBoostsManager] Domain expected but got null.");
      return null;
    }

    const id = crypto.randomUUID();
    const boostEntry = this.getEmptyBoostEntry(domain);

    const domainEntry = this.#getOrCreateDomainEntry(domain);
    domainEntry.boostEntries.set(id, boostEntry);

    const boost = { id, domain, boostEntry };
    return boost;
  }

  /**
   * Loads the boost configuration for the specified domain from storage.
   *
   * @param {string} domain - The domain for which to load the boost
   * @returns {object[] | null} All boosts for the domain or null
   */
  loadBoostsFromStore(domain) {
    if (!domain) {
      console.error("[ZenBoostsManager] Domain expected but got null.");
    }

    const boosts = [];
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      domainEntry.boostEntries.forEach((value, key) => {
        const boost = { id: key, domain, boostEntry: value };
        boosts.push(boost);
      });
      return boosts;
    }
    return null;
  }

  /**
   * Loads the boost for the specified domain and id from storage.
   * If no boost is present, a new one will be created.
   *
   * @param {string} domain - The domain of the boost
   * @param {string} id - The id of the boost
   * @returns {object} Returns the boost with { id, domain, boostEntry: { boostData } }
   */
  loadBoostFromStore(domain, id) {
    if (!domain) {
      console.error("[ZenBoostsManager] Domain expected but got null.");
    }
    if (!id) {
      console.error("[ZenBoostsManager] ID expected but got null.");
    }

    const domainEntry = this.#getOrCreateDomainEntry(domain);

    if (domainEntry.boostEntries.has(id)) {
      const boostEntry = domainEntry.boostEntries.get(id);
      return { id, domain, boostEntry };
    }
    const boost = this.createNewBoost(domain);
    return boost;
  }

  /**
   * Loads the active boost for the specified domain from storage.
   *
   * @param {string} domain - The domain of the boost
   * @returns {object | null} Returns the boost with { id, domain, boostEntry: { boostData } } or null
   */
  loadActiveBoostFromStore(domain) {
    if (!domain) {
      console.error("[ZenBoostsManager] Domain expected but got null.");
    }

    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      if (domainEntry.boostEntries.size === 0) {
        return this.createNewBoost(domain);
      }

      if (domainEntry.boostEntries.has(domainEntry.activeBoostId)) {
        const boostEntry = domainEntry.boostEntries.get(
          domainEntry.activeBoostId
        );
        return { id: domainEntry.activeBoostId, domain, boostEntry };
      }
    }

    return null;
  }

  /**
   * Returns the selector list of a boost for the given mode.
   *
   * @param {object} boostData - The boost data
   * @param {string} mode - "zap" or "focus"
   * @returns {Array} The entries of that mode
   */
  #selectorsForMode(boostData, mode) {
    const key = mode === "focus" ? "focusSelectors" : "zapSelectors";
    if (!boostData[key]) {
      boostData[key] = [];
    }
    return boostData[key];
  }

  /**
   * Adds the zap selector to the selectors list and updates the website.
   *
   * @param {string} selector - Selector which will hide the elements
   * @param {string} domain - Domain of the target boost
   * @param {string} [mode] - "zap" hides the elements, "focus" hides everything else
   */
  addZapSelectorToActive(selector, domain, mode = "zap") {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      console.error("[ZenBoostsManager] Active boost is null");
      return;
    }

    if (!this.isSafeSelector(selector)) {
      return;
    }

    const entries = this.#selectorsForMode(boost.boostEntry.boostData, mode);
    if (!entries.includes(selector)) {
      entries.push(selector);
    }

    this.updateBoost(boost);
  }

  /**
   * Removes the zap selector to the selectors list and updates the website.
   *
   * @param {string} selector - Selector which will no longer hide the elements
   * @param {string} domain - Domain of the target boost
   * @param {string} [mode] - The list it was added to, "zap" or "focus"
   */
  removeZapSelectorToActive(selector, domain, mode = "zap") {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      console.error("[ZenBoostsManager] Active boost is null");
      return;
    }

    const entries = this.#selectorsForMode(boost.boostEntry.boostData, mode);
    const i = entries.indexOf(selector);
    if (i !== -1) {
      entries.splice(i, 1);
    }

    this.updateBoost(boost);
  }

  /**
   * Makes the boost at the domain with the id active
   *
   * @param {string} domain The target domain
   * @param {string} id The target boost id
   */
  makeBoostActiveForDomain(domain, id) {
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      if (domainEntry.boostEntries.has(id)) {
        domainEntry.activeBoostId = id;
      }
    }

    Services.obs.notifyObservers(null, "zen-boosts-active-change", { id });

    this.#writeToDisk(this.registeredDomains);
    this.#syncBoostToBackend(domain);
    this.notify();
  }

  /**
   * Toggles the boost activeness at the domain with the id active
   *
   * @param {string} domain The target domain
   * @param {string} id The target boost id
   */
  toggleBoostActiveForDomain(domain, id) {
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      if (domainEntry.boostEntries.has(id)) {
        if (domainEntry.activeBoostId === id) {
          domainEntry.activeBoostId = null;
          Services.obs.notifyObservers(null, "zen-boosts-active-change", {
            id: null,
          });
        } else {
          domainEntry.activeBoostId = id;
          Services.obs.notifyObservers(null, "zen-boosts-active-change", {
            id,
          });
        }

        this.#writeToDisk(this.registeredDomains);
        this.#syncBoostToBackend(domain);
        this.notify();
      }
    }
  }

  /**
   * Clears the zap selectors of a boost
   *
   * @param {string} domain - Target boost domain
   * @param {string|null} [mode] - Only clear "zap" or "focus" entries; both when omitted
   * @param {string[]|null} [selectors] - Only clear these entries of that mode
   */
  clearZapSelectorsForActive(domain, mode = null, selectors = null) {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      console.error("[ZenBoostsManager] Active boost is null");
      return;
    }

    const { boostData } = boost.boostEntry;
    const clear = key => {
      boostData[key] = selectors
        ? (boostData[key] ?? []).filter(entry => !selectors.includes(entry))
        : [];
    };
    if (mode !== "focus") {
      clear("zapSelectors");
    }
    if (mode !== "zap") {
      clear("focusSelectors");
    }

    this.updateBoost(boost);
  }

  /**
   * Updates the boost for a domain in memory and notifies observers of the change.
   *
   * @param {object} boost - The target boost
   */
  updateBoost(boost) {
    const { domain, id, boostEntry } = boost;

    const domainEntry = this.#getOrCreateDomainEntry(domain);
    domainEntry.boostEntries.set(id, boostEntry);

    this.#syncBoostToBackend(domain);
    this.notify();
  }

  /**
   * Notifies the boosts UI that boost data has been updated.
   */
  notify() {
    Services.obs.notifyObservers(null, "zen-boosts-update");
  }

  /**
   * Saves a boost configuration to persistent storage and notifies observers.
   *
   * @param {object | null} boost - The boost data object to save. If null, only saves existing boosts.
   */
  saveBoostToStore(boost) {
    if (boost) {
      this.updateBoost(boost);
    }

    this.#writeToDisk(this.registeredDomains);
    this.notify();
  }

  /**
   * Reads all boosts from persistent storage and updates the registered boosts map.
   *
   * @param {Function} done - Callback function to execute after reading is complete.
   * @private
   */
  #readBoostsFromStore(done) {
    this.#readFromDisk().then(data => {
      this.registeredDomains = data;
      done();
    });
  }

  /**
   * Gets the file path where boost data is stored in the user's profile directory.
   *
   * @returns {string} The full path to the boost storage file.
   * @private
   */
  get #storePath() {
    const profilePath = PathUtils.profileDir;
    return PathUtils.join(profilePath, this.#saveFilename);
  }

  /**
   * Gets the directory path where user code is stored in the user's profile directory.
   *
   * @returns {string} The full path to the boost user code directory.
   * @private
   */
  get #codePath() {
    const profilePath = PathUtils.profileDir;
    return PathUtils.join(profilePath, "zen-boosts");
  }

  /**
   * Reads boost data from disk, decompresses it, and converts it to a Map.
   *
   * @returns {Promise<Map>} A promise that resolves to a Map of domain to boost data.
   * @private
   */
  async #readFromDisk() {
    this.#file = new JSONFile({
      path: this.#storePath,
      compression: "lz4",
    });

    await this.#file.load();

    const raw = this.#file.data ?? {};
    const map = new Map();

    for (const [domain, entry] of Object.entries(raw)) {
      const boostsMap = new Map();
      for (const [id, boostEntry] of Object.entries(entry.boostEntries ?? {})) {
        // Reuinite the user code with the boost data if any exists
        for (const [key, extension] of nsZenBoostsManager.CODE_FILES) {
          const code = await this.#readBoostCode(id, extension);
          if (code) {
            boostEntry.boostData[key] = code;
          }
        }

        boostsMap.set(id, boostEntry);
      }

      map.set(domain, {
        activeBoostId: entry.activeBoostId ?? null,
        boostEntries: boostsMap,
      });
    }

    return map;
  }

  /**
   * Reads the user code of a boost with the given id from the dedicated folder.
   * Returns null if the file doesn't exist.
   *
   * @param {string} id - The id of the boost
   * @param {string} extension - "css" or "js"
   * @returns {string|null} Returns the user code or null
   */
  async #readBoostCode(id, extension) {
    const directoryPath = this.#codePath;
    const savePath = PathUtils.join(directoryPath, `${id}.${extension}`);

    await IOUtils.makeDirectory(directoryPath, { createAncestors: true });

    if (await IOUtils.exists(savePath)) {
      return IOUtils.readUTF8(savePath);
    }

    return null;
  }

  /**
   * Writes boost data to disk by converting the Map to JSON and compressing it.
   *
   * @param {Map} map - The Map of domain to boost data to write to disk.
   * @private
   */
  #writeToDisk(map) {
    const obj = {};

    for (const [domain, entry] of map) {
      const boostsObj = {};
      for (const [id, boostEntry] of entry.boostEntries) {
        // Split the user code from the boost data
        boostsObj[id] = structuredClone(boostEntry);
        for (const [key, extension] of nsZenBoostsManager.CODE_FILES) {
          delete boostsObj[id].boostData[key];
          this.#writeBoostCode(id, extension, boostEntry.boostData[key]);
        }
      }
      obj[domain] = {
        activeBoostId: entry.activeBoostId ?? null,
        boostEntries: boostsObj,
      };
    }

    this.#file.data = obj;
    this.#file.saveSoon();
  }

  /**
   * Writes the user code of a boost with the given id to a dedicated folder.
   *
   * @param {string} id - The id of the boost
   * @param {string} extension - "css" or "js"
   * @param {string} code - The user code
   */
  async #writeBoostCode(id, extension, code) {
    const directoryPath = this.#codePath;
    const savePath = PathUtils.join(directoryPath, `${id}.${extension}`);

    if (!code || code.trim() === "") {
      if (await IOUtils.exists(savePath)) {
        await IOUtils.remove(savePath);
      }
      return;
    }
    await IOUtils.makeDirectory(directoryPath, { createAncestors: true });
    await IOUtils.writeUTF8(savePath, code);
  }

  /**
   * @param {object} boostData - The boost data
   * @returns {boolean} Whether the boost runs JavaScript on its site. Such a
   *   boost stays on this profile: it cannot be shared, exported or imported.
   */
  boostHasJS(boostData) {
    return (
      typeof boostData?.customJS === "string" && !!boostData.customJS.trim()
    );
  }

  /**
   * The JavaScript the active boost of a page runs on it.
   *
   * @param {nsIURI} uri - The URI of a top-level document
   * @returns {string|null} The script, or null when there is none to run
   */
  scriptForURI(uri) {
    if (
      !this.boostsEnabledPref ||
      Services.appinfo.inSafeMode ||
      !this.canBoostSite(uri)
    ) {
      return null;
    }
    const domain = uri.asciiHost;
    if (!this.registeredBoostForDomain(domain)) {
      return null;
    }
    const { boostData } = this.loadActiveBoostFromStore(domain).boostEntry;
    return this.boostHasJS(boostData) ? boostData.customJS : null;
  }

  #showToast(messageId) {
    Services.wm
      .getMostRecentWindow("navigator:browser")
      ?.gZenUIManager?.showToast(messageId);
  }

  /**
   * Checks if any boost is registered and active for the specified domain.
   *
   * @param {string} domain - The domain to check for any registered and active boost.
   * @returns {boolean} True if a boost exists for the domain and is active, false otherwise.
   */
  registeredBoostForDomain(domain) {
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      const boost = this.loadActiveBoostFromStore(domain);
      return boost?.boostEntry.boostData.changeWasMade ?? false;
    }

    return false;
  }

  /**
   * Determines if a boost can be created for the given URI.
   * Only HTTP and HTTPS schemes are supported for boosting.
   *
   * @param {nsIURI} uri - The URI to check for boost eligibility.
   * @returns {boolean} True if the URI scheme is http or https, false otherwise.
   */
  canBoostSite(uri) {
    if (!uri || !uri.schemeIs) {
      return false;
    }
    return uri.schemeIs("http") || uri.schemeIs("https");
  }

  /**
   * Opens the boost editor in a new popup window.
   *
   * @param {Window} parentWindow - The parent browser window
   * @param {Boost} boost - The boost which will be edited
   * @param {nsIURI} domainUri - The boost which will be edited
   * @param {object} [options]
   * @param {Element} [options.browser] - Browser showing the site when it is
   *   not the selected tab, e.g. a detached glance
   * @returns {Window|null} The instanced editor window
   */
  openBoostWindow(parentWindow, boost, domainUri, { browser = null } = {}) {
    if (!this.canBoostSite(domainUri)) {
      console.error(
        "[ZenBoostsManager] Cannot open editor for boost with invalid domain."
      );
      return null;
    }

    const domain = boost.domain;
    const { availLeft, availWidth } = parentWindow.screen;
    const screenX = parentWindow.screenX;
    const screenY = parentWindow.screenY;
    const width = parentWindow.outerWidth;
    const height = parentWindow.outerHeight;
    const editorWidth = 185;
    const editorHeight = 685;
    const pad = 20;

    let left = screenX + width - editorWidth / 2;
    if (this.#areTabsOnRightSide()) {
      left = screenX - editorWidth / 2;
    }

    let top = screenY + height / 2 - editorHeight / 2;

    if (left + editorWidth > availLeft + availWidth || left < availLeft) {
      left = screenX + width - (editorWidth + pad);
      if (this.#areTabsOnRightSide()) {
        left = screenX + pad;
      }
    }

    const editor = Services.ww.openWindow(
      parentWindow,
      "chrome://browser/content/zen-components/windows/zen-boost-editor.xhtml",
      null,
      `left=${left},top=${top},chrome,alwaysontop,resizable=no,minimizable=no,dependent,dialog=yes`,
      null
    );

    editor.addEventListener(
      "load",
      () => {
        const progressListener = {
          QueryInterface: ChromeUtils.generateQI([
            "nsIWebProgressListener",
            "nsISupportsWeakReference",
          ]),
          onLocationChange: (webProgress, request, location, flags) => {
            if (
              webProgress.isTopLevel &&
              !(flags & Ci.nsIWebProgressListener.LOCATION_CHANGE_RELOAD)
            ) {
              editor.close();
            }
          },
        };
        const onTabSelect = editor.close.bind(editor);
        if (browser) {
          browser.addProgressListener(progressListener);
          editor.addEventListener(
            "unload",
            () => {
              browser.removeProgressListener(progressListener);
              editor.browser = null;
            },
            { once: true }
          );
        } else {
          // Close the editor if the tab is switched or navigates.
          parentWindow.gBrowser.tabContainer.addEventListener(
            "TabSelect",
            onTabSelect,
            { once: true }
          );
          parentWindow.gBrowser.addProgressListener(progressListener);
          editor.addEventListener(
            "unload",
            () => {
              parentWindow.gBrowser.tabContainer.removeEventListener(
                "TabSelect",
                onTabSelect
              );
              parentWindow.gBrowser.removeProgressListener(progressListener);
              editor.browser = null;
            },
            { once: true }
          );
        }
      },
      { once: true }
    );

    editor.browser = browser;
    // Give the domain
    editor.domain = domain;
    editor.openerWindow = parentWindow;
    editor.focus();

    // Make boost active
    this.makeBoostActiveForDomain(domain, boost.id);

    return editor;
  }

  /**
   * Opens the dialog that shares a boost as a link.
   *
   * @param {Window} parentWindow - The browser window to show the dialog in
   * @param {object} boost - The boost: { id, domain, boostEntry }
   * @param {MozBrowser} [browser] - The browser showing the boosted page
   * @returns {Promise<void>} Resolves once the dialog closes
   */
  shareBoost(parentWindow, boost, browser = null) {
    if (this.boostHasJS(boost.boostEntry.boostData)) {
      this.#showToast("zen-boost-share-js-toast");
      return Promise.resolve();
    }
    return parentWindow.gDialogBox.open(
      "chrome://browser/content/zen-components/windows/zen-boost-share.xhtml",
      { parentWindow, browser, boost }
    );
  }

  isValidSharedDomain(domain) {
    if (typeof domain !== "string" || !/^[a-z0-9.-]{1,253}$/i.test(domain)) {
      return false;
    }
    try {
      return new URL(`https://${domain}/`).host === domain.toLowerCase();
    } catch (e) {
      return false;
    }
  }

  /**
   * Opens the dialog that offers a shared boost and, once the user has added
   * it, shows the boosted site in a new tab.
   *
   * @param {Window} parentWindow - The browser window to show the dialog in
   * @param {object} shared - The shared boost, as in share.schema.json
   * @param {string} [author] - The sharer's name from the share server
   * @returns {Promise<boolean>} Whether the boost was added
   */
  async receiveBoost(parentWindow, shared, author = null) {
    if (!this.isValidSharedDomain(shared?.domain)) {
      return false;
    }
    if (this.boostHasJS(shared.boostData)) {
      this.#showToast("zen-boost-import-js-toast");
      return false;
    }
    const args = { parentWindow, shared, author, added: false };
    await parentWindow.gDialogBox.open(
      "chrome://browser/content/zen-components/windows/zen-boost-receive.xhtml",
      args
    );
    if (args.added) {
      parentWindow.gZenUIManager.openAndChangeToTab(
        `https://${shared.domain}/`
      );
    }
    return args.added;
  }

  /**
   * Turns shared boost data into boost data this version understands.
   *
   * @param {object} data - Boost data from a share
   * @param {string} name - The shared boost's name
   * @returns {object} Boost data for a new entry
   */
  boostDataFromShared(data, name) {
    const result = this.getEmptyBoostEntry().boostData;
    const sameShape = (value, template) =>
      Array.isArray(template)
        ? Array.isArray(value)
        : typeof value === typeof template &&
          (value !== null) === (template !== null);
    for (const [key, template] of Object.entries(result)) {
      let value = data?.[key];
      // The editor stores slider values as strings.
      if (
        typeof template === "number" &&
        typeof value === "string" &&
        value.trim()
      ) {
        value = Number(value);
      }
      if (!sameShape(value, template)) {
        continue;
      }
      if (Array.isArray(template)) {
        result[key] = value.filter(item => typeof item === "string");
      } else if (typeof template === "object" && template !== null) {
        const merged = { ...template };
        for (const [field, fieldValue] of Object.entries(value)) {
          if (
            field in template &&
            typeof fieldValue === typeof template[field]
          ) {
            merged[field] = fieldValue;
          }
        }
        result[key] = merged;
      } else if (typeof template === "number") {
        result[key] = Number.isFinite(value) ? value : template;
      } else {
        result[key] = value;
      }
    }
    result.customCSS = this.sanitizeSharedCSS(result.customCSS);
    result.customJS = "";
    for (const key of ["zapSelectors", "focusSelectors"]) {
      result[key] = result[key].filter(selector =>
        this.isSafeSelector(selector)
      );
    }
    result.fontFamily = /^[\w\s,'"-]*$/.test(result.fontFamily)
      ? result.fontFamily
      : "";
    if (
      !["none", "uppercase", "lowercase", "capitalize"].includes(
        result.textCaseOverride
      )
    ) {
      result.textCaseOverride = "none";
    }
    result.boostName = name || result.boostName;
    result.changeWasMade = true;
    return result;
  }

  /**
   * Removes everything that could make a page load a resource from CSS that
   * came from somebody else. Backslashes go first, since the CSS parser reads
   * `u\72l()` as `url()`.
   *
   * @param {string} css
   * @returns {string}
   */
  sanitizeSharedCSS(css) {
    return String(css || "")
      .replace(/\\/g, "")
      .replace(/@import\b[^;{]*;?/gi, " ")
      .replace(/\b(?:url|src|image-set|image)\s*\([^)]*\)?/gi, "none");
  }

  /**
   * Whether a selector that came from a page or from somebody else can go in
   * front of a rule block without adding rules of its own.
   *
   * @param {string} selector
   * @returns {boolean}
   */
  isSafeSelector(selector) {
    if (typeof selector !== "string" || !selector.trim()) {
      return false;
    }
    const closers = [];
    for (let i = 0; i < selector.length; i++) {
      const char = selector[i];
      const quote = /["']/.test(closers.at(-1)) ? closers.at(-1) : null;
      if (/[\n\r\f\0]/.test(char)) {
        return false;
      }
      if (char === "\\") {
        if (++i >= selector.length || /[\n\r\f]/.test(selector[i])) {
          return false;
        }
      } else if (quote) {
        if (char === quote) {
          closers.pop();
        }
      } else if (char === '"' || char === "'") {
        closers.push(char);
      } else if (char === "(") {
        closers.push(")");
      } else if (char === "[") {
        closers.push("]");
      } else if (char === ")" || char === "]") {
        if (closers.pop() !== char) {
          return false;
        }
      } else if (
        /[{};@]/.test(char) ||
        (char === "/" && selector[i + 1] === "*")
      ) {
        return false;
      }
    }
    return !closers.length;
  }

  /**
   * Will spawn a file save dialog and export the selected boost
   *
   * @param {Window} parentWindow The window that will instance the file picker
   * @param {object} boostData The data of the boost to be exported
   * @returns {Promise<void>} Returns a promise which will be resolved after the export action is complete
   */
  exportBoost(parentWindow, boostData) {
    if (this.boostHasJS(boostData)) {
      this.#showToast("zen-boost-export-js-toast");
      return Promise.resolve(false);
    }

    // From: firefox-main/browser/base/content/browser-commands.js:354
    // https://searchfox.org/firefox-main/source/browser/base/content/browser-commands.js#355:~:text=try%20%7B-,const,fp%2Eopen%28fpCallback%29%3B

    const nsIFilePicker = Ci.nsIFilePicker;
    const fp = Cc["@mozilla.org/filepicker;1"].createInstance(nsIFilePicker);

    fp.init(
      parentWindow.browsingContext,
      `Exporting Boost ${boostData.boostName}...`,
      nsIFilePicker.modeSave
    );

    // Sanitizing filename
    // From: https://gist.github.com/barbietunnie/7bc6d48a424446c44ff4#:~:text=bytes%22%29%3B-,var,%7D
    const illegalRe = /[\/\?<>\\:\*\|":]/g;

    // eslint-disable-next-line no-control-regex
    const controlRe = /[\x00-\x1f\x80-\x9f]/g;
    const reservedRe = /^\.+$/;
    const windowsReservedRe = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;

    let sanitized = boostData.boostName
      .replace(illegalRe, "")
      .replace(controlRe, "")
      .replace(reservedRe, "")
      .replace(windowsReservedRe, "");

    // Replace if resulting filename is empty
    if (!sanitized) {
      sanitized = "New Boost";
    }

    fp.defaultString = sanitized;
    fp.defaultExtension = "json";
    fp.appendFilters(nsIFilePicker.filterAll);

    return new Promise(resolve => {
      fp.open(async result => {
        if (result === nsIFilePicker.returnOK && fp.file) {
          try {
            const boostJSON = JSON.stringify(boostData);
            await IOUtils.writeUTF8(fp.file.path, boostJSON);
            resolve(true);
          } catch (ex) {
            console.error("Export failed:", ex);
            resolve(false);
          }
        } else {
          resolve(false);
        }
      });
    });
  }

  /**
   * Will spawn a file open dialog and import the selected boost
   *
   * @param {Window} parentWindow The window that will instance the file picker
   * @returns {Promise<object | null>} Returns a promise with the boost data or null
   */
  importBoost(parentWindow) {
    const nsIFilePicker = Ci.nsIFilePicker;
    const fp = Cc["@mozilla.org/filepicker;1"].createInstance(nsIFilePicker);

    fp.init(
      parentWindow.browsingContext,
      "Importing Boost from JSON",
      nsIFilePicker.modeOpen
    );

    fp.appendFilters(nsIFilePicker.filterAll);

    return new Promise(resolve => {
      fp.open(async result => {
        if (result === nsIFilePicker.returnOK && fp.file) {
          try {
            const fileContent = await IOUtils.readUTF8(fp.file.path);
            const data = JSON.parse(fileContent);
            if (this.boostHasJS(data)) {
              this.#showToast("zen-boost-import-js-toast");
              resolve(null);
              return;
            }
            resolve(this.boostDataFromShared(data, data?.boostName));
          } catch (e) {
            console.error("Import failed:", e);
            resolve(null);
          }
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Helper function to determine if tabs are on the right side.
   * From: ZenDownloadAnimation.mjs
   */
  #areTabsOnRightSide() {
    return Services.prefs.getBoolPref("zen.tabs.vertical.right-side");
  }
}

export const gZenBoostsManager = new nsZenBoostsManager();
