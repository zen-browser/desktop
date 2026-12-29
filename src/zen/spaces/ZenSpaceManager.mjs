/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* eslint-disable no-shadow */

import { nsZenThemePicker } from "resource:///modules/zen/ZenGradientGenerator.mjs";
import { ZenSpacesSwipe } from "resource:///modules/zen/ZenSpacesSwipe.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ZenKeyboardShortcuts:
    "resource:///modules/zen/kbs/ZenKeyboardShortcuts.sys.mjs",
  ZenSessionStore: "resource:///modules/zen/ZenSessionManager.sys.mjs",
  ZenSpaceLock: "resource:///modules/zen/ZenSpaceLock.sys.mjs",
});

ChromeUtils.defineLazyGetter(lazy, "graphemes", () => new Intl.Segmenter());

ChromeUtils.defineLazyGetter(lazy, "browserBackgroundElement", () => {
  return document.getElementById("zen-browser-background");
});

ChromeUtils.defineLazyGetter(lazy, "toolbarBackgroundElement", () => {
  return document.getElementById("zen-toolbar-background");
});

ChromeUtils.defineLazyGetter(lazy, "l10n", () => {
  return new Localization(["browser/zen-workspaces.ftl"], true);
});

/**
 * Zen Spaces manager. This class is mainly responsible for the UI
 * and user interactions but it also contains some logic to manage
 * the workspaces and their tabs.
 *
 * For window sync, please @see ZenWindowSync
 */
class nsZenWorkspaces {
  /**
   * Stores workspace IDs and their last selected tabs.
   */
  lastSelectedWorkspaceTabs = {};
  #inChangingWorkspace = false;
  draggedElement = null;
  #lastMergeUndo = null;

  /**
   * The space currently showing the creation form, if any. It shows the form
   * instead of tabs and essentials, so it never owns an essentials section.
   * Cleared by the form element once it is removed from the DOM.
   */
  creatingWorkspaceId = null;

  #hasInitialized = false;

  #canDebug = Services.prefs.getBoolPref("zen.workspaces.debug", false);
  #activeWorkspace = "";

  _workspaceCache = [];

  #lastScrollTime = 0;
  #currentSpaceSwitchContext = {
    promise: null,
    animations: [],
  };

  bookmarkMenus = [
    "PlacesToolbar",
    "bookmarks-menu-button",
    "BMB_bookmarksToolbar",
    "BMB_unsortedBookmarks",
    "BMB_mobileBookmarks",
  ];

  promisePinnedInitialized = new Promise(resolve => {
    this._resolvePinnedInitialized = resolve;
  });

  promiseInitialized = new Promise(resolve => {
    this._resolveInitialized = resolve;
  });

  async init() {
    // Initialize workspace change mutex
    this._workspaceChangeInProgress = false;

    if (!this.shouldHaveWorkspaces) {
      this._resolveInitialized();
      console.warn(
        "gZenWorkspaces: !!! gZenWorkspaces is disabled in hidden windows !!!"
      );
      return; // We are in a hidden window, don't initialize gZenWorkspaces
    }

    this.ownerWindow = window;
    this._pinnedTabsResizeObserver = new ResizeObserver((...args) => {
      requestAnimationFrame(() => {
        this.onPinnedTabsResize(...args);
      });
    });
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "activationMethod",
      "zen.workspaces.scroll-modifier-key",
      "ctrl"
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "naturalScroll",
      "zen.workspaces.natural-scroll",
      true
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "shouldWrapAroundNavigation",
      "zen.workspaces.wrap-around-navigation",
      true
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "shouldSwipeEdgeActions",
      "zen.workspaces.swipe-actions.edge-actions",
      true
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "shouldForceContainerTabsToWorkspace",
      "zen.workspaces.force-container-workspace",
      true
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "shouldOpenNewTabIfLastUnpinnedTabIsClosed",
      "zen.workspaces.open-new-tab-if-last-unpinned-tab-is-closed",
      false
    );
    this.containerSpecificEssentials = Services.prefs.getBoolPref(
      "zen.workspaces.separate-essentials",
      false
    );
    ChromeUtils.defineLazyGetter(this, "tabContainer", () =>
      document.getElementById("tabbrowser-tabs")
    );
    ChromeUtils.defineLazyGetter(this, "workspaceIcons", () =>
      document.getElementById("zen-workspaces-button")
    );
    this.#activeWorkspace ||= Services.prefs.getStringPref(
      "zen.workspaces.active",
      ""
    );

    if (this.isPrivateWindow) {
      document.documentElement.setAttribute("zen-private-window", "true");
    }

    const onWindowResize = this.onWindowResize.bind(this);
    window.addEventListener("resize", onWindowResize);
    window.addEventListener(
      "unload",
      () => {
        this._pinnedTabsResizeObserver?.disconnect();
        this._pinnedTabsResizeObserver = null;
        window.removeEventListener("resize", onWindowResize);
        this.ownerWindow = null;
      },
      { once: true }
    );
    this.addPopupListeners();

    if (this.privateWindowOrDisabled) {
      await delayedStartupPromise;
      this.restoreWorkspacesFromSessionStore({});
      await this.onWindowRestored();
    }

    if (!this.privateWindowOrDisabled) {
      const observerFunction = async () => {
        delete this._workspaceBookmarksCache;
        await this.#initializeWorkspaceBookmarks();
        this._invalidateBookmarkContainers();
      };
      Services.obs.addObserver(observerFunction, "workspace-bookmarks-updated");
      const onContainerDeleted = subject => {
        const userContextId = subject?.wrappedJSObject?.userContextId;
        for (const workspace of this.getWorkspaces()) {
          if (workspace.containerTabId === userContextId) {
            workspace.containerTabId = 0;
            this.saveWorkspace(workspace);
          }
        }
      };
      Services.obs.addObserver(
        onContainerDeleted,
        "contextual-identity-deleted"
      );
      window.addEventListener(
        "unload",
        () => {
          Services.obs.removeObserver(
            observerFunction,
            "workspace-bookmarks-updated"
          );
          Services.obs.removeObserver(
            onContainerDeleted,
            "contextual-identity-deleted"
          );
        },
        { once: true }
      );
    }
  }

  log(...args) {
    if (this.#canDebug) {
      /* eslint-disable no-console */
      console.debug(`[gZenWorkspaces]:`, ...args);
    }
  }

  #afterLoadInit() {
    this.#initializeWorkspaceTabContextMenus();

    // Non UI related initializations
    if (this._swipeManager) {
      this.initializeWorkspaceNavigation();
    }
  }

  selectEmptyTab(newTabTarget = null) {
    if (gZenUIManager.testingEnabled) {
      return null;
    }

    try {
      // Check if we have a valid empty tab and can replace new tab
      if (
        this._emptyTab &&
        !this._emptyTab.closing &&
        this._emptyTab.documentGlobal &&
        !this._emptyTab.documentGlobal.closed &&
        gZenVerticalTabsManager._canReplaceNewTab
      ) {
        gBrowser.selectedTab = this._emptyTab;
        return this._emptyTab;
      }

      // Fall back to creating a new tab
      // The homepage pref can hold several URLs separated by "|".
      const newTabUrl =
        newTabTarget ||
        Services.prefs.getStringPref("browser.startup.homepage").split("|")[0];
      let tab = gZenUIManager.openAndChangeToTab(newTabUrl);

      // Set workspace ID if available
      if (window.uuid) {
        tab.setAttribute("zen-workspace-id", this.activeWorkspace);
      }
      return tab;
    } catch (e) {
      console.error("Error in selectEmptyTab:", e);
      return gBrowser.addTrustedTab("about:blank");
    }
  }

  #initializeEmptyTab() {
    for (const tab of gBrowser.tabs) {
      // Check if session store has an empty tab
      if (tab.hasAttribute("zen-empty-tab") && !tab.pinned) {
        this.log("Found existing empty tab from session store!");
        this._emptyTab = tab;
        return;
      }
    }
    this._emptyTab = gBrowser.addTrustedTab("about:blank", {
      inBackground: true,
      userContextId: 0,
      _forZenEmptyTab: true,
      skipAnimation: true,
      skipBackgroundNotify: true,
      bulkOrderedOpen: true,
    });
  }

  get activeWorkspaceStrip() {
    if (!this._hasInitializedTabsStrip) {
      return gBrowser.tabContainer.arrowScrollbox;
    }
    return this.activeWorkspaceElement?.tabsContainer;
  }

  get pinnedTabsContainer() {
    if (!this.workspaceEnabled || !this._hasInitializedTabsStrip) {
      return document.getElementById("pinned-tabs-container");
    }
    return this.activeWorkspaceElement?.pinnedTabsContainer;
  }

  get activeWorkspaceIndicator() {
    return this.activeWorkspaceElement?.indicator;
  }

  get activeScrollbox() {
    return (
      this.activeWorkspaceElement?.scrollbox ??
      gBrowser.tabContainer.arrowScrollbox
    );
  }

  get tabboxChildren() {
    return Array.from(this.activeWorkspaceStrip?.children || []);
  }

  get tabboxChildrenWithoutEmpty() {
    return this.tabboxChildren.filter(
      child => !child.hasAttribute("zen-empty-tab")
    );
  }

  get shouldAnimateEssentials() {
    return this.containerSpecificEssentials || !!this.creatingWorkspaceId;
  }

  get activeWorkspaceElement() {
    return this.workspaceElement(this.activeWorkspace);
  }

  workspaceElement(workspaceId) {
    if (typeof workspaceId !== "string") {
      workspaceId = workspaceId?.uuid;
    }
    return document.getElementById(workspaceId);
  }

  #initializeTabsStripSections() {
    const perifery = document.getElementById(
      "tabbrowser-arrowscrollbox-periphery"
    );
    perifery.setAttribute("hidden", "true");
    const markupTabs = gBrowser.tabContainer.allTabs;
    const workspaces = this.getWorkspaces();
    const spaceElements = document.createDocumentFragment();
    for (const workspace of workspaces) {
      spaceElements.appendChild(this.#createWorkspaceElement(workspace));
    }
    document
      .getElementById("tabbrowser-arrowscrollbox")
      .appendChild(spaceElements);
    this._hasInitializedTabsStrip = true;
    for (const tab of markupTabs) {
      // Routes into the active space's strip now that one exists.
      gBrowser.tabContainer.appendChild(tab);
    }
    if (markupTabs.length) {
      gBrowser.tabContainer._invalidateCachedTabs();
    }
    for (const workspace of workspaces) {
      this.workspaceElement(workspace.uuid)?.checkPinsExistence();
    }
    perifery.setAttribute("hidden", "true");
    this._fixIndicatorsNames(workspaces);
  }

  /**
   * The essentials section for a container.
   *
   * @param {number|string|Element} [container] - A userContextId, as a number
   *   or a numeric string (session data saved by older versions may hold
   *   strings), or an element carrying a `usercontextid` attribute.
   * @returns {Element}
   */
  getEssentialsSection(container = 0) {
    if (container && typeof container === "object") {
      const target = gBrowser.isTabGroup(container)
        ? container.tabs?.[0]
        : container;
      container = target?.getAttribute("usercontextid");
    }
    container = parseInt(container, 10) || 0;
    if (!this.containerSpecificEssentials) {
      container = 0;
    }
    let essentialsContainer = document.querySelector(
      `.zen-essentials-container[container="${container}"]`
    );
    if (!essentialsContainer) {
      essentialsContainer = document.createXULElement("hbox");
      essentialsContainer.className =
        "zen-essentials-container zen-workspace-tabs-section";
      essentialsContainer.setAttribute("flex", "1");
      essentialsContainer.setAttribute("container", container);
      document
        .getElementById("zen-essentials")
        .appendChild(essentialsContainer);
      this._pinnedTabsResizeObserver?.observe(essentialsContainer, {
        box: "border-box",
      });
    }

    // Set a hidden state if the essentials section is not supposed
    // to be shown on the current workspace, else remove the hidden state
    if (
      this.activeWorkspace === this.creatingWorkspaceId ||
      (this.containerSpecificEssentials &&
        this.getActiveWorkspaceFromCache()?.containerTabId + 0 != container)
    ) {
      essentialsContainer.setAttribute("hidden", "true");
    } else {
      essentialsContainer.removeAttribute("hidden");
    }

    return essentialsContainer;
  }

  /**
   * @param {object} aWorkspace
   * @returns {number} The space's container, defaulting to the one every
   *          space without a container of its own lives in.
   */
  #spaceContainerId(aWorkspace) {
    return typeof aWorkspace?.containerTabId === "number"
      ? aWorkspace.containerTabId
      : 0;
  }

  getCurrentSpaceContainerId() {
    return this.#spaceContainerId(this.getActiveWorkspaceFromCache());
  }

  /**
   * The container the initial tab of a window should be created with, when
   * either the command line asked for a space or Space Routing has a
   * destination for the startup URI.
   *
   * `isSpaceDefault` says the container is a space's default rather than one
   * the tab asked for, which is what zenDefaultUserContextId marks.
   *
   * @returns {{userContextId: number|null, isSpaceDefault: boolean}} The
   *   container to use, with null leaving Firefox's choice alone
   */
  getStartupUserContextId() {
    try {
      // Stashed by the `--space` flag. Consumed later, during init.
      const cmdLineSpace = Services.prefs.getStringPref(
        "zen.workspaces.cmdline-initial-workspace",
        ""
      );
      // The cache is filled for every window but the first one of a session,
      // where the session store is all there is.
      const workspace =
        this.resolveWorkspaceFromCLIString(cmdLineSpace) ??
        this.resolveWorkspaceFromCLIString(cmdLineSpace, true);
      if (workspace) {
        return {
          userContextId: this.#spaceContainerId(workspace),
          isSpaceDefault: true,
        };
      }
      return {
        userContextId: gZenSpaceRoutingManager.getStartupUserContextId(window),
        isSpaceDefault: false,
      };
    } catch (e) {
      console.error(
        "gZenWorkspaces: Error resolving the initial tab's container",
        e
      );
      return { userContextId: null, isSpaceDefault: false };
    }
  }

  getCurrentEssentialsContainer() {
    return this.getEssentialsSection(this.getCurrentSpaceContainerId());
  }

  #createWorkspaceElement(workspace) {
    const workspaceWrapper = document.createXULElement("zen-workspace");
    workspaceWrapper.id = workspace.uuid;
    if (this.activeWorkspace === workspace.uuid) {
      workspaceWrapper.active = true;
    }
    return workspaceWrapper;
  }

  #createWorkspaceTabsSection(workspace, tabs = []) {
    const workspaceWrapper = this.#createWorkspaceElement(workspace);
    document
      .getElementById("tabbrowser-arrowscrollbox")
      .appendChild(workspaceWrapper);
    this.#organizeTabsToWorkspaceSections(workspace, workspaceWrapper, tabs);
    workspaceWrapper.checkPinsExistence();
  }

  #organizeTabsToWorkspaceSections(workspace, spaceElement, tabs) {
    let section = spaceElement.tabsContainer;
    let pinnedSection = spaceElement.pinnedTabsContainer;
    const workspaceTabs = Array.from(tabs).filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === workspace.uuid &&
        !tab.hasAttribute("zen-essential")
    );
    let folders = new Set();
    const getFolderRoot = tab => {
      let root = tab?.group;
      while (root?.group) {
        root = root?.group;
      }
      return root || tab;
    };
    for (let i = workspaceTabs.length - 1; i >= 0; i--) {
      let tab = workspaceTabs[i];
      if (tab.hasAttribute("zen-essential")) {
        continue;
      } // Ignore essentials as they need to be in their own section
      // remove tab from list
      tabs.splice(tabs.indexOf(tab), 1);
      tab = tab.group ?? tab;

      if (gBrowser.isTabGroup(tab)) {
        let rootGroup = getFolderRoot(tab);

        if (folders.has(rootGroup)) {
          continue;
        }

        folders.add(rootGroup);
        tab = rootGroup;
      }

      if (tab.pinned) {
        pinnedSection.insertBefore(tab, pinnedSection.firstChild);
      } else {
        section.insertBefore(tab, section.firstChild);
      }
    }
  }

  /** @type {Map<Element, DocumentFragment>|null} */
  #sessionRestoreFragments = null;

  get canCollectSessionRestoreFragments() {
    return (
      this._hasInitializedTabsStrip &&
      !!this.activeWorkspaceElement?.tabsContainer
    );
  }

  beginSessionRestoreFragments() {
    this.#sessionRestoreFragments = new Map();
  }

  /**
   * @param {object} aTabData
   *        Session store data of the tab, or of the first tab of the folder,
   *        that is about to be inserted.
   * @returns {DocumentFragment} The fragment for the section it belongs to.
   */
  getSessionRestoreFragment(aTabData) {
    const container = this.#sessionRestoreContainer(aTabData);
    let fragment = this.#sessionRestoreFragments.get(container);
    if (!fragment) {
      fragment = document.createDocumentFragment();
      this.#sessionRestoreFragments.set(container, fragment);
    }
    return fragment;
  }

  /**
   * Inserts every collected fragment into its section, one insertion per
   * section instead of one move per restored tab.
   */
  flushSessionRestoreFragments() {
    if (!this.#sessionRestoreFragments) {
      return;
    }
    const filledSpaces = new Set();
    for (const [container, fragment] of this.#sessionRestoreFragments) {
      container.insertBefore(fragment, this.#sessionRestoreAnchor(container));
      const spaceElement = container.closest("zen-workspace");
      if (spaceElement) {
        filledSpaces.add(spaceElement);
      }
    }
    this.#sessionRestoreFragments = null;
    for (const spaceElement of filledSpaces) {
      spaceElement.checkPinsExistence();
    }
    gBrowser.tabContainer._invalidateCachedTabs();
  }

  #sessionRestoreContainer(aTabData) {
    if (aTabData.zenEssential) {
      return this.getEssentialsSection(aTabData.userContextId);
    }
    let spaceElement = this.workspaceElement(aTabData.zenWorkspace);
    if (!spaceElement?.tabsContainer) {
      // The space is gone, or the tab never had one. Keep it in the active
      // space, #clearAnyZombieTabs takes care of it later on if need be.
      spaceElement = this.activeWorkspaceElement;
    }
    return aTabData.pinned
      ? spaceElement.pinnedTabsContainer
      : spaceElement.tabsContainer;
  }

  #sessionRestoreAnchor(aContainer) {
    // Essentials are shared between spaces, so a restore only ever adds to
    // what is already there. Every other section gets the restored tabs in
    // front of whatever the window started with, which is the tab the startup
    // page opened with and which belongs at the end.
    if (aContainer.classList.contains("zen-essentials-container")) {
      return null;
    }
    return aContainer.firstChild;
  }

  initializeWorkspaceNavigation() {
    this.#setupAppCommandHandlers();
    this.#setupSidebarHandlers();
  }

  #setupAppCommandHandlers() {
    // Remove existing handler temporarily - this is needed so that _handleAppCommand is called before the original
    window.removeEventListener("AppCommand", HandleAppCommandEvent, true);

    // Add our handler first
    window.addEventListener(
      "AppCommand",
      this._handleAppCommand.bind(this),
      true
    );

    // Re-add original handler
    window.addEventListener("AppCommand", HandleAppCommandEvent, true);
  }

  get _hoveringSidebar() {
    return gNavToolbox.hasAttribute("zen-has-implicit-hover");
  }

  _handleAppCommand(event) {
    // note: Dont use this._hoveringSidebar as it's not as reliable as checking for :hover
    if (!this.workspaceEnabled || !gNavToolbox.matches(":hover")) {
      return;
    }

    const direction = this.naturalScroll ? -1 : 1;
    // event is forward or back
    switch (event.command) {
      case "Forward":
        this.changeWorkspaceShortcut(1 * direction);
        event.stopImmediatePropagation();
        event.preventDefault();
        break;
      case "Back":
        this.changeWorkspaceShortcut(-1 * direction);
        event.stopImmediatePropagation();
        event.preventDefault();
        break;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        gNavToolbox.setAttribute("zen-has-hover", "true");
      });
    });
  }

  #setupSidebarHandlers() {
    const toolbox = gNavToolbox;

    const scrollCooldown = 200; // Milliseconds to wait before allowing another scroll
    const scrollThreshold = 1; // Minimum scroll delta to trigger workspace change

    toolbox.addEventListener(
      "wheel",
      event => {
        if (this.privateWindowOrDisabled) {
          return;
        }

        // Only process non-gesture scrolls
        if (event.deltaMode !== 1) {
          return;
        }

        const isVerticalScroll = event.deltaY && !event.deltaX;

        //if the scroll is vertical this checks that a modifier key is used before proceeding
        if (isVerticalScroll) {
          const activationKeyMap = {
            ctrl: event.ctrlKey,
            alt: event.altKey,
            shift: event.shiftKey,
            meta: event.metaKey,
          };

          if (
            this.activationMethod in activationKeyMap &&
            !activationKeyMap[this.activationMethod]
          ) {
            return;
          }
        }

        let currentTime = Date.now();
        if (currentTime - this.#lastScrollTime < scrollCooldown) {
          return;
        }

        //this decides which delta to use
        const delta = isVerticalScroll ? event.deltaY : event.deltaX;
        if (Math.abs(delta) < scrollThreshold) {
          return;
        }
        event.preventDefault();

        // Determine scroll direction
        let rawDirection = delta > 0 ? 1 : -1;

        let direction = this.naturalScroll ? -1 : 1;
        this.changeWorkspaceShortcut(rawDirection * direction);

        this.#lastScrollTime = currentTime;
      },
      { passive: true, capture: true }
    );
  }

  get activeWorkspace() {
    return this.#activeWorkspace;
  }

  set activeWorkspace(value) {
    const spaces = this.getWorkspaces();
    if (!spaces.some(ws => ws.uuid === value)) {
      value = spaces[0]?.uuid || "";
    }
    if (value === this.#activeWorkspace) {
      return;
    }
    this.#activeWorkspace = value;
    if (this.privateWindowOrDisabled) {
      return;
    }
    Services.prefs.setStringPref("zen.workspaces.active", value);
  }

  get isChangingWorkspace() {
    return this.#inChangingWorkspace;
  }

  get shouldHaveWorkspaces() {
    if (typeof this._shouldHaveWorkspaces === "undefined") {
      let chromeFlags = window.docShell.treeOwner
        .QueryInterface(Ci.nsIInterfaceRequestor)
        .getInterface(Ci.nsIAppWindow).chromeFlags;
      this._shouldHaveWorkspaces =
        chromeFlags & Ci.nsIWebBrowserChrome.CHROME_TOOLBAR ||
        chromeFlags & Ci.nsIWebBrowserChrome.CHROME_MENUBAR;
    }
    return (
      this._shouldHaveWorkspaces &&
      !document.documentElement.hasAttribute("taskbartab")
    );
  }

  get isPrivateWindow() {
    return PrivateBrowsingUtils.isWindowPrivate(window);
  }

  get currentWindowIsSyncing() {
    return (
      !document.documentElement.hasAttribute("zen-unsynced-window") &&
      window._zenStartupSyncFlag !== "unsynced" &&
      !this.isPrivateWindow
    );
  }

  get privateWindowOrDisabled() {
    return !this.shouldHaveWorkspaces || !this.currentWindowIsSyncing;
  }

  get workspaceEnabled() {
    return this.shouldHaveWorkspaces && !window.closed;
  }

  getActiveWorkspaceFromCache() {
    return this.getWorkspaceFromId(this.activeWorkspace);
  }

  getWorkspaceFromId(id) {
    try {
      return this.getWorkspaces().find(workspace => workspace.uuid === id);
    } catch {
      return null;
    }
  }

  resolveWorkspaceFromCLIString(value, lieToMe = false) {
    if (!value) {
      return null;
    }
    try {
      const workspaces = this.getWorkspaces(lieToMe);
      return (
        workspaces.find(
          workspace =>
            workspace.uuid === value ||
            workspace.name?.toLowerCase() === value.toLowerCase()
        ) || null
      );
    } catch {
      return null;
    }
  }

  getWorkspaces(lieToMe = false) {
    if (lieToMe) {
      const { ZenSessionStore } = ChromeUtils.importESModule(
        "resource:///modules/zen/ZenSessionManager.sys.mjs"
      );
      return ZenSessionStore.getClonedSpaces();
    }
    return [...this._workspaceCache];
  }

  getWorkspacesForSessionStore() {
    const spaces = this.getWorkspaces();
    let spacesForSS = [];
    for (const space of spaces) {
      let newSpace = { ...space };
      const element = this.workspaceElement(space.uuid);
      if (element) {
        newSpace.hasCollapsedPinnedTabs = element.hasCollapsedPinnedTabs;
      }
      spacesForSS.push(newSpace);
    }
    return spacesForSS;
  }

  async #initializeWorkspaceBookmarks() {
    if (this.privateWindowOrDisabled) {
      this._workspaceBookmarksCache = {
        bookmarks: [],
        lastChangeTimestamp: 0,
      };
      return;
    }

    if (this._workspaceBookmarksCache) {
      return;
    }

    const [bookmarks, lastChangeTimestamp] = await Promise.all([
      ZenWorkspaceBookmarksStorage.getBookmarkGuidsByWorkspace(),
      ZenWorkspaceBookmarksStorage.getLastChangeTimestamp(),
    ]);

    this._workspaceBookmarksCache = { bookmarks, lastChangeTimestamp };
  }

  restoreWorkspacesFromSessionStore(aWinData = {}) {
    if (this.#hasInitialized || !this.workspaceEnabled) {
      this._resolveInitialized?.();
      return Promise.resolve();
    }
    const spacesFromStore = aWinData.spaces || [];
    if (
      !this.privateWindowOrDisabled &&
      spacesFromStore.length === 0 &&
      lazy.ZenSessionStore._migrationData?.spaces
    ) {
      spacesFromStore.push(...lazy.ZenSessionStore._migrationData.spaces);
    }
    this._workspaceCache = spacesFromStore.length
      ? [...spacesFromStore]
      : [this.#createWorkspaceData("Space", undefined)];
    for (const workspace of this._workspaceCache) {
      // Spaces created while containers were disabled were saved without one
      workspace.containerTabId ??= 0;
    }
    this.activeWorkspace =
      aWinData.activeZenSpace || this._workspaceCache[0].uuid;
    if (aWinData.selected) {
      this._sessionSelected = aWinData.selected;
    }
    const cmdLineWorkspace = this.privateWindowOrDisabled
      ? ""
      : Services.prefs.getStringPref(
          "zen.workspaces.cmdline-initial-workspace",
          ""
        );
    if (cmdLineWorkspace) {
      // Set by the `--space` command line flag on a cold start
      Services.prefs.clearUserPref("zen.workspaces.cmdline-initial-workspace");
      const initialWorkspace =
        this.resolveWorkspaceFromCLIString(cmdLineWorkspace);
      if (initialWorkspace) {
        this.activeWorkspace = initialWorkspace.uuid;
      }
    }
    let promise = this.#initializeWorkspaces();
    for (const workspace of spacesFromStore) {
      const element = this.workspaceElement(workspace.uuid);
      let wasCollapsed = workspace.hasCollapsedPinnedTabs || false;
      if (element) {
        // A bit of a hacky soltuion to ensure that the height
        // when collapsing is calculated correctly after restoring from session store
        setTimeout(() => {
          setTimeout(() => {
            element.collapsiblePins.collapsed = wasCollapsed;
          }, 0);
        }, 0);
      }
    }
    for (const workspace of this._workspaceCache) {
      // We don't want to depend on this by mistake
      delete workspace.hasCollapsedPinnedTabs;
    }
    promise.finally(() => {
      this.#hasInitialized = true;
    });
    return promise;
  }

  #initializeWorkspaces() {
    let activeWorkspace = this.getActiveWorkspace();
    this.activeWorkspace = activeWorkspace?.uuid;
    try {
      if (activeWorkspace) {
        window.gZenThemePicker = new nsZenThemePicker();
        gZenThemePicker.onWorkspaceChange(activeWorkspace);
      }
    } catch (e) {
      console.error("gZenWorkspaces: Error initializing theme picker", e);
    }
    if (
      Services.prefs.getBoolPref("zen.workspaces.swipe-actions", false) &&
      this.workspaceEnabled &&
      !this.isPrivateWindow
    ) {
      this._swipeManager = new ZenSpacesSwipe();
    }
    this.#initializeTabsStripSections();
    return this.promiseInitialized;
  }

  #hasFinishedInitialization = false;

  async onWindowRestored() {
    if (this.#hasFinishedInitialization || !this.workspaceEnabled) {
      return;
    }
    this.#hasFinishedInitialization = true;
    const activeWorkspace = this.getActiveWorkspace();
    if (!this.privateWindowOrDisabled) {
      await this.promisePinnedInitialized;
    }
    this.#initializeEmptyTab();
    this.#afterLoadInit();
    await this.#initializeWorkspaceBookmarks();
    await this.changeWorkspace(activeWorkspace, { onInit: true });
    this.#fixTabPositions();
    this.onWindowResize();

    const tabUpdateListener = this.updateTabsContainers.bind(this);
    window.addEventListener("TabOpen", tabUpdateListener);
    window.addEventListener("TabClose", tabUpdateListener);
    window.addEventListener("TabAddedToEssentials", tabUpdateListener);
    window.addEventListener("TabRemovedFromEssentials", tabUpdateListener);
    window.addEventListener("TabPinned", tabUpdateListener);
    window.addEventListener("TabUnpinned", tabUpdateListener);
    window.addEventListener("aftercustomization", tabUpdateListener);
    window.addEventListener("TabSelect", this.onLocationChange.bind(this));
    window.addEventListener(
      "TabBrowserInserted",
      this.onTabBrowserInserted.bind(this)
    );

    // The spaces hold their tabs now, so the tab the user is waiting for can
    // be selected without waiting on anything else.
    try {
      await this.selectStartPage();
    } catch (e) {
      console.error("gZenWorkspaces: Error selecting the start page", e);
    }
    this._resolveInitialized();
    this.#settleAdoptedTabs();
    this.#clearAnyZombieTabs(); // Dont call with await
    delete this._resolveInitialized;

    this.updateWorkspacesChangeContextMenu();
  }

  async selectStartPage() {
    if (
      !this.workspaceEnabled ||
      gZenUIManager.testingEnabled ||
      this.#hasSelectedStartPage
    ) {
      return;
    }
    // #hasInitialized only goes up once the whole init promise settles, so a
    // second restore arriving before that would otherwise run this again.
    this.#hasSelectedStartPage = true;
    // _handleURIToLoad selects the tab it loads the startup URI into, so
    // picking ours before delayed startup is done just gets overwritten.
    await delayedStartupPromise;
    let resolveSelectPromise;
    let selectPromise = new Promise(resolve => {
      resolveSelectPromise = resolve;
    });

    const cleanup = () => {
      delete this._sessionSelected;
      delete this._tabToSelect;
      delete this._tabToRemoveForEmpty;
      delete this._shouldOverrideTabs;
      delete this._initialTab;
      resolveSelectPromise();
    };

    // The initial tab is marked as empty before Firefox knows what to load.
    // Firefox then loads the homepage into it (only the first URL if there
    // are several, see loadOneOrMoreURIs). If that is a real page, treat the
    // tab like any other initial tab instead of removing it, or the first
    // homepage would be lost.
    const startupURI = await gBrowserInit.uriToLoadPromise;
    if (
      this._tabToRemoveForEmpty &&
      !this._initialTab &&
      typeof startupURI === "string" &&
      !isInitialPage(startupURI.split("|")[0])
    ) {
      delete this._tabToRemoveForEmpty._markedForReplacement;
      this._initialTab = this._tabToRemoveForEmpty;
      delete this._tabToRemoveForEmpty;
    }

    let removedEmptyTab = false;
    let initialTabWasEmpty = false;
    if (this._initialTab || this._shouldOverrideTabs) {
      let initialTab = this._initialTab || gBrowser.selectedTab;
      initialTabWasEmpty = !!initialTab._veryPossiblyEmpty;
      gBrowser.selectedTab = initialTab;
      this.moveTabToWorkspace(initialTab, this.activeWorkspace);
      gBrowser.moveTabTo(initialTab, {
        forceUngrouped: true,
        tabIndex: 0,
      });
      // A link handed to us by another application can be configured to open
      // in a particular space. The container gBrowser gave this tab was
      // resolved before the session file was necessarily readable, so this is
      // the point where the destination is actually known.
      await gZenSpaceRoutingManager.routeStartupTab(initialTab, window);
      removedEmptyTab = true;
      delete this._initialTab;
    }

    if (
      this._tabToRemoveForEmpty &&
      !removedEmptyTab &&
      !this._shouldOverrideTabs
    ) {
      const tabs = gBrowser.tabs.filter(tab => !tab.collapsed);
      if (
        Services.prefs.getBoolPref("zen.workspaces.continue-where-left-off")
      ) {
        this._tabToSelect = this._sessionSelected - 1;
      }
      if (
        typeof this._tabToSelect === "number" &&
        this._tabToSelect >= 0 &&
        tabs[this._tabToSelect] &&
        (await this.#shouldShowTabInCurrentWorkspace(
          tabs[this._tabToSelect]
        )) &&
        tabs[this._tabToSelect] !== this._tabToRemoveForEmpty
      ) {
        this.log(`Found tab to select: ${this._tabToSelect}, ${tabs.length}`);
        let tabToUse = gZenGlanceManager.getTabOrGlanceParent(
          tabs[this._tabToSelect] || this._emptyTab
        );
        gBrowser.selectedTab = tabToUse;
        this._removedByStartupPage = true;
        gBrowser.removeTab(this._tabToRemoveForEmpty, {
          skipSessionStore: true,
        });
        cleanup();
      } else {
        if (gBrowser.selectedTab === this._tabToRemoveForEmpty) {
          this.log(
            "Selecting empty tab because startup page didnt select a valid tab"
          );
          this.selectEmptyTab();
          initialTabWasEmpty = true;
        }
        this.log("Removing empty tab added by startup page");
        this._removedByStartupPage = true;
        gBrowser.removeTab(this._tabToRemoveForEmpty, {
          skipSessionStore: true,
          animate: false,
        });
        cleanup();
      }
    } else {
      cleanup();
    }

    await selectPromise;
    const openOnStartup = Services.prefs.getBoolPref(
      "zen.urlbar.open-on-startup",
      true
    );
    initialTabWasEmpty &&= openOnStartup;
    const tabAtStartup = gBrowser.selectedTab;

    // Wait for the next event loop to ensure that the startup focus logic by
    // firefox has finished doing it's thing.
    const focusTimer = setTimeout(() => {
      if (
        window.closed ||
        !window.docShell ||
        document.documentElement.hasAttribute("zen-welcome-stage") ||
        document.documentElement.hasAttribute("zen-little-window-urlbar-only")
      ) {
        return;
      }
      const shownEmptyTab =
        gBrowser.selectedTab.hasAttribute("zen-empty-tab") && openOnStartup;
      initialTabWasEmpty &&= gBrowser.selectedTab === tabAtStartup;
      if (gZenVerticalTabsManager._canReplaceNewTab && shownEmptyTab) {
        BrowserCommands.openTab();
      } else if (shownEmptyTab || initialTabWasEmpty) {
        openLocation();
      } else {
        gBrowser.selectedBrowser.focus();
      }
    });
    // A window torn down before this runs would leave the focus work in
    // flight against a destroyed urlbar.
    window.addEventListener("unload", () => clearTimeout(focusTimer), {
      once: true,
    });

    if (
      !gZenVerticalTabsManager._canReplaceNewTab &&
      !Services.prefs.getBoolPref("zen.workspaces.continue-where-left-off")
    ) {
      // Go through each tab and see if there's another tab with the same startup URL.
      // If we do find one, remove it.
      const newTabUrl = Services.prefs.getStringPref(
        "browser.startup.homepage"
      );
      const tabs = gBrowser.tabs.filter(
        tab =>
          !tab.collapsed && !tab.hasAttribute("zen-empty-tab") && !tab.pinned
      );
      for (const tab of tabs) {
        if (tab._originalUrl === newTabUrl && tab !== gBrowser.selectedTab) {
          gBrowser.removeTab(tab, {
            skipSessionStore: true,
          });
        }
      }
    }

    window.dispatchEvent(
      new CustomEvent("AfterWorkspacesSessionRestore", { bubbles: true })
    );
  }

  #hasSelectedStartPage = false;

  handleInitialTab(tab, isEmpty) {
    if (gZenUIManager.testingEnabled || !this.workspaceEnabled) {
      return;
    }
    if (isEmpty) {
      tab._markedForReplacement = true;
      this._tabToRemoveForEmpty = tab;
    } else {
      this._initialTab = tab;
      this._initialTab._veryPossiblyEmpty = isEmpty;
    }
  }

  changeWorkspaceIcon() {
    let anchor = this.activeWorkspaceIndicator?.querySelector(
      ".zen-current-workspace-indicator-icon"
    );
    if (this.#contextMenuData?.workspaceId) {
      anchor = this.#contextMenuData.originalTarget;
    }
    const workspaceId =
      this.#contextMenuData?.workspaceId || this.activeWorkspace;
    if (!anchor) {
      return;
    }
    const hasNoIcon = anchor.hasAttribute("no-icon");
    anchor.removeAttribute("no-icon");
    if (hasNoIcon) {
      anchor.textContent = "";
    }
    gZenEmojiPicker.open(anchor, {
      closeOnSelect: false,
      allowNone: !hasNoIcon,
      onSelect: async icon => {
        const workspace = this.getWorkspaceFromId(workspaceId);
        if (!workspace) {
          console.warn("No active workspace found to change icon");
          return;
        }
        workspace.icon = icon;
        await this.saveWorkspace(workspace);
      },
    });
  }

  shouldCloseWindow() {
    return (
      !window.toolbar.visible ||
      Services.prefs.getBoolPref("browser.tabs.closeWindowWithLastTab") ||
      (this.privateWindowOrDisabled && !this.isPrivateWindow)
    );
  }

  async #clearAnyZombieTabs() {
    const tabs = this.allStoredTabs;
    const workspaces = this.getWorkspaces();
    for (let tab of tabs) {
      const workspaceID = tab.getAttribute("zen-workspace-id");
      if (
        (workspaceID &&
          !tab.hasAttribute("zen-essential") &&
          !workspaces.find(workspace => workspace.uuid === workspaceID)) ||
        // Also remove empty tabs that are supposed to be from parent folders but
        // they dont exist anymore
        (tab.pinned && tab.hasAttribute("zen-empty-tab") && !tab.group)
      ) {
        // Remove any tabs where their workspace doesn't exist anymore
        this.log("Removed zombie tab from non-existing workspace", tab);
        gBrowser.unpinTab(tab);
        gBrowser.removeTab(tab, {
          skipSessionStore: true,
          closeWindowWithLastTab: false,
        });
      }
    }
  }

  handleTabBeforeClose(tab, closeWindowWithLastTab) {
    delete this._isClosingWindow;
    if (
      !this.workspaceEnabled ||
      this.__contextIsDelete ||
      this._removedByStartupPage
    ) {
      return null;
    }

    // Closing a glance tab tears down the overlay and restores selection
    // to its parent tab. Don't run the last-tab handling here:
    // in a pinned-only window the glance child is the only unpinned tab,
    // so this would switch to an empty tab and clobber the restore-to-parent.
    if (tab.hasAttribute("glance-id")) {
      return null;
    }

    // If the tab being closed is not selected, we don't need to select
    // a new empty tab (as the active selection is already on a different tab).
    if (!tab.selected) {
      return null;
    }

    let workspaceID = tab.getAttribute("zen-workspace-id");
    if (!workspaceID) {
      return null;
    }

    let tabs = gBrowser.visibleTabs;
    let tabsPinned = tabs.filter(
      t => !this.shouldOpenNewTabIfLastUnpinnedTabIsClosed || !t.pinned
    );
    const shouldCloseWindow =
      closeWindowWithLastTab != null
        ? closeWindowWithLastTab
        : this.shouldCloseWindow();
    if (tabs.length === 1 && tabs[0] === tab) {
      if (shouldCloseWindow) {
        // We've already called beforeunload on all the relevant tabs if we get here,
        // so avoid calling it again:
        window.skipNextCanClose = true;

        // Closing the tab and replacing it with a blank one is notably slower
        // than closing the window right away. If the caller opts in, take
        // the fast path.
        if (!gBrowser._removingTabs.size) {
          // This call actually closes the window, unless the user
          // cancels the operation.  We are finished here in both cases.
          this._isClosingWindow = true;
        }
        return null;
      }
    } else if (tabsPinned.length === 1 && tabsPinned[0] === tab) {
      return this.selectEmptyTab();
    }

    return null;
  }

  handleTabBeforeRemove() {
    // We run this AFTER the beforeunload event check, so we can
    // be sure that if we get here, the tab is actually going to be removed,
    // and beforeunload won't be called again. See gh-12922 for an example.
    if (!this.workspaceEnabled || !this._isClosingWindow) {
      return;
    }
    document.getElementById("cmd_closeWindow").doCommand();
  }

  addPopupListeners() {
    const workspaceActions = document.getElementById("zenWorkspaceMoreActions");
    workspaceActions.addEventListener(
      "popupshowing",
      this.updateWorkspaceActionsMenu.bind(this)
    );
    workspaceActions.addEventListener("popuphidden", event => {
      if (event.target !== workspaceActions) {
        return;
      }
      setTimeout(() => {
        setTimeout(() => {
          this.#contextMenuData = null;
        }, 0);
      }, 0); // Delay to ensure the context menu data is cleared after the popup is hidden
    });

    const contextChangeContainerTabMenu = document.getElementById(
      "context_zenWorkspacesOpenInContainerTab"
    );
    contextChangeContainerTabMenu.addEventListener(
      "popupshowing",
      this.updateWorkspaceActionsMenuContainer.bind(this)
    );
    contextChangeContainerTabMenu.addEventListener(
      "command",
      this.contextChangeContainerTab.bind(this)
    );
  }

  generateMenuItemForWorkspace(workspace, disableCurrent = false) {
    const item = document.createXULElement("menuitem");
    item.className = "zen-workspace-context-menu-item";
    item.setAttribute("zen-workspace-id", workspace.uuid);
    if (AppConstants.platform === "linux") {
      disableCurrent = true;
    }
    if (!disableCurrent) {
      item.setAttribute("type", "radio");
    }
    if (workspace.uuid === this.activeWorkspace) {
      item.setAttribute(disableCurrent ? "disabled" : "checked", true);
    }
    let name = workspace.name;
    const iconIsSvg = workspace.icon && workspace.icon.endsWith(".svg");
    if (workspace.icon && workspace.icon !== "" && !iconIsSvg) {
      name = `${workspace.icon}  ${name}`;
    }
    item.setAttribute("label", name);
    if (iconIsSvg) {
      item.setAttribute("image", workspace.icon);
      item.classList.add("zen-workspace-context-icon");
    }
    return item;
  }

  #contextMenuData = null;
  updateWorkspaceActionsMenu(event) {
    if (event.target.id !== "zenWorkspaceMoreActions") {
      return;
    }
    const openInContainerMenuItem = document.getElementById(
      "context_zenWorkspacesOpenInContainerTab"
    );
    if (this.shouldShowContainers) {
      openInContainerMenuItem.removeAttribute("hidden");
    } else {
      openInContainerMenuItem.setAttribute("hidden", "true");
    }
    // Spaces are managed from the library, so the entry needs it enabled.
    document.getElementById("context_zenManageWorkspaces").hidden =
      !Services.prefs.getBoolPref("zen.library.enabled");
    // Call parent node as on windows, the text can be double clicked
    let target;
    try {
      target = (
        event.target.anchorNode || event.explicitOriginalTarget
      )?.closest("toolbarbutton");
    } catch (e) {
      console.error("Error getting explicitOriginalTarget in context menu:", e);
    }
    this.#contextMenuData = {
      workspaceId: target?.getAttribute("zen-workspace-id"),
      originalTarget: target,
    };
    const workspaceName = document.getElementById("context_zenEditWorkspace");
    const themePicker = document.getElementById(
      "context_zenChangeWorkspaceTheme"
    );
    /* We can't show the rename input properly in collapsed state,
    so hide the workspace edit input */
    const isCollapsed = !Services.prefs.getBoolPref(
      "zen.view.sidebar-expanded"
    );
    workspaceName.hidden =
      isCollapsed ||
      (this.#contextMenuData.workspaceId &&
        this.#contextMenuData.workspaceId !== this.activeWorkspace);
    themePicker.hidden =
      this.#contextMenuData.workspaceId &&
      this.#contextMenuData.workspaceId !== this.activeWorkspace;
    const separator = document.getElementById("context_zenWorkspacesSeparator");
    for (const item of event.target.querySelectorAll(
      ".zen-workspace-context-menu-item"
    )) {
      item.remove();
    }
    if (!this.#contextMenuData.workspaceId) {
      separator.hidden = false;
      for (const workspace of this.getWorkspaces().reverse()) {
        const item = this.generateMenuItemForWorkspace(workspace);
        item.addEventListener("command", e => {
          this.changeWorkspaceWithID(
            e.target.closest("menuitem").getAttribute("zen-workspace-id")
          );
        });
        separator.after(item);
      }
    } else {
      separator.hidden = true;
    }
    this.#updateSpaceLockMenu();
    this.#updateSpaceMergeMenu();
  }

  #updateSpaceMergeMenu() {
    const menu = document.getElementById("context_zenMergeWorkspace");
    if (!menu) {
      return;
    }
    const popup = document.getElementById("context_zenMergeWorkspacePopup");
    const sourceId = this.#contextMenuData?.workspaceId || this.activeWorkspace;
    const targets = this.getWorkspaces().filter(ws => ws.uuid !== sourceId);
    popup.replaceChildren();
    menu.hidden = this.privateWindowOrDisabled || !targets.length;
    if (menu.hidden) {
      return;
    }
    for (const workspace of targets) {
      const item = document.createXULElement("menuitem");
      item.className = "zen-workspace-merge-target";
      item.setAttribute("zen-workspace-id", workspace.uuid);
      item.setAttribute("label", workspace.name || workspace.uuid);
      item.addEventListener("command", () => {
        this.requestSpaceMerge(sourceId, workspace.uuid);
      });
      popup.appendChild(item);
    }
  }

  #updateSpaceLockMenu() {
    const lockMenu = document.getElementById("context_zenSpaceLock");
    lockMenu.hidden =
      !lazy.ZenSpaceLock.supported || this.privateWindowOrDisabled;
    const space = this.getWorkspaceFromId(
      this.#contextMenuData?.workspaceId || this.activeWorkspace
    );
    document
      .getElementById("context_zenToggleSpaceLock")
      .toggleAttribute("checked", !!space?.locked);
    document.getElementById("context_zenLockSpacesNow").hidden =
      !lazy.ZenSpaceLock.hasUnlockedSpaces();
    document
      .getElementById("context_zenShareWorkspace")
      .toggleAttribute("disabled", lazy.ZenSpaceLock.isLocked(space));
  }

  /**
   * Turns the lock of the space the context menu is for on or off. Turning
   * off the lock of a space that is locked right now asks for the OS
   * credentials first.
   */
  async toggleSpaceLock() {
    const space = this.getWorkspaceFromId(
      this.#contextMenuData?.workspaceId || this.activeWorkspace
    );
    if (!space) {
      return;
    }
    if (space.locked) {
      if (
        lazy.ZenSpaceLock.isLocked(space) &&
        !(await lazy.ZenSpaceLock.unlock(window))
      ) {
        return;
      }
      delete space.locked;
    } else {
      lazy.ZenSpaceLock.markUnlocked(space.uuid);
      space.locked = true;
    }
    this.saveWorkspace(space);
  }

  lockSpacesNow() {
    lazy.ZenSpaceLock.lockAll();
  }

  /**
   * @param {string} aSpaceId
   * @returns {boolean} Whether the space hides its tabs right now.
   */
  isSpaceLocked(aSpaceId) {
    return lazy.ZenSpaceLock.isLocked(this.getWorkspaceFromId(aSpaceId));
  }

  updateWorkspaceActionsMenuContainer(event) {
    let workspace;
    if (this.#contextMenuData?.workspaceId) {
      workspace = this.getWorkspaceFromId(this.#contextMenuData.workspaceId);
    } else {
      workspace = this.getActiveWorkspaceFromCache();
    }
    let containerTabId = workspace.containerTabId;
    window.createUserContextMenu(event, {
      isContextMenu: true,
      excludeUserContextId: containerTabId,
      showDefaultTab: true,
    });

    const defaultItem = event.target.querySelector('[data-usercontextid="0"]');
    if (defaultItem) {
      defaultItem.removeAttribute("data-l10n-id");
      defaultItem.label = lazy.l10n.formatValueSync(
        "zen-workspace-default-profile"
      );
    }
  }

  saveWorkspace(
    workspaceData,
    { insertAfterId = null, insertBeforeId = null } = {}
  ) {
    if (this.privateWindowOrDisabled) {
      return;
    }
    const workspacesData = this._workspaceCache;
    const index = workspacesData.findIndex(
      ws => ws.uuid === workspaceData.uuid
    );
    const insertBeforeIndex = insertBeforeId
      ? workspacesData.findIndex(ws => ws.uuid === insertBeforeId)
      : -1;
    const insertAfterIndex = insertAfterId
      ? workspacesData.findIndex(ws => ws.uuid === insertAfterId)
      : -1;
    if (index !== -1) {
      workspacesData[index] = workspaceData;
    } else if (insertBeforeIndex !== -1) {
      workspacesData.splice(insertBeforeIndex, 0, workspaceData);
    } else if (insertAfterIndex !== -1) {
      workspacesData.splice(insertAfterIndex + 1, 0, workspaceData);
    } else {
      workspacesData.push(workspaceData);
    }

    this.#propagateWorkspaceData();
  }

  removeWorkspace(windowID) {
    let { promise, resolve } = Promise.withResolvers();
    this.#deleteWorkspaceOwnedTabs(windowID);

    let workspacesData = this.getWorkspaces();
    // Remove the workspace from the cache
    workspacesData = workspacesData.filter(
      workspace => workspace.uuid !== windowID
    );
    window.addEventListener(
      "ZenWorkspacesUIUpdate",
      () => {
        resolve();
      },
      { once: true }
    );
    this.#propagateWorkspaceData(workspacesData);
    gBrowser.tabContainer._invalidateCachedVisibleTabs();
    return promise;
  }

  isWorkspaceActive(workspace) {
    return workspace.uuid === this.activeWorkspace;
  }

  getActiveWorkspace() {
    return this.getActiveWorkspaceFromCache();
  }

  workspaceHasIcon(workspace) {
    return workspace.icon && workspace.icon !== "";
  }

  getWorkspaceIcon(workspace) {
    if (this.workspaceHasIcon(workspace)) {
      return workspace.icon;
    }
    try {
      return lazy.graphemes
        .segment(workspace.name)
        .containing()
        .segment.toUpperCase();
    } catch {
      return Array.from(workspace.name)[0]?.toUpperCase();
    }
  }

  get shouldShowContainers() {
    return (
      this.currentWindowIsSyncing &&
      Services.prefs.getBoolPref("privacy.userContext.ui.enabled")
    );
  }

  #propagateWorkspaceData(aSpaceData = null) {
    if (!this.#hasInitialized || this.privateWindowOrDisabled) {
      return;
    }
    window.dispatchEvent(new CustomEvent("ZenWorkspaceDataChanged"), {
      bubbles: true,
    });
    window.gZenWindowSync.propagateWorkspacesToAllWindows(
      aSpaceData ?? this._workspaceCache
    );
  }

  propagateWorkspaces(aWorkspaces) {
    const previousWorkspaces = this._workspaceCache || [];
    let promises = [];
    let hasChanged = false;
    // Remove any workspace elements here that no longer exist
    for (const previousWorkspace of previousWorkspaces) {
      if (
        this.workspaceElement(previousWorkspace.uuid) &&
        !aWorkspaces.find(w => w.uuid === previousWorkspace.uuid)
      ) {
        let promise = Promise.resolve();
        if (this.isWorkspaceActive(previousWorkspace)) {
          // If the removed workspace was active, switch to another one
          const newActiveWorkspace =
            aWorkspaces.find(w => w.uuid !== previousWorkspace.uuid) || null;
          promise = this.changeWorkspace(newActiveWorkspace);
        }
        promise = promise.then(() => {
          this.workspaceElement(previousWorkspace.uuid)?.remove();
          window.gZenThemePicker?.invalidateGradientCache(
            previousWorkspace.uuid
          );
          delete this.lastSelectedWorkspaceTabs[previousWorkspace.uuid];
        });
        promises.push(promise);
        hasChanged = true;
      }
    }
    // Add any new workspace elements here
    for (const workspace of aWorkspaces) {
      if (!this.workspaceElement(workspace.uuid)) {
        this.#createWorkspaceTabsSection(workspace);
        hasChanged = true;
      }
    }
    // Order the workspace elements correctly
    let previousElement = null;
    const arrowScrollbox = document.getElementById("tabbrowser-arrowscrollbox");
    for (const workspace of aWorkspaces) {
      const workspaceElement = this.workspaceElement(workspace.uuid);
      if (workspaceElement) {
        if (previousElement === null) {
          arrowScrollbox.moveBefore(
            workspaceElement,
            arrowScrollbox.firstChild
          );
          hasChanged = true;
        } else if (previousElement.nextSibling !== workspaceElement) {
          arrowScrollbox.moveBefore(
            workspaceElement,
            previousElement.nextSibling
          );
          hasChanged = true;
        }
        previousElement = workspaceElement;
      }
    }
    return Promise.all(promises).then(() => {
      this._workspaceCache = aWorkspaces;
      if (hasChanged) {
        this.#fireSpaceUIUpdate();
      }
      this._organizeWorkspaceStripLocations(this.getActiveWorkspaceFromCache());
      this.updateTabsContainers();
      this.updateWorkspacesChangeContextMenu();
      lazy.ZenSpaceLock.updateWindow(window);
    });
  }

  async reorderWorkspace(id, newPosition) {
    if (this.privateWindowOrDisabled) {
      return;
    }
    const workspaces = this.getWorkspaces();

    const workspace = workspaces.find(w => w.uuid === id);
    if (!workspace) {
      console.warn(`Workspace with ID ${id} not found for reordering.`);
      return;
    }

    // Remove the workspace from its current position
    const currentIndex = workspaces.indexOf(workspace);
    if (currentIndex === -1) {
      console.warn(`Workspace with ID ${id} not found in the list.`);
      return;
    }

    // Insert the workspace at the new position
    if (newPosition < 0 || newPosition >= workspaces.length) {
      console.warn(
        `Invalid position ${newPosition} for reordering workspace with ID ${id}.`
      );
      return;
    }

    workspaces.splice(currentIndex, 1);
    workspaces.splice(newPosition, 0, workspace);

    // Propagate the changes if the order has changed
    if (currentIndex !== newPosition) {
      this._workspaceCache = workspaces;
      this.#propagateWorkspaceData(workspaces);
    }
  }

  async openWorkspaceCreation() {
    let createForm;
    const previousWorkspace = this.getActiveWorkspace();
    document.documentElement.setAttribute("zen-creating-workspace", "true");
    await this.createAndSaveWorkspace("Space", undefined, false, 0, {
      insertAfterId: !gZenVerticalTabsManager._prefsRightSide
        ? previousWorkspace?.uuid
        : null,
      insertBeforeId: gZenVerticalTabsManager._prefsRightSide
        ? previousWorkspace?.uuid
        : null,
      beforeChangeCallback: async workspace => {
        createForm = document.createXULElement("zen-workspace-creation");
        createForm.setAttribute("workspace-id", workspace.uuid);
        createForm.setAttribute(
          "previous-workspace-id",
          previousWorkspace?.uuid || ""
        );
        this.creatingWorkspaceId = workspace.uuid;
        const spaceElement = this.workspaceElement(workspace.uuid);
        // No essentials sit above the form, so there's no room to reserve for
        // them. The switch animation needs a value to
        // animate the padding from.
        spaceElement.style.paddingTop = "0px";
        spaceElement.appendChild(createForm);
        // Keep the strip sitting on the previous space so that the new one,
        // together with its creation form, slides in like any other space.
        if (previousWorkspace) {
          this._organizeWorkspaceStripLocations(previousWorkspace, true);
        }
        await createForm.promiseInitialized;
      },
    });
    createForm.finishSetup();
  }

  #unpinnedTabsInWorkspace(workspaceID) {
    const workspaceElement = this.workspaceElement(workspaceID);
    const tabs = workspaceElement
      ? this.#tabsInContainers([
          workspaceElement.pinnedTabsContainer,
          workspaceElement.tabsContainer,
        ])
      : this.allStoredTabs;
    return tabs.filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === workspaceID &&
        tab.visible &&
        !tab.pinned
    );
  }

  #getClosableTabs(tabs) {
    const remainingTabs = tabs.filter(tab => {
      const attributes = [
        "selected",
        "multiselected",
        "pictureinpicture",
        "soundplaying",
      ];
      for (const attr of attributes) {
        if (tab.hasAttribute(attr)) {
          return false;
        }
      }
      const browser = tab.linkedBrowser;
      if (
        window.webrtcUI.browserHasStreams(browser) ||
        browser?.browsingContext?.currentWindowGlobal?.hasActivePeerConnections()
      ) {
        return false;
      }
      return true;
    });
    if (remainingTabs.length === 0) {
      return tabs; // If no tabs are safe to close, return all to force close
    }
    return remainingTabs;
  }

  #deleteAllUnpinnedTabsInWorkspace(tabs) {
    if (
      !gBrowser.warnAboutClosingTabs(
        tabs.length,
        window.Tabbrowser.closingTabsEnum.OTHER
      )
    ) {
      return false;
    }
    gBrowser.removeTabs(tabs, {
      closeWindowWithLastTab: false,
    });
    return true;
  }

  #deleteWorkspaceOwnedTabs(workspaceID) {
    const tabs = this.allStoredTabs.filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === workspaceID &&
        !tab.hasAttribute("zen-essential") &&
        !(tab.hasAttribute("zen-empty-tab") && !tab.group)
    );
    gBrowser.removeTabs(tabs, {
      closeWindowWithLastTab: false,
    });
  }

  async unloadWorkspace() {
    const workspaceId =
      this.#contextMenuData?.workspaceId || this.activeWorkspace;

    const tabsToUnload = this.allStoredTabs.filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === workspaceId &&
        !tab.hasAttribute("zen-empty-tab") &&
        !tab.hasAttribute("zen-essential") &&
        !tab.hasAttribute("pending")
    );

    if (tabsToUnload.length === 0) {
      return;
    }

    this.log("Unloading workspace", workspaceId);

    await gBrowser.explicitUnloadTabs(tabsToUnload); // TODO: unit test this
  }

  async unloadAllOtherWorkspaces() {
    const workspaceId =
      this.#contextMenuData?.workspaceId || this.activeWorkspace;

    const tabsToUnload = this.allStoredTabs.filter(
      tab =>
        tab.getAttribute("zen-workspace-id") !== workspaceId &&
        !tab.hasAttribute("zen-empty-tab") &&
        !tab.hasAttribute("zen-essential") &&
        !tab.hasAttribute("pending")
    );

    await gBrowser.explicitUnloadTabs(tabsToUnload);
  }

  /**
   * Gives a tab that just came in from another window a space that this one
   * has. A tab keeps the space it wore in the window it came from, which
   * this window may know nothing about, leaving the tab somewhere nothing
   * shows it (see gh-15810).
   *
   * @param {MozTabbrowserTab} aTab - The tab this window has just taken in
   * @param {string?} [aSpaceId] - The space it was asked to land in
   */
  adoptTabIntoSpace(aTab, aSpaceId = null) {
    if (!this.workspaceEnabled || aTab.hasAttribute("zen-essential")) {
      return;
    }
    if (!this._workspaceCache?.length || !this.activeWorkspace) {
      // A window opened for these tabs takes them in before it has spaces of
      // its own, so there is nothing to put them in yet.
      this.#adoptedBeforeSpaces.push([aTab, aSpaceId]);
      return;
    }
    const asked = aSpaceId ?? aTab.getAttribute("zen-workspace-id");
    const space = this.getWorkspaceFromId(asked) ? asked : this.activeWorkspace;
    if (space === aTab.getAttribute("zen-workspace-id")) {
      return;
    }
    aTab.setAttribute("zen-workspace-id", space);
    this.moveTabToWorkspace(aTab, space);
  }

  /** Tabs taken in from another window before this one had its spaces. */
  #adoptedBeforeSpaces = [];

  /** Puts those tabs in a space now that this window has them. */
  #settleAdoptedTabs() {
    const adopted = this.#adoptedBeforeSpaces;
    this.#adoptedBeforeSpaces = [];
    for (const [tab, spaceId] of adopted) {
      if (tab.isConnected && !tab.closing) {
        this.adoptTabIntoSpace(tab, spaceId);
      }
    }
  }

  moveTabToWorkspace(tab, workspaceID) {
    return this.moveTabsToWorkspace([tab], workspaceID);
  }

  moveTabsToWorkspace(tabs, workspaceID, { append = false } = {}) {
    const newTabPlacement =
      !append &&
      Services.prefs.getBoolPref("zen.view.show-newtab-button-top", false);
    tabs = newTabPlacement ? tabs.reverse() : tabs;
    for (let tab of tabs) {
      const workspaceContainer = this.workspaceElement(workspaceID);
      const container = tab.pinned
        ? workspaceContainer?.pinnedTabsContainer
        : workspaceContainer?.tabsContainer;
      if (container?.contains(tab)) {
        continue;
      }

      if (tab.hasAttribute("zen-essential")) {
        continue;
      }

      if (container) {
        const insertElement = newTabPlacement
          ? container.firstChild
          : container.lastChild;

        const previousWorkspaceID = tab.getAttribute("zen-workspace-id");
        if (tab.group?.hasAttribute("split-view-group")) {
          gBrowser.zenHandleTabMove(tab.group, () => {
            for (const subTab of tab.group.tabs) {
              subTab.setAttribute("zen-workspace-id", workspaceID);
            }
            container.insertBefore(tab.group, insertElement);
          });
          continue;
        }
        gBrowser.zenHandleTabMove(tab, () => {
          tab.setAttribute("zen-workspace-id", workspaceID);
          container.insertBefore(tab, insertElement);
        });

        if (this.lastSelectedWorkspaceTabs[previousWorkspaceID] === tab) {
          // This tab is no longer the last selected tab in the previous workspace because it's being moved to
          // the current workspace
          delete this.lastSelectedWorkspaceTabs[previousWorkspaceID];
        }
      }
      // also change glance tab if it's the same tab
      const glanceTab = tab.querySelector(".tabbrowser-tab[zen-glance-tab]");
      if (glanceTab) {
        glanceTab.setAttribute("zen-workspace-id", workspaceID);
      }
    }
    gBrowser.tabContainer._invalidateCachedTabs();
    return true;
  }

  /**
   * Whether two spaces can currently be merged into each other.
   *
   * @param {string} sourceUuid - The space that will be removed.
   * @param {string} targetUuid - The space that will receive its contents.
   * @returns {boolean}
   */
  canMergeSpaces(sourceUuid, targetUuid) {
    if (!this.workspaceEnabled || this.privateWindowOrDisabled) {
      return false;
    }
    if (!sourceUuid || !targetUuid || sourceUuid === targetUuid) {
      return false;
    }
    if (
      !this.getWorkspaceFromId(sourceUuid) ||
      !this.getWorkspaceFromId(targetUuid)
    ) {
      return false;
    }
    if (this.isSpaceLocked(sourceUuid) || this.isSpaceLocked(targetUuid)) {
      return false;
    }
    const sourceElement = this.workspaceElement(sourceUuid);
    const targetElement = this.workspaceElement(targetUuid);
    return !!(
      sourceElement?.pinnedTabsContainer &&
      sourceElement?.tabsContainer &&
      targetElement?.pinnedTabsContainer &&
      targetElement?.tabsContainer
    );
  }

  /**
   * Top-level pinned or normal items in one space section. Nested folders
   * and split-view members are moved through their top-level container.
   *
   * @param {Element} container
   * @param {{ pinned: boolean }} options
   * @returns {Array<Element>}
   */
  #spaceMergeItems(container, { pinned }) {
    if (!container) {
      return [];
    }
    return [...container.children].filter(item => {
      if (
        item.classList.contains("zen-tab-group-start") ||
        item.classList.contains("pinned-tabs-container-separator") ||
        item.id === "tabbrowser-arrowscrollbox-periphery" ||
        item.hasAttribute("zen-empty-tab") ||
        item.hasAttribute("zen-essential")
      ) {
        return false;
      }
      if (item.isZenFolder) {
        return pinned;
      }
      return gBrowser.isTab(item) || gBrowser.isTabGroup(item);
    });
  }

  /**
   * Counts and metadata shown before merging one space into another.
   *
   * @param {string} sourceUuid
   * @param {string} targetUuid
   * @returns {Promise<object|null>}
   */
  async previewSpaceMerge(sourceUuid, targetUuid) {
    if (!this.canMergeSpaces(sourceUuid, targetUuid)) {
      return null;
    }
    const source = this.getWorkspaceFromId(sourceUuid);
    const target = this.getWorkspaceFromId(targetUuid);
    const sourceElement = this.workspaceElement(sourceUuid);
    const tabs = [...sourceElement.querySelectorAll(".tabbrowser-tab")].filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === sourceUuid &&
        !tab.hasAttribute("zen-empty-tab") &&
        !tab.hasAttribute("zen-essential")
    );
    const splitViews = new Set();
    for (const tab of tabs) {
      if (tab.group?.hasAttribute("split-view-group")) {
        splitViews.add(tab.group);
      }
    }
    const pinnedItems = this.#spaceMergeItems(
      sourceElement.pinnedTabsContainer,
      { pinned: true }
    );
    const folders = [...sourceElement.querySelectorAll("zen-folder")];
    const topLevelFolders = pinnedItems.filter(item => item.isZenFolder);
    let bookmarks = 0;
    try {
      const byWorkspace =
        await ZenWorkspaceBookmarksStorage.getBookmarkGuidsByWorkspace();
      bookmarks = byWorkspace[sourceUuid]?.length || 0;
    } catch (e) {
      console.error("gZenWorkspaces: failed to count merge bookmarks", e);
    }
    const routingRules = gZenSpaceRoutingManager
      .getAllRoutes()
      .filter(route => route.openIn === sourceUuid).length;
    const sourceContainerTabId = this.#spaceContainerId(source);
    const targetContainerTabId = this.#spaceContainerId(target);
    return {
      sourceUuid,
      targetUuid,
      sourceName: source.name || sourceUuid,
      targetName: target.name || targetUuid,
      pinnedTabs: tabs.filter(tab => tab.pinned).length,
      normalTabs: tabs.filter(tab => !tab.pinned).length,
      folders: folders.length,
      topLevelFolders: topLevelFolders.length,
      subfolders: Math.max(0, folders.length - topLevelFolders.length),
      splitViews: splitViews.size,
      bookmarks,
      routingRules,
      sourceContainerTabId,
      targetContainerTabId,
      containerMismatch: sourceContainerTabId !== targetContainerTabId,
    };
  }

  #setMergeItemWorkspace(item, workspaceId) {
    const setWorkspace = element => {
      if (element?.hasAttribute("zen-essential")) {
        return;
      }
      element?.setAttribute("zen-workspace-id", workspaceId);
    };
    setWorkspace(item);
    if (gBrowser.isTab(item)) {
      const glanceTab = item.querySelector(".tabbrowser-tab[zen-glance-tab]");
      if (glanceTab) {
        setWorkspace(glanceTab);
      }
      return;
    }
    for (const element of item.querySelectorAll(
      ".tabbrowser-tab, zen-folder, tab-group"
    )) {
      setWorkspace(element);
      if (gBrowser.isTab(element)) {
        const glanceTab = element.querySelector(
          ".tabbrowser-tab[zen-glance-tab]"
        );
        if (glanceTab) {
          setWorkspace(glanceTab);
        }
      }
    }
  }

  #flushMergeItemTabs(item) {
    const tabs = gBrowser.isTab(item)
      ? [item]
      : [...item.querySelectorAll(".tabbrowser-tab")];
    for (const tab of tabs) {
      if (tab.linkedBrowser) {
        gBrowser.TabStateFlusher.flush(tab.linkedBrowser);
      }
    }
  }

  #moveMergeItem(item, workspaceId, container, anchor) {
    const move = () => {
      this.#setMergeItemWorkspace(item, workspaceId);
      container.insertBefore(item, anchor);
    };
    gBrowser.zenHandleTabMove(item, move);
    this.#flushMergeItemTabs(item);
    if (item.isZenFolder) {
      item.dispatchEvent(
        new CustomEvent("ZenFolderChangedWorkspace", { bubbles: true })
      );
    }
  }

  /**
   * Moves everything from one space into another and removes the source.
   * The target keeps its own metadata (name, icon, theme, container).
   *
   * @param {string} sourceUuid
   * @param {string} targetUuid
   * @returns {Promise<object|null>} The merge preview/report, or null if
   *   the spaces cannot be merged.
   */
  async mergeSpaces(sourceUuid, targetUuid) {
    const report = await this.previewSpaceMerge(sourceUuid, targetUuid);
    if (!report) {
      return null;
    }
    const source = this.getWorkspaceFromId(sourceUuid);
    const target = this.getWorkspaceFromId(targetUuid);
    const sourceElement = this.workspaceElement(sourceUuid);
    const targetElement = this.workspaceElement(targetUuid);
    const sourceWasActive = this.activeWorkspace === sourceUuid;
    const sourceSelectedTab =
      gBrowser.selectedTab?.getAttribute("zen-workspace-id") === sourceUuid
        ? gBrowser.selectedTab
        : this.lastSelectedWorkspaceTabs[sourceUuid];

    const workspacesBefore = this.getWorkspaces();
    const sourceIndex = workspacesBefore.findIndex(
      ws => ws.uuid === sourceUuid
    );
    const previousWorkspaceUuid =
      workspacesBefore[sourceIndex - 1]?.uuid ?? null;
    const nextWorkspaceUuid = workspacesBefore[sourceIndex + 1]?.uuid ?? null;
    const pinnedItems = this.#spaceMergeItems(
      sourceElement.pinnedTabsContainer,
      { pinned: true }
    );
    const normalItems = this.#spaceMergeItems(sourceElement.tabsContainer, {
      pinned: false,
    });
    const sourceData = structuredClone(source);
    const sourceLastSelected = this.lastSelectedWorkspaceTabs[sourceUuid];
    const targetHadLastSelected = Object.prototype.hasOwnProperty.call(
      this.lastSelectedWorkspaceTabs,
      targetUuid
    );
    const targetLastSelectedBefore = this.lastSelectedWorkspaceTabs[targetUuid];
    let bookmarksBefore = {};
    try {
      bookmarksBefore =
        await ZenWorkspaceBookmarksStorage.getBookmarkGuidsByWorkspace();
    } catch (e) {
      console.error("gZenWorkspaces: failed to snapshot merge bookmarks", e);
    }
    const sourceBookmarks = bookmarksBefore[sourceUuid] || [];
    const targetBookmarksBefore = bookmarksBefore[targetUuid] || [];
    const routeIds = gZenSpaceRoutingManager
      .getAllRoutes()
      .filter(route => route.openIn === sourceUuid)
      .map(route => route.id);
    const defaultWasSource =
      gZenSpaceRoutingManager.getDefaultExternalRoute() === sourceUuid;

    await ZenWorkspaceBookmarksStorage.mergeWorkspaceBookmarks(
      sourceUuid,
      targetUuid
    );
    await gZenSpaceRoutingManager.retargetWorkspace(sourceUuid, targetUuid);

    const pinnedAnchor =
      targetElement.pinnedTabsContainer.querySelector(
        ".pinned-tabs-container-separator"
      ) || targetElement.pinnedTabsContainer.lastChild;
    const normalAnchor =
      targetElement.tabsContainer.querySelector(
        "#tabbrowser-arrowscrollbox-periphery"
      ) || targetElement.tabsContainer.lastChild;
    if (pinnedItems.length && targetElement.collapsiblePins) {
      targetElement.collapsiblePins.collapsed = false;
    }
    for (const item of pinnedItems) {
      this.#moveMergeItem(
        item,
        targetUuid,
        targetElement.pinnedTabsContainer,
        pinnedAnchor
      );
    }
    for (const item of normalItems) {
      this.#moveMergeItem(
        item,
        targetUuid,
        targetElement.tabsContainer,
        normalAnchor
      );
    }
    delete this.lastSelectedWorkspaceTabs[sourceUuid];
    if (!this.lastSelectedWorkspaceTabs[targetUuid]) {
      const fallback =
        sourceSelectedTab?.isConnected &&
        sourceSelectedTab.getAttribute("zen-workspace-id") === targetUuid
          ? sourceSelectedTab
          : null;
      if (fallback) {
        this.lastSelectedWorkspaceTabs[targetUuid] =
          gZenGlanceManager.getTabOrGlanceParent(fallback);
      }
    }
    gBrowser.tabContainer._invalidateCachedTabs();
    if (sourceWasActive) {
      await this.changeWorkspace(target);
    }
    await this.removeWorkspace(sourceUuid);
    this.#lastMergeUndo = {
      sourceData,
      targetUuid,
      previousWorkspaceUuid,
      nextWorkspaceUuid,
      pinnedItemIds: pinnedItems.map(item => item.id),
      normalItemIds: normalItems.map(item => item.id),
      sourceBookmarks,
      targetBookmarksBefore,
      routeIds,
      defaultWasSource,
      sourceWasActive,
      sourceLastSelected,
      targetHadLastSelected,
      targetLastSelectedBefore,
    };
    return { ...report, source, target };
  }

  /**
   * @returns {boolean} Whether the last merge in this window can be undone.
   */
  canUndoLastSpaceMerge() {
    return !!this.#lastMergeUndo;
  }

  /**
   * Restores the source space and its items after the last merge.
   *
   * @returns {Promise<boolean>} Whether the undo was applied.
   */
  async undoLastSpaceMerge() {
    const undo = this.#lastMergeUndo;
    if (!undo) {
      return false;
    }
    this.#lastMergeUndo = null;
    const {
      sourceData,
      targetUuid,
      previousWorkspaceUuid,
      nextWorkspaceUuid,
      pinnedItemIds,
      normalItemIds,
      sourceBookmarks,
      targetBookmarksBefore,
      routeIds,
      defaultWasSource,
      sourceWasActive,
      sourceLastSelected,
      targetHadLastSelected,
      targetLastSelectedBefore,
    } = undo;
    const sourceUuid = sourceData.uuid;
    const target = this.getWorkspaceFromId(targetUuid);
    if (
      !target ||
      this.getWorkspaceFromId(sourceUuid) ||
      !this.workspaceElement(targetUuid)
    ) {
      return false;
    }
    const movedItems = [...pinnedItemIds, ...normalItemIds].map(id =>
      document.getElementById(id)
    );
    if (
      movedItems.some(
        item => !item || item.getAttribute("zen-workspace-id") !== targetUuid
      )
    ) {
      return false;
    }

    const saveOptions = {};
    if (
      previousWorkspaceUuid &&
      this.getWorkspaceFromId(previousWorkspaceUuid)
    ) {
      saveOptions.insertAfterId = previousWorkspaceUuid;
    } else if (
      nextWorkspaceUuid &&
      this.getWorkspaceFromId(nextWorkspaceUuid)
    ) {
      saveOptions.insertBeforeId = nextWorkspaceUuid;
    }
    this.saveWorkspace(structuredClone(sourceData), saveOptions);
    const sourceElement = this.workspaceElement(sourceUuid);
    if (!sourceElement) {
      return false;
    }

    await ZenWorkspaceBookmarksStorage.restoreMergedWorkspaceBookmarks(
      sourceUuid,
      targetUuid,
      sourceBookmarks,
      targetBookmarksBefore
    );
    await gZenSpaceRoutingManager.undoMergeRetarget(
      sourceUuid,
      targetUuid,
      routeIds,
      defaultWasSource
    );

    const pinnedAnchor =
      sourceElement.pinnedTabsContainer.querySelector(
        ".pinned-tabs-container-separator"
      ) || sourceElement.pinnedTabsContainer.lastChild;
    const normalAnchor =
      sourceElement.tabsContainer.querySelector(
        "#tabbrowser-arrowscrollbox-periphery"
      ) || sourceElement.tabsContainer.lastChild;
    for (const id of pinnedItemIds) {
      const item = document.getElementById(id);
      if (item) {
        this.#moveMergeItem(
          item,
          sourceUuid,
          sourceElement.pinnedTabsContainer,
          pinnedAnchor
        );
      }
    }
    for (const id of normalItemIds) {
      const item = document.getElementById(id);
      if (item) {
        this.#moveMergeItem(
          item,
          sourceUuid,
          sourceElement.tabsContainer,
          normalAnchor
        );
      }
    }
    if (sourceLastSelected) {
      this.lastSelectedWorkspaceTabs[sourceUuid] = sourceLastSelected;
    } else {
      delete this.lastSelectedWorkspaceTabs[sourceUuid];
    }
    if (targetHadLastSelected) {
      this.lastSelectedWorkspaceTabs[targetUuid] = targetLastSelectedBefore;
    } else {
      delete this.lastSelectedWorkspaceTabs[targetUuid];
    }
    gBrowser.tabContainer._invalidateCachedTabs();
    if (sourceWasActive) {
      const sourceWorkspace = this.getWorkspaceFromId(sourceUuid);
      if (sourceWorkspace) {
        await this.changeWorkspace(sourceWorkspace);
      }
    }
    return true;
  }

  #prepareNewWorkspace(space) {
    let tabCount = 0;
    for (let tab of gBrowser.tabs) {
      const isEssential = tab.getAttribute("zen-essential") === "true";
      if (
        !tab.hasAttribute("zen-workspace-id") &&
        !tab.pinned &&
        !isEssential
      ) {
        this.moveTabToWorkspace(tab, space.uuid);
        tabCount++;
      }
    }
    if (tabCount === 0) {
      this.selectEmptyTab();
    }
  }

  addChangeListeners(
    func,
    opts = {
      once: false,
    }
  ) {
    if (!this._changeListeners) {
      this._changeListeners = [];
    }
    this._changeListeners.push({ func, opts });
  }

  removeChangeListeners(func) {
    if (!this._changeListeners) {
      return;
    }
    this._changeListeners = this._changeListeners.filter(
      listener => listener.func !== func
    );
  }

  async changeWorkspaceWithID(workspaceID, ...args) {
    const workspace = this.getWorkspaceFromId(workspaceID);
    return await this.changeWorkspace(workspace, ...args);
  }

  async changeWorkspaceFromCommandLine(workspaceMatch) {
    // A URL in the same command line is opened in the same tick as this call
    // and takes its container from the active space, so the destination has to
    // become active before the first await rather than once the switch has
    // animated its way there.
    const early = this.resolveWorkspaceFromCLIString(workspaceMatch);
    const movedEarly = !!early && early.uuid !== this.activeWorkspace;
    if (movedEarly) {
      this.activeWorkspace = early.uuid;
    }

    await this.promiseInitialized;
    const workspace =
      early ?? this.resolveWorkspaceFromCLIString(workspaceMatch);
    if (!workspace) {
      return;
    }
    if (movedEarly) {
      // activeWorkspace is already the destination, so the switch has to be
      // told this is not a no-op.
      await this.changeWorkspace(workspace, { alwaysChange: true });
    } else if (workspace.uuid !== this.activeWorkspace) {
      await this.changeWorkspaceWithID(workspace.uuid);
    }
  }

  async changeWorkspace(workspace, ...args) {
    if (!this.workspaceEnabled) {
      return workspace;
    }
    this.finishSwitchAnimations();
    await this.#currentSpaceSwitchContext.promise;
    let { resolve, promise } = Promise.withResolvers();
    this.#currentSpaceSwitchContext = {
      promise,
      animations: [],
    };
    this.#inChangingWorkspace = true;
    try {
      this.log("Changing workspace to", workspace?.uuid);
      await this.#performWorkspaceChange(workspace, ...args);
      this.updateWorkspacesChangeContextMenu();
      lazy.ZenSpaceLock.updateWindow(window, {
        askToUnlock: true,
        waitToSettle: !!args[0]?.cycling,
      });
    } catch (e) {
      console.error("gZenWorkspaces: Error changing workspace", e);
    }
    this.#inChangingWorkspace = false;
    resolve();
    return workspace;
  }

  finishSwitchAnimations() {
    this.#currentSpaceSwitchContext.animations.forEach(animation => {
      animation.complete();
    });
  }

  _cancelSwipeAnimation() {
    this.#animateTabs(this.getActiveWorkspaceFromCache(), true);
  }

  async #performWorkspaceChange(
    workspace,
    { onInit = false, alwaysChange = false, whileScrolling = false } = {}
  ) {
    const previousWorkspace = this.getActiveWorkspace();
    alwaysChange = alwaysChange || onInit;
    this.activeWorkspace = workspace.uuid;
    if (
      previousWorkspace &&
      previousWorkspace.uuid === workspace.uuid &&
      !alwaysChange
    ) {
      this._cancelSwipeAnimation();
      return;
    }

    const workspaces = this.getWorkspaces();
    gZenFolders.cancelPopupTimer();

    // Refresh tab cache
    for (const otherWorkspace of workspaces) {
      const container = this.workspaceElement(otherWorkspace.uuid);
      container.active = otherWorkspace.uuid === workspace.uuid;
    }
    // note: We are calling this even though it is also called in `updateTabsContainers`. This is mostly
    // due to a race condition where the workspace strip is not updated before the tabs are moved.
    this.makeSureEmptyTabIsFirst();
    gBrowser.pinnedTabsContainer =
      this.pinnedTabsContainer || gBrowser.pinnedTabsContainer;
    gBrowser.tabContainer.pinnedTabsContainer =
      this.pinnedTabsContainer || gBrowser.tabContainer.pinnedTabsContainer;

    this.tabContainer._invalidateCachedTabs();
    if (!whileScrolling) {
      this._organizeWorkspaceStripLocations(previousWorkspace);
    }

    // Second pass: Handle tab selection
    this.tabContainer._invalidateCachedTabs();
    const tabToSelect = await this._handleTabSelection(
      workspace,
      onInit,
      previousWorkspace.uuid
    );
    if (tabToSelect?.linkedBrowser) {
      gBrowser.warmupTab(tabToSelect);
    }

    // Update UI and state
    const previousWorkspaceIndex = workspaces.findIndex(
      w => w.uuid === previousWorkspace.uuid
    );
    await this.#updateWorkspaceState(workspace, onInit, tabToSelect, {
      previousWorkspaceIndex,
      previousWorkspace,
    });
  }

  makeSureEmptyTabIsFirst() {
    if (
      gZenUIManager.testingEnabled &&
      this._emptyTab &&
      (this._emptyTab.closing || !this._emptyTab.isConnected)
    ) {
      this._emptyTab = gBrowser.tabs.find(
        tab => tab.hasAttribute("zen-empty-tab") && !tab.closing
      );
    }
    const emptyTab = this._emptyTab;
    if (emptyTab) {
      let changed =
        emptyTab.getAttribute("zen-workspace-id") !== this.activeWorkspace;
      if (changed) {
        emptyTab.setAttribute("zen-workspace-id", this.activeWorkspace);
      }
      const container = this.activeWorkspaceStrip;
      if (container && container.firstChild !== emptyTab) {
        container.insertBefore(emptyTab, container.firstChild);
        changed = true;
      }
      if (changed && emptyTab.linkedBrowser) {
        gBrowser.TabStateFlusher.flush(emptyTab.linkedBrowser);
      }
    }
    this.#fixTabPositions();
  }

  #fixTabPositions() {
    // See issue https://github.com/zen-browser/desktop/issues/10157
    if (this.tabContainer) {
      this.tabContainer._invalidateCachedTabs();
    }
    // Fix tabs _index values relative to the actual order
    const tabs = gBrowser.tabs;
    const usedGroups = new Set();
    let tPos = 0; // _index is used for the session store, not needed for folders
    let pPos = 0; // _pPos is used for the pinned tabs manager
    const recurseFolder = tab => {
      if (tab.group) {
        recurseFolder(tab.group);
        if (!usedGroups.has(tab.group.id)) {
          usedGroups.add(tab.group.id);
          tab.group._pPos = pPos++;
        }
      }
    };
    for (const tab of tabs) {
      recurseFolder(tab);
      tab._index = tPos++;
      if (!tab.hasAttribute("zen-empty-tab")) {
        tab._pPos = pPos++;
      }
    }
  }

  #updatePaddingTopOnTabs(
    workspaceElement,
    essentialContainer,
    forAnimation = false
  ) {
    if (
      workspaceElement &&
      !(
        this.#inChangingWorkspace &&
        !forAnimation &&
        !this._alwaysAnimatePaddingTop
      )
    ) {
      delete this._alwaysAnimatePaddingTop;
      const essentialsHeight = Math.max(
        2,
        window.windowUtils.getBoundsWithoutFlushing(essentialContainer).height
      );
      requestAnimationFrame(() => {
        workspaceElement.style.paddingTop = essentialsHeight + "px";
      });
    }
  }

  #setAnimatingBackground(animating) {
    for (const element of [
      lazy.browserBackgroundElement,
      lazy.toolbarBackgroundElement,
      gNavToolbox,
    ]) {
      element.toggleAttribute("animating-background", animating);
    }
  }

  _organizeWorkspaceStripLocations(
    workspace,
    justMove = false,
    offsetPixels = 0
  ) {
    this._organizingWorkspaceStrip = true;
    const workspaces = this.getWorkspaces();
    let workspaceIndex = workspaces.findIndex(w => w.uuid === workspace.uuid);
    if (!justMove) {
      this._fixIndicatorsNames(workspaces);
    }
    const otherContainersEssentials = document.querySelectorAll(
      `#zen-essentials .zen-workspace-tabs-section`
    );
    let nextSpaceIdx;
    const spaceLen = workspaces.length;
    if (offsetPixels > 0) {
      nextSpaceIdx = (workspaceIndex - 1 + spaceLen) % spaceLen;
    } else if (offsetPixels < 0) {
      nextSpaceIdx = (workspaceIndex + 1) % spaceLen;
    } else {
      nextSpaceIdx = workspaceIndex;
    }
    const workspaceContextId = workspace.containerTabId;
    const nextWorkspaceContextId = workspaces[nextSpaceIdx]?.containerTabId;
    const isCreatingWorkspace = workspace.uuid === this.creatingWorkspaceId;
    for (const otherWorkspace of workspaces) {
      const element = this.workspaceElement(otherWorkspace.uuid);
      let diff = workspaces.indexOf(otherWorkspace) - workspaceIndex;
      if (diff > Math.floor(spaceLen / 2)) {
        diff -= spaceLen;
      } else if (diff < -Math.floor(spaceLen / 2)) {
        diff += spaceLen;
      }
      const newTransform = diff * 100;
      const transform = `translateX(${newTransform + offsetPixels / 2}%)`;
      if (element.style.transform !== transform) {
        element.style.transform = transform;
      }
    }
    // Hide other essentials with different containerTabId
    for (const container of otherContainersEssentials) {
      // Get the next workspace contextId, if it's the same, dont apply offsetPixels
      // if it's not we do apply it
      if (
        isCreatingWorkspace ||
        (container.getAttribute("container") != workspace.containerTabId &&
          this.shouldAnimateEssentials)
      ) {
        container.setAttribute("hidden", "true");
      } else {
        container.removeAttribute("hidden");
      }
      if (
        nextWorkspaceContextId !== workspaceContextId &&
        offsetPixels &&
        this.shouldAnimateEssentials &&
        (container.getAttribute("container") == nextWorkspaceContextId ||
          container.getAttribute("container") == workspaceContextId)
      ) {
        container.removeAttribute("hidden");
        // Animate from the currently selected workspace
        const transform =
          container.getAttribute("container") == workspaceContextId
            ? `translateX(${offsetPixels / 2}%)`
            : // Animate from the next workspace, towards the current one
              `translateX(${offsetPixels / 2 + (offsetPixels > 0 ? -100 : 100)}%)`;
        if (container.style.transform !== transform) {
          container.style.transform = transform;
        }
      }
    }
    if (offsetPixels) {
      // Find the next workspace we are scrolling to
      const nextWorkspace = workspaces[nextSpaceIdx];
      if (nextWorkspace) {
        const {
          gradient: nextGradient,
          grain: nextGrain,
          grainTexture: nextGrainTexture,
          toolbarGradient: nextToolbarGradient,
        } = gZenThemePicker.getGradientForWorkspace(nextWorkspace);
        const percentage = Math.abs(offsetPixels) / 200;
        [lazy.browserBackgroundElement, lazy.toolbarBackgroundElement].forEach(
          element => {
            element.style.setProperty(
              "--zen-background-opacity",
              1 - percentage
            );
          }
        );
        if (!this._hasAnimatedBackgrounds) {
          this._hasAnimatedBackgrounds = true;
          lazy.browserBackgroundElement.style.setProperty(
            "--zen-main-browser-background-old",
            nextGradient
          );
          lazy.toolbarBackgroundElement.style.setProperty(
            "--zen-main-browser-background-toolbar-old",
            nextToolbarGradient
          );
          // The next space's grain rides along in the old slot, like its
          // gradient does.
          [
            lazy.browserBackgroundElement,
            lazy.toolbarBackgroundElement,
          ].forEach(element =>
            gZenThemePicker.setGrainLayer(
              element,
              nextGrain,
              nextGrainTexture,
              {
                old: true,
              }
            )
          );
          this.#setAnimatingBackground(true);
        }
      }
    } else {
      delete this._hasAnimatedBackgrounds;
    }
    delete this._organizingWorkspaceStrip;
  }

  /**
   * Drop the offset a creation form parked the essentials at.
   */
  resetEssentialsPosition() {
    for (const container of document.querySelectorAll(
      "#zen-essentials .zen-essentials-container"
    )) {
      container.style.removeProperty("transform");
    }
  }

  updateWorkspaceIndicator(currentWorkspace, workspaceIndicator) {
    if (!workspaceIndicator) {
      return;
    }
    const indicatorName = workspaceIndicator.querySelector(
      ".zen-current-workspace-indicator-name"
    );
    const indicatorIcon = workspaceIndicator.querySelector(
      ".zen-current-workspace-indicator-icon"
    );
    const iconStack = workspaceIndicator.querySelector(
      ".zen-current-workspace-indicator-stack"
    );

    if (this.workspaceHasIcon(currentWorkspace)) {
      indicatorIcon.removeAttribute("no-icon");
      iconStack.removeAttribute("no-icon");
    } else {
      indicatorIcon.setAttribute("no-icon", "true");
      iconStack.setAttribute("no-icon", "true");
    }
    const icon = this.getWorkspaceIcon(currentWorkspace);
    indicatorIcon.innerHTML = "";
    if (icon?.endsWith(".svg")) {
      const img = document.createElement("img");
      img.src = icon;
      indicatorIcon.appendChild(img);
    } else {
      indicatorIcon.textContent = icon;
    }
    indicatorName.textContent = currentWorkspace.name;
  }

  _fixIndicatorsNames(workspaces) {
    for (const workspace of workspaces) {
      const workspaceIndicator = this.workspaceElement(
        workspace.uuid
      )?.indicator;
      this.updateWorkspaceIndicator(workspace, workspaceIndicator);
    }
  }

  #crossfadeBackgrounds(duration) {
    const elements = [
      lazy.browserBackgroundElement,
      lazy.toolbarBackgroundElement,
    ];
    const shown = parseFloat(
      elements[0].style.getPropertyValue("--zen-background-opacity")
    );
    const from = shown >= 1 || !shown ? 0 : 1 - shown;
    // Same curve as the springs the tabs slide with.
    const { ease, duration: ms } = gZenUIManager.motion.spring.applyToOptions({
      bounce: 0,
      duration: duration * 1000,
    });
    const steps = Array.from({ length: 33 }, (_, i) => ease(i / 32));
    const options = { duration: ms, easing: `linear(${steps.join(", ")})` };
    const grainNew =
      "var(--zen-grainy-background-opacity, 0) * var(--zen-grain-alpha)";
    const grainOld =
      "var(--zen-grainy-background-opacity-old, 0) * var(--zen-grain-alpha-old)";
    const fades = [];
    const fade = (target, pseudoElement, opacity) => {
      if (target) {
        fades.push(target.animate({ opacity }, { ...options, pseudoElement }));
      }
    };
    for (const element of elements) {
      element.style.setProperty("--zen-background-opacity", 1);
      fade(element, "::after", [from, 1]);
      fade(element, "::before", [1 - from, 0]);
      const grain = element.querySelector(".zen-browser-grain");
      fade(grain, "::after", [
        `calc(${grainNew} * ${from})`,
        `calc(${grainNew})`,
      ]);
      fade(grain, "::before", [`calc(${grainOld} * ${1 - from})`, 0]);
    }
    return {
      complete: () => fades.forEach(animation => animation.finish()),
      then: (resolve, reject) =>
        Promise.all(fades.map(animation => animation.finished)).then(
          resolve,
          reject
        ),
    };
  }

  /* eslint-disable complexity */
  async #animateTabs(
    newWorkspace,
    shouldAnimate,
    tabToSelect = null,
    {
      previousWorkspaceIndex = null,
      previousWorkspace = null,
      onInit = false,
    } = {}
  ) {
    const suppressScrollbar = !!this._swipeManager?.isGestureActive;
    if (suppressScrollbar) {
      gZenUIManager.tabsWrapper.style.scrollbarWidth = "none";
    }
    const kGlobalAnimationDuration =
      Services.prefs.getIntPref("zen.workspaces.switch-animation-duration") /
      1000;
    this._animatingChange = true;
    const animations = [];
    const workspaces = this.getWorkspaces();
    const spaceLen = workspaces.length;
    const newWorkspaceIndex = workspaces.findIndex(
      w => w.uuid === newWorkspace.uuid
    );
    let diff = newWorkspaceIndex - previousWorkspaceIndex;
    if (diff > Math.floor(spaceLen / 2)) {
      diff -= spaceLen;
    } else if (diff < -Math.floor(spaceLen / 2)) {
      diff += spaceLen;
    }
    const isGoingLeft = diff < 0;
    const essentialsAnimData = [];
    if (shouldAnimate && this.shouldAnimateEssentials && previousWorkspace) {
      const creatingWorkspaceId = this.creatingWorkspaceId;
      const essentialsElements = new Map();
      for (const workspace of workspaces) {
        if (workspace.uuid === creatingWorkspaceId) {
          continue;
        }
        const element = this.getEssentialsSection(workspace.containerTabId);
        if (!essentialsElements.has(element)) {
          essentialsElements.set(element, []);
        }
        essentialsElements.get(element).push(workspace);
      }
      for (const [element, spaces] of essentialsElements) {
        essentialsAnimData.push({
          element,
          workspaces: spaces,
        });
      }
    }
    this.#setAnimatingBackground(true);
    if (shouldAnimate && previousWorkspace) {
      animations.push(this.#crossfadeBackgrounds(kGlobalAnimationDuration));
    }
    for (const element of document.querySelectorAll("zen-workspace")) {
      if (element.classList.contains("zen-essentials-container")) {
        continue;
      }
      const existingTransform = element.style.transform;
      const elementWorkspaceId = element.id;
      const elementWorkspaceIndex = workspaces.findIndex(
        w => w.uuid === elementWorkspaceId
      );
      let offset = elementWorkspaceIndex - newWorkspaceIndex;
      if (offset > Math.floor(spaceLen / 2)) {
        offset -= spaceLen;
      } else if (offset < -Math.floor(spaceLen / 2)) {
        offset += spaceLen;
      }
      offset = offset * 100;
      const newTransform = `translateX(${offset}%)`;
      // Only animate the workspace that is coming in, to avoid having multiple workspaces
      // animating off-screen at the same time which can cause performance issues. With an off
      // set of 1 or -1, so we animate the current workspace and the next one.
      const totalDistance = Math.abs(diff);
      const distanceToElement = isGoingLeft
        ? (previousWorkspaceIndex - elementWorkspaceIndex + spaceLen) % spaceLen
        : (elementWorkspaceIndex - previousWorkspaceIndex + spaceLen) %
          spaceLen;
      const willBeVisible = distanceToElement <= totalDistance;
      if (shouldAnimate) {
        if (!willBeVisible) {
          element.style.transform = newTransform;
        } else {
          const existingPaddingTop = element.style.paddingTop;
          animations.push(
            gZenUIManager.motion.animate(
              element,
              {
                transform: existingTransform
                  ? [existingTransform, newTransform]
                  : newTransform,
                paddingTop: existingTransform
                  ? [existingPaddingTop, existingPaddingTop]
                  : existingPaddingTop,
              },
              {
                type: "spring",
                bounce: 0,
                duration: kGlobalAnimationDuration,
              }
            )
          );
        }
      }
      element.active = offset === 0;
      if (offset === 0) {
        if (tabToSelect != gBrowser.selectedTab && !onInit) {
          gBrowser.selectedTab = tabToSelect;
        }
      }
    }
    if (this.shouldAnimateEssentials && previousWorkspace) {
      for (const data of essentialsAnimData) {
        const container = data.element;
        const essentialsWorkspaces = data.workspaces;

        const containsPrev = essentialsWorkspaces.some(
          w => w.uuid === previousWorkspace.uuid
        );
        const containsNew = essentialsWorkspaces.some(
          w => w.uuid === newWorkspace.uuid
        );

        if (!containsPrev && !containsNew) {
          container.setAttribute("hidden", "true");
          continue;
        }

        container.removeAttribute("hidden");

        if (containsPrev && containsNew) {
          container.style.transform = "translateX(0%)";
          continue;
        }

        let existingOffset, newOffset;
        const currentTransform =
          parseFloat(container.style.transform.split("(")[1]) || 0;
        if (containsPrev && !containsNew) {
          existingOffset = currentTransform;
          newOffset = isGoingLeft ? 100 : -100;
        } else {
          existingOffset = currentTransform || (isGoingLeft ? -100 : 100);
          newOffset = 0;
        }
        data.finalOffset = newOffset;
        const newTransform = `translateX(${newOffset}%)`;
        let existingTransform = `translateX(${existingOffset}%)`;
        if (shouldAnimate) {
          container.style.transform = existingTransform;
          animations.push(
            gZenUIManager.motion.animate(
              container,
              {
                transform: [existingTransform, newTransform],
              },
              {
                type: "spring",
                bounce: 0,
                duration: kGlobalAnimationDuration,
              }
            )
          );
        }
      }
    }
    if (shouldAnimate) {
      gZenUIManager._preventToolbarRebuild = true;
      gZenUIManager.updateTabsToolbar();
    }
    let promiseTimeout = new Promise(resolve =>
      setTimeout(resolve, kGlobalAnimationDuration * 1000 + 50)
    );
    this.#currentSpaceSwitchContext.animations = animations;
    // See issue https://github.com/zen-browser/desktop/issues/9334, we need to add
    // some sort of timeout to the animation promise, just in case it gets stuck.
    // We are doing a race between the timeout and the animations finishing.
    await Promise.race([Promise.all(animations), promiseTimeout]).catch(
      console.error
    );
    this.#currentSpaceSwitchContext.animations = [];
    this.#setAnimatingBackground(false);
    if (shouldAnimate) {
      for (const data of essentialsAnimData) {
        if (this.creatingWorkspaceId && data.finalOffset) {
          // The space being created has no essentials of its own, leave the
          // ones we just slid away parked off screen instead of snapping them
          // back under the creation form.
          continue;
        }
        data.element.style.removeProperty("transform");
      }
      this._alwaysAnimatePaddingTop = true;
      this.updateTabsContainers();
    }
    gBrowser.tabContainer._invalidateCachedTabs();
    if (suppressScrollbar && !this._swipeManager?.isGestureActive) {
      gZenUIManager.tabsWrapper.style.removeProperty("scrollbar-width");
    }
    this._animatingChange = false;
  }

  _shouldChangeToTab(aTab) {
    return !(aTab?.pinned && aTab?.hasAttribute("pending")) && !aTab?.closing;
  }

  async #shouldShowTabInCurrentWorkspace(tab) {
    const currentWorkspace = this.getActiveWorkspaceFromCache();
    return this._shouldShowTab(
      tab,
      currentWorkspace.uuid,
      currentWorkspace.containerTabId,
      this.getWorkspaces()
    );
  }

  /**
   * Keeps the empty tab selected while the active space is locked.
   *
   * @param {MozTabbrowserTab} aTab - The tab about to be selected.
   * @returns {boolean} Whether the selection was redirected to the empty tab.
   */
  shouldBlockTabSelection(aTab) {
    if (
      !aTab ||
      aTab.hasAttribute("zen-empty-tab") ||
      aTab.hasAttribute("zen-essential") ||
      aTab.getAttribute("zen-workspace-id") !== this.activeWorkspace ||
      !this.isSpaceLocked(this.activeWorkspace) ||
      !this._emptyTab ||
      this._emptyTab.closing
    ) {
      return false;
    }
    gBrowser.selectedTab = this._emptyTab;
    return true;
  }

  onBeforeTabSelect(aTab) {
    if (this.#inChangingWorkspace || !aTab) {
      // Just in case, Let's not do these checks while we are
      // in the middle of changing workspace,
      return false;
    }
    if (this.shouldBlockTabSelection(aTab)) {
      return true;
    }
    const tabSpace = aTab.getAttribute("zen-workspace-id");
    if (
      tabSpace &&
      tabSpace !== this.activeWorkspace &&
      !aTab.hasAttribute("zen-empty-tab") &&
      !aTab.hasAttribute("zen-essential")
    ) {
      this.lastSelectedWorkspaceTabs[tabSpace] =
        gZenGlanceManager.getTabOrGlanceParent(aTab);
      this.changeWorkspaceWithID(tabSpace);
      return true;
    }
    return false;
  }

  _shouldShowTab(tab, workspaceUuid, containerId, workspaces) {
    const isEssential = tab.getAttribute("zen-essential") === "true";
    const tabWorkspaceId = tab.getAttribute("zen-workspace-id");
    const tabContextId = tab.getAttribute("usercontextid") ?? "0";

    if (tab.hasAttribute("zen-glance-tab")) {
      return true; // Always show glance tabs
    }

    // See https://github.com/zen-browser/desktop/issues/10666, we should never
    // show closing tabs and consider them as not part of any workspace. This will
    // invalidate the `lastSelectedTab[previousWorkspaceId]` logic in `_handleTabSelection`
    if (tab.closing) {
      return false; // Never show closing tabs
    }

    // Handle essential tabs
    if (isEssential) {
      if (!this.containerSpecificEssentials) {
        return true; // Show all essential tabs when containerSpecificEssentials is false
      }

      if (containerId) {
        // In workspaces with default container: Show essentials that match the container
        return tabContextId == containerId;
      }
      // In workspaces without a default container: Show essentials that aren't in container-specific workspaces
      // or have usercontextid="0" or no usercontextid
      return (
        !tabContextId ||
        tabContextId === "0" ||
        !workspaces.some(
          workspace => workspace.containerTabId === parseInt(tabContextId, 10)
        )
      );
    }

    // For non-essential tabs (both normal and pinned)
    if (!tabWorkspaceId) {
      // Assign workspace ID to tabs without one
      this.moveTabToWorkspace(tab, workspaceUuid);
      return true;
    }

    // Show if tab belongs to current workspace
    return tabWorkspaceId === workspaceUuid;
  }

  async _handleTabSelection(workspace, onInit, previousWorkspaceId) {
    const currentSelectedTab = gBrowser.selectedTab;
    const oldWorkspaceId = previousWorkspaceId;
    const lastSelectedTab = this.lastSelectedWorkspaceTabs[workspace.uuid];

    const containerId = workspace.containerTabId?.toString();
    const workspaces = this.getWorkspaces();

    // Save current tab as last selected for old workspace if it shouldn't be visible in new workspace
    if (
      oldWorkspaceId &&
      oldWorkspaceId !== workspace.uuid &&
      !(
        currentSelectedTab === this._emptyTab &&
        this.isSpaceLocked(oldWorkspaceId)
      )
    ) {
      this.lastSelectedWorkspaceTabs[oldWorkspaceId] =
        gZenGlanceManager.getTabOrGlanceParent(currentSelectedTab);
    }

    let tabToSelect = null;
    if (!onInit && this._emptyTab && this.isSpaceLocked(workspace.uuid)) {
      tabToSelect = this._emptyTab;
    } else if (
      lastSelectedTab &&
      this._shouldShowTab(
        lastSelectedTab,
        workspace.uuid,
        containerId,
        workspaces
      )
    ) {
      tabToSelect = lastSelectedTab;
    } else if (!onInit && !tabToSelect) {
      // Create new tab if needed and no suitable tab was found
      tabToSelect = this._emptyTab;
    }
    // Find first suitable tab
    // If we found a tab to select, select it
    if (!tabToSelect || tabToSelect.closing) {
      tabToSelect = gBrowser.visibleTabs.find(tab => !tab.pinned);
      if (!tabToSelect && gBrowser.visibleTabs.length) {
        tabToSelect = gBrowser.visibleTabs[gBrowser.visibleTabs.length - 1];
      }
      if (!tabToSelect || !this._shouldChangeToTab(tabToSelect)) {
        // Never select an essential tab
        tabToSelect = null;
      }
    }

    if (tabToSelect && !onInit) {
      tabToSelect._visuallySelected = true;
    }

    // Always make sure we always unselect the tab from the old workspace
    if (currentSelectedTab && currentSelectedTab !== tabToSelect) {
      currentSelectedTab._selected = false;
    }
    return tabToSelect;
  }

  async #updateWorkspaceState(
    workspace,
    onInit,
    tabToSelect,
    { previousWorkspaceIndex, previousWorkspace } = {}
  ) {
    // Recalculate new tab observers
    gBrowser.tabContainer.observe(
      null,
      "nsPref:changed",
      "privacy.userContext.enabled"
    );

    gBrowser.tabContainer.arrowScrollbox = this.activeScrollbox;

    // Update workspace UI
    requestAnimationFrame(() => {
      gZenThemePicker.onWorkspaceChange(workspace);
    });

    this.workspaceIcons.activeIndex = workspace.uuid;
    await this.#animateTabs(
      workspace,
      !onInit && !this._animatingChange,
      tabToSelect,
      {
        previousWorkspaceIndex,
        previousWorkspace,
        onInit,
      }
    );
    // A swipe that took over from this switch is dragging the strip now.
    if (!this._swipeManager?.isGestureActive) {
      this._organizeWorkspaceStripLocations(workspace, true);
    }
    if (!this._swipeManager?.isGestureActive) {
      gZenUIManager.tabsWrapper.style.scrollbarWidth = "";
    }

    // Notify listeners
    if (this._changeListeners?.length) {
      for (const listener of this._changeListeners) {
        const { func, opts } = listener;
        await func({ workspace, onInit });
        if (opts.once) {
          this.removeChangeListeners(func);
        }
      }
    }

    // Avoid forcing a startup toolbar rebuild when there are no
    // workspace-specific bookmark assignments to apply.
    const hasWorkspaceBookmarks = !!Object.keys(
      this._workspaceBookmarksCache?.bookmarks || {}
    ).length;
    if (!onInit || hasWorkspaceBookmarks) {
      this._invalidateBookmarkContainers();
    }

    // Update workspace indicator
    await this.updateWorkspaceIndicator(workspace, this.workspaceIndicator);

    // Fix ctrl+tab behavior. Note, we dont call it with "await" because we dont want to wait for it
    this.#fixCtrlTabBehavior();

    // Bug: When updating from previous versions, we used to hide the tabs not used in the new workspace
    //  we now need to show them again.
    // TODO: Remove this on future versions
    if (onInit) {
      for (const tab of this.allStoredTabs) {
        gBrowser.showTab(tab);
      }
      for (const tab of gBrowser.tabs) {
        if (
          !tab.hasAttribute("zen-workspace-id") &&
          !tab.hasAttribute("zen-essential")
        ) {
          tab.setAttribute("zen-workspace-id", workspace.uuid);
        }
      }
      this.#fireSpaceUIUpdate();
    }
  }

  #fireSpaceUIUpdate() {
    window.dispatchEvent(
      new CustomEvent("ZenWorkspacesUIUpdate", {
        bubbles: true,
        detail: { activeIndex: this.activeWorkspace },
      })
    );
  }

  // Intentionally keep it as async!
  async #fixCtrlTabBehavior() {
    ctrlTab.uninit();
    ctrlTab.readPref();
  }

  _invalidateBookmarkContainers() {
    for (let i = 0, len = this.bookmarkMenus.length; i < len; i++) {
      const element = document.getElementById(this.bookmarkMenus[i]);
      if (element && element._placesView) {
        const placesView = element._placesView;
        placesView.invalidateContainer(placesView._resultNode);
      }
    }
    BookmarkingUI.updateEmptyToolbarMessage();
  }

  updateWorkspacesChangeContextMenu() {
    if (gZenWorkspaces.privateWindowOrDisabled) {
      return;
    }
    const workspaces = this.getWorkspaces().filter(
      w => w.uuid !== this.activeWorkspace
    );
    const ctxCommand = document.getElementById("cmd_zenCtxDeleteWorkspace");
    const hasMultipleWorkspaces = !!workspaces.length;
    if (!hasMultipleWorkspaces) {
      ctxCommand.setAttribute("disabled", "true");
    } else {
      ctxCommand.removeAttribute("disabled");
    }

    const popup = document
      .getElementById("zen-spaces-menubar")
      ?.querySelector("menupopup");
    if (!popup) {
      return;
    }
    for (const item of popup.querySelectorAll(
      ".zen-workspace-context-menu-item"
    )) {
      item.remove();
    }
    if (!hasMultipleWorkspaces) {
      return;
    }
    const separator = document.createXULElement("menuseparator");
    separator.classList.add("zen-workspace-context-menu-item");
    popup.appendChild(separator);
    workspaces.forEach((workspace, i) => {
      const menuItem = this.generateMenuItemForWorkspace(workspace);
      if (i < 10) {
        menuItem.setAttribute("key", `zen-workspace-switch-${i + 1}`);
      }
      menuItem.addEventListener("command", () => {
        this.changeWorkspace(workspace);
      });
      popup.appendChild(menuItem);
    });
  }

  #createWorkspaceData(name, icon, containerTabId = 0) {
    if (!this.currentWindowIsSyncing) {
      containerTabId =
        parseInt(
          globalThis.gBrowser?.selectedTab?.getAttribute("usercontextid")
        ) || 0;
      let label =
        ContextualIdentityService.getUserContextLabel(containerTabId) ||
        "Default";
      name = this.isPrivateWindow ? "Incognito" : label;
      if (this.isPrivateWindow) {
        icon = "chrome://browser/skin/zen-icons/private-window-small.svg";
      }
    }
    let workspace = {
      uuid: gZenUIManager.generateUuidv4(),
      icon,
      name,
      theme: nsZenThemePicker.getTheme([]),
      containerTabId,
    };
    return workspace;
  }

  async createAndSaveWorkspace(
    name = "Space",
    icon = undefined,
    dontChange = false,
    containerTabId = 0,
    {
      beforeChangeCallback = null,
      insertAfterId = null,
      insertBeforeId = null,
    } = {}
  ) {
    if (!this.workspaceEnabled) {
      return null;
    }
    // get extra tabs remaning (e.g. on new profiles) and just move them to the new workspace
    const extraTabs = Array.from(
      gBrowser.tabContainer.arrowScrollbox.children
    ).filter(
      child =>
        gBrowser.isTab(child) &&
        !child.hasAttribute("zen-workspace-id") &&
        !child.hasAttribute("zen-empty-tab") &&
        !child.hasAttribute("zen-essential")
    );
    let workspaceData = this.#createWorkspaceData(name, icon, containerTabId);
    if (!dontChange) {
      this.#prepareNewWorkspace(workspaceData);
      this.#createWorkspaceTabsSection(workspaceData, extraTabs);
      this._organizeWorkspaceStripLocations(workspaceData);
    }
    this.saveWorkspace(workspaceData, { insertAfterId, insertBeforeId });
    if (!dontChange) {
      if (beforeChangeCallback) {
        try {
          await beforeChangeCallback(workspaceData);
        } catch (e) {
          console.error("Error in beforeChangeCallback:", e);
        }
      }
      this.updateTabsContainers({
        target: this.workspaceElement(workspaceData.uuid).pinnedTabsContainer,
      });
      let changed = !!extraTabs.length;
      if (changed) {
        gBrowser.tabContainer._invalidateCachedTabs();
        gBrowser.selectedTab = extraTabs[0];
      }
      await this.changeWorkspace(workspaceData);
    }
    this.onWindowResize();
    return workspaceData;
  }

  updateTabsContainers(target = undefined, forAnimation = false) {
    this.makeSureEmptyTabIsFirst();
    if (target && !target.target?.parentNode) {
      target = null;
    }
    // This is what happens when we join a resize observer, an event listener
    // while using it as a method.
    const resolvedTarget = target?.target ? target.target : target;
    if (resolvedTarget) {
      this.onPinnedTabsResize([{ target: resolvedTarget }], forAnimation);
      return;
    }
    // Nothing points at one space, so they all need checking.
    if (forAnimation) {
      this.#updateAllTabsContainers(true);
      return;
    }
    if (!this.#queuedContainersUpdate) {
      this.#queuedContainersUpdate = window.requestAnimationFrame(() => {
        this.#queuedContainersUpdate = 0;
        this.#updateAllTabsContainers(false);
      });
    }
  }

  #queuedContainersUpdate = 0;

  #updateAllTabsContainers(forAnimation) {
    this.onPinnedTabsResize(
      this.#allPinnedContainers().map(container => ({ target: container })),
      forAnimation
    );
  }

  #allPinnedContainers() {
    const containers = [];
    for (const workspace of this.getWorkspaces()) {
      const container = this.workspaceElement(
        workspace.uuid
      )?.pinnedTabsContainer;
      if (container) {
        containers.push(container);
      }
    }
    return containers.length ? containers : [this.pinnedTabsContainer];
  }

  updateShouldHideSeparator(
    arrowScrollbox,
    pinnedContainer,
    fromTabSelection = false
  ) {
    const visibleTabsFound = () => {
      let count = 0;
      for (const child of arrowScrollbox.children) {
        if (
          !child.hasAttribute("hidden") &&
          !child.closing &&
          !child.hasAttribute("zen-empty-tab")
        ) {
          count++;
          if (count > 1) {
            // Early return
            return true;
          }
        }
      }
      return false;
    };

    // <= 2 because we have the empty tab and the new tab button
    const shouldHideSeparator = fromTabSelection
      ? pinnedContainer.hasAttribute("hide-separator")
      : !visibleTabsFound();
    if (shouldHideSeparator) {
      pinnedContainer.setAttribute("hide-separator", "true");
    } else {
      const workspaceID = pinnedContainer.getAttribute("zen-workspace-id");
      const tabs = this.#unpinnedTabsInWorkspace(workspaceID);
      const closableTabs = this.#getClosableTabs(tabs);
      const button = pinnedContainer.querySelector(
        ".zen-workspace-close-unpinned-tabs-button"
      );
      if (tabs.length === closableTabs.length) {
        button.setAttribute("can-close", "true");
      } else {
        button.removeAttribute("can-close");
      }
      pinnedContainer.removeAttribute("hide-separator");
    }
  }

  onPinnedTabsResize(entries, forAnimation = false) {
    if (
      document.documentElement.hasAttribute("inDOMFullscreen") ||
      customElements.get("zen-library")?.isLibrarySlightlyOpen ||
      !this._hasInitializedTabsStrip ||
      (this._organizingWorkspaceStrip && !forAnimation) ||
      document.documentElement.hasAttribute("zen-creating-workspace") ||
      document.documentElement.hasAttribute("customizing") ||
      this._swipeManager?.isGestureActive ||
      this._animatingChange
    ) {
      return;
    }
    // forAnimation may be of type "ResizeObserver" if it's not a boolean, just ignore it
    if (typeof forAnimation !== "boolean") {
      forAnimation = false;
    }
    for (const entry of entries) {
      let originalWorkspaceId = entry.target.getAttribute("zen-workspace-id");
      if (!originalWorkspaceId) {
        originalWorkspaceId =
          entry.target.closest("zen-workspace")?.id || this.activeWorkspace;
      }
      const workspacesIds = [];
      if (entry.target.closest("#zen-essentials")) {
        const workspaces = this.getWorkspaces().filter(w => {
          if (!this.containerSpecificEssentials) {
            return true;
          }
          // Only the essentials container declares "container"; a tab inside
          // it carries the same number on "usercontextid".
          const section = entry.target.closest(".zen-essentials-container");
          const userContextId = parseInt(
            section?.getAttribute("container") ||
              entry.target.getAttribute("usercontextid") ||
              "0"
          );
          return this.#spaceContainerId(w) === userContextId;
        });
        workspacesIds.push(...workspaces.map(w => w.uuid));
      } else {
        workspacesIds.push(originalWorkspaceId);
      }
      for (const workspaceId of workspacesIds) {
        if (workspaceId === this.creatingWorkspaceId) {
          // The space being created shows the creation form instead of its
          // essentials, so it doesn't reserve any room for them.
          continue;
        }
        const workspaceElement = this.workspaceElement(workspaceId);
        const workspaceObject = this.getWorkspaceFromId(workspaceId);
        if (!workspaceElement || !workspaceObject) {
          console.warn(
            "Workspace element or object not found for id",
            workspaceId
          );
          continue;
        }
        const arrowScrollbox = workspaceElement.tabsContainer;
        const pinnedContainer = workspaceElement.pinnedTabsContainer;
        const essentialContainer = this.getEssentialsSection(
          workspaceObject.containerTabId
        );
        const essentialNumChildren = [...essentialContainer.children].filter(
          child => child !== essentialContainer.essentialsPromo
        ).length;
        let essentialHackType = 0;
        if (essentialNumChildren === 6 || essentialNumChildren === 9) {
          essentialHackType = 1;
        } else if (essentialNumChildren % 2 === 0 && essentialNumChildren < 8) {
          essentialHackType = 2;
        } else if (essentialNumChildren === 5) {
          essentialHackType = 3;
        }
        if (essentialHackType > 0) {
          essentialContainer.setAttribute("data-hack-type", essentialHackType);
        } else {
          essentialContainer.removeAttribute("data-hack-type");
        }
        this.#updatePaddingTopOnTabs(
          workspaceElement,
          essentialContainer,
          forAnimation
        );
        this.updateShouldHideSeparator(arrowScrollbox, pinnedContainer);
      }
    }
  }

  async onTabBrowserInserted(event) {
    let tab = event.originalTarget;
    const isEssential = tab.getAttribute("zen-essential") === "true";
    const workspaceID = tab.getAttribute("zen-workspace-id");

    if (!this.workspaceEnabled || isEssential) {
      return;
    }

    if (workspaceID) {
      if (
        tab.hasAttribute("change-workspace") &&
        this.moveTabToWorkspace(tab, workspaceID)
      ) {
        this.lastSelectedWorkspaceTabs[workspaceID] =
          gZenGlanceManager.getTabOrGlanceParent(tab);
        tab.removeAttribute("change-workspace");
        const workspace = this.getWorkspaceFromId(workspaceID);
        setTimeout(() => {
          this.changeWorkspace(workspace);
        }, 0);
      }
      return;
    }

    let activeWorkspace = this.getActiveWorkspace();
    if (!activeWorkspace) {
      return;
    }
    if (tab.hasAttribute("zen-workspace-id")) {
      const tabWorkspaceId = tab.getAttribute("zen-workspace-id");
      this.moveTabToWorkspace(tab, tabWorkspaceId);
      await this.changeWorkspaceWithID(tabWorkspaceId);
    } else {
      tab.setAttribute("zen-workspace-id", activeWorkspace.uuid);
    }
  }

  #changeToEmptyTab() {
    const isEmpty = gBrowser.selectedTab.hasAttribute("zen-empty-tab");
    gZenCompactModeManager.sidebar.toggleAttribute(
      "zen-has-empty-tab",
      isEmpty
    );
    document.documentElement.setAttribute("zen-has-empty-tab", isEmpty);
  }

  async onLocationChange(event) {
    let tab = event.target;
    this.#changeToEmptyTab();
    if (
      !this.workspaceEnabled ||
      this.#inChangingWorkspace ||
      this._isClosingWindow
    ) {
      return;
    }

    if (tab.hasAttribute("zen-glance-tab")) {
      // Extract from parent node so we are not selecting the wrong (current) tab
      tab = tab.parentNode.closest(".tabbrowser-tab");
      console.assert(tab, "Tab not found for zen-glance-tab");
    }
    const workspaceID = tab.getAttribute("zen-workspace-id");
    const isEssential = tab.getAttribute("zen-essential") === "true";
    if (tab.hasAttribute("zen-empty-tab")) {
      return;
    }

    if (!isEssential) {
      const activeWorkspace = this.getActiveWorkspace();
      if (!activeWorkspace) {
        return;
      }

      // Only update last selected tab for non-essential tabs in their workspace
      if (workspaceID === activeWorkspace.uuid) {
        this.lastSelectedWorkspaceTabs[workspaceID] =
          gZenGlanceManager.getTabOrGlanceParent(tab);
      }

      // Switch workspace if needed
      if (
        workspaceID &&
        workspaceID !== activeWorkspace.uuid &&
        this._hasInitializedTabsStrip
      ) {
        const workspaceToChange = this.getWorkspaceFromId(workspaceID);
        if (!workspaceToChange) {
          return;
        }
        await this.changeWorkspace(workspaceToChange);
      }
    }
  }

  // Context menu management
  async contextChangeContainerTab(event) {
    this._organizingWorkspaceStrip = true;
    let workspaces = this.getWorkspaces();
    let workspace = workspaces.find(
      w =>
        w.uuid === (this.#contextMenuData?.workspaceId || this.activeWorkspace)
    );
    let userContextId = parseInt(
      event.target.getAttribute("data-usercontextid")
    );
    workspace.containerTabId = userContextId + 0; // +0 to convert to number
    this.saveWorkspace(workspace);
  }

  async closeAllUnpinnedTabs() {
    const workspaceId =
      this.#contextMenuData?.workspaceId || this.activeWorkspace;
    const unpinnedTabs = this.#unpinnedTabsInWorkspace(workspaceId);
    const closableTabs = this.#getClosableTabs(unpinnedTabs);

    if (!closableTabs.length) {
      return;
    }
    if (!this.#deleteAllUnpinnedTabsInWorkspace(closableTabs)) {
      return;
    }

    const restoreClosedTabsShortcut =
      lazy.ZenKeyboardShortcuts.getShortcutDisplayFromCommand(
        window,
        "History:RestoreLastClosedTabOrWindowOrSession"
      );

    gZenUIManager.showToast("zen-workspaces-close-all-unpinned-tabs-toast", {
      l10nArgs: {
        shortcut: restoreClosedTabsShortcut,
      },
    });
  }

  contextShareWorkspace() {
    const workspaceId =
      this.#contextMenuData?.workspaceId || this.activeWorkspace;
    if (this.isSpaceLocked(workspaceId)) {
      return;
    }
    gZenShareManager.shareSpace(workspaceId);
  }

  async #showMergeConfirmDialog(preview) {
    const [
      title,
      subtitle,
      warning,
      cancelLabel,
      confirmLabel,
      pinnedLabel,
      tabsLabel,
      foldersLabel,
      subfoldersLabel,
      splitsLabel,
      bookmarksLabel,
      routingLabel,
    ] = await document.l10n.formatValues([
      {
        id: "zen-workspaces-merge-title",
        args: { source: preview.sourceName, target: preview.targetName },
      },
      {
        id: "zen-workspaces-merge-subtitle",
        args: { source: preview.sourceName, target: preview.targetName },
      },
      {
        id: "zen-workspaces-merge-container-warning",
        args: { source: preview.sourceName, target: preview.targetName },
      },
      { id: "zen-workspaces-merge-cancel" },
      { id: "zen-workspaces-merge-confirm" },
      { id: "zen-workspaces-merge-stat-pinned" },
      { id: "zen-workspaces-merge-stat-tabs" },
      { id: "zen-workspaces-merge-stat-folders" },
      { id: "zen-workspaces-merge-stat-subfolders" },
      { id: "zen-workspaces-merge-stat-splits" },
      { id: "zen-workspaces-merge-stat-bookmarks" },
      { id: "zen-workspaces-merge-stat-routing" },
    ]);
    const dialog = document.createElementNS(
      "http://www.w3.org/1999/xhtml",
      "dialog"
    );
    dialog.className = "zen-merge-dialog";
    dialog.setAttribute("aria-modal", "true");
    dialog.innerHTML = `
      <div class="zen-merge-dialog-content">
        <div class="zen-merge-dialog-heading">
          <h2 class="zen-merge-dialog-title"></h2>
          <p class="zen-merge-dialog-subtitle"></p>
        </div>
        <div class="zen-merge-dialog-stats"></div>
        <p class="zen-merge-dialog-warning"></p>
        <div class="zen-merge-dialog-actions">
          <button type="button" class="zen-merge-dialog-button zen-merge-dialog-cancel"></button>
          <button type="button" class="zen-merge-dialog-button zen-merge-dialog-confirm zen-merge-dialog-primary"></button>
        </div>
      </div>`;
    dialog.querySelector(".zen-merge-dialog-title").textContent = title;
    dialog.querySelector(".zen-merge-dialog-subtitle").textContent = subtitle;
    dialog.querySelector(".zen-merge-dialog-cancel").textContent = cancelLabel;
    dialog.querySelector(".zen-merge-dialog-confirm").textContent =
      confirmLabel;
    const warningEl = dialog.querySelector(".zen-merge-dialog-warning");
    if (preview.containerMismatch) {
      warningEl.textContent = warning;
    } else {
      warningEl.remove();
    }
    const statsEl = dialog.querySelector(".zen-merge-dialog-stats");
    const stats = [
      [pinnedLabel, preview.pinnedTabs],
      [tabsLabel, preview.normalTabs],
      [foldersLabel, preview.folders],
      [subfoldersLabel, preview.subfolders],
      [splitsLabel, preview.splitViews],
      [bookmarksLabel, preview.bookmarks],
      [routingLabel, preview.routingRules],
    ];
    const create = tag =>
      document.createElementNS("http://www.w3.org/1999/xhtml", tag);
    for (const [label, value] of stats) {
      const tile = create("div");
      tile.className = "zen-merge-dialog-stat";
      const valueEl = create("span");
      valueEl.className = "zen-merge-dialog-stat-value";
      valueEl.textContent = String(value);
      const labelEl = create("span");
      labelEl.className = "zen-merge-dialog-stat-label";
      labelEl.textContent = label;
      tile.append(valueEl, labelEl);
      statsEl.appendChild(tile);
    }
    return new Promise(resolve => {
      let settled = false;
      const finish = result => {
        if (settled) {
          return;
        }
        settled = true;
        dialog.close();
        dialog.remove();
        resolve(result);
      };
      dialog
        .querySelector(".zen-merge-dialog-cancel")
        .addEventListener("click", () => finish(false));
      dialog
        .querySelector(".zen-merge-dialog-confirm")
        .addEventListener("click", () => finish(true));
      dialog.addEventListener("cancel", event => {
        event.preventDefault();
        finish(false);
      });
      dialog.addEventListener("click", event => {
        if (event.target === dialog) {
          finish(false);
        }
      });
      document.documentElement.appendChild(dialog);
      dialog.showModal();
      dialog.querySelector(".zen-merge-dialog-cancel").focus();
    });
  }

  /**
   * Confirms and merges one space into another.
   *
   * @param {string} sourceUuid
   * @param {string} targetUuid
   * @returns {Promise<boolean>} Whether the merge was applied.
   */
  async requestSpaceMerge(sourceUuid, targetUuid) {
    if (!sourceUuid || !targetUuid || sourceUuid === targetUuid) {
      return false;
    }
    if (
      !this.getWorkspaceFromId(sourceUuid) ||
      !this.getWorkspaceFromId(targetUuid)
    ) {
      return false;
    }
    if (this.isSpaceLocked(sourceUuid) || this.isSpaceLocked(targetUuid)) {
      if (!(await lazy.ZenSpaceLock.unlock(window))) {
        return false;
      }
    }
    const preview = await this.previewSpaceMerge(sourceUuid, targetUuid);
    if (!preview) {
      return false;
    }
    if (!(await this.#showMergeConfirmDialog(preview))) {
      return false;
    }
    const report = await this.mergeSpaces(sourceUuid, targetUuid);
    if (!report) {
      return false;
    }
    gZenUIManager.showToast("zen-workspaces-merge-toast", {
      l10nArgs: {
        source: report.sourceName,
        target: report.targetName,
      },
      timeout: 10000,
      button: {
        id: "zen-workspaces-merge-undo-button",
        command: async () => {
          gZenUIManager.hideToast("zen-workspaces-merge-toast");
          if (!(await this.undoLastSpaceMerge())) {
            gZenUIManager.showToast("zen-workspaces-merge-undo-failed");
          }
        },
      },
    });
    const undoButton = document.getElementById(
      "zen-workspaces-merge-undo-button"
    );
    if (undoButton) {
      document.l10n.setAttributes(
        undoButton,
        "zen-workspaces-merge-undo-button"
      );
    }
    return true;
  }

  async contextDeleteWorkspace() {
    const workspaceId =
      this.#contextMenuData?.workspaceId || this.activeWorkspace;
    const [title, body] = await document.l10n.formatValues([
      { id: "zen-workspaces-delete-workspace-title" },
      {
        id: "zen-workspaces-delete-workspace-body",
        args: { name: this.getWorkspaceFromId(workspaceId).name },
      },
    ]);
    if (Services.prompt.confirm(window, title, body)) {
      this.removeWorkspace(workspaceId);
    }
  }

  findTabToBlur(tab) {
    if (
      (!tab || !this._shouldChangeToTab(tab) || !gBrowser.tabs.includes(tab)) &&
      this._emptyTab
    ) {
      return this._emptyTab;
    }
    return tab;
  }

  async changeWorkspaceShortcut(
    offset = 1,
    whileScrolling = false,
    disableWrap = false
  ) {
    // Cycle through workspaces
    let workspaces = this.getWorkspaces();
    let activeWorkspace = this.getActiveWorkspace();
    let workspaceIndex = workspaces.indexOf(activeWorkspace);

    // note: offset can be negative
    let targetIndex = workspaceIndex + offset;
    if (this.shouldWrapAroundNavigation && !disableWrap) {
      // Add length to handle negative indices and loop
      targetIndex = (targetIndex + workspaces.length) % workspaces.length;
    } else {
      // Clamp within bounds to disable looping
      targetIndex = Math.max(0, Math.min(workspaces.length - 1, targetIndex));
    }

    let nextWorkspace = workspaces[targetIndex];
    return await this.changeWorkspace(nextWorkspace, { whileScrolling });
  }

  #initializeWorkspaceTabContextMenus() {
    if (this.privateWindowOrDisabled) {
      const commandsToDisable = [
        "cmd_zenOpenFolderCreation",
        "cmd_zenOpenWorkspaceCreation",
        "zen-context-menu-new-folder-toolbar",
      ];
      commandsToDisable.forEach(cmd => {
        const element = document.getElementById(cmd);
        if (element) {
          element.setAttribute("disabled", true);
        }
      });
    }
  }

  async changeTabWorkspace(workspaceID, tabs) {
    document.getElementById("tabContextMenu").hidePopup();
    this.moveTabsToWorkspace([...tabs], workspaceID);
    // Make sure we select the last tab in the new workspace
    this.lastSelectedWorkspaceTabs[workspaceID] =
      gZenGlanceManager.getTabOrGlanceParent(tabs[tabs.length - 1]);
    const workspaces = this.getWorkspaces();
    await this.changeWorkspace(
      workspaces.find(workspace => workspace.uuid === workspaceID)
    );
  }

  // Tab browser utilities

  getContextIdIfNeeded(userContextId, fromExternal, triggeringPrincipal) {
    if (!this.workspaceEnabled) {
      return [userContextId, false, undefined];
    }

    if (
      triggeringPrincipal &&
      triggeringPrincipal.isAddonOrExpandedAddonPrincipal &&
      typeof userContextId === "undefined"
    ) {
      return [userContextId, false, undefined];
    }

    if (
      this.shouldForceContainerTabsToWorkspace &&
      typeof userContextId !== "undefined" &&
      this._workspaceCache &&
      !fromExternal
    ) {
      // Find all workspaces that match the given userContextId
      const matchingWorkspaces = this._workspaceCache.filter(
        workspace => workspace.containerTabId === userContextId
      );

      // Check if exactly one workspace matches
      if (matchingWorkspaces.length === 1) {
        const workspace = matchingWorkspaces[0];
        if (workspace.uuid !== this.getActiveWorkspaceFromCache().uuid) {
          return [userContextId, true, workspace.uuid];
        }
      }
    }

    const activeWorkspace = this.getActiveWorkspaceFromCache();
    const activeWorkspaceUserContextId = activeWorkspace?.containerTabId;

    if (
      fromExternal !== true &&
      typeof userContextId !== "undefined" &&
      userContextId !== activeWorkspaceUserContextId
    ) {
      return [userContextId, false, undefined];
    }
    return [activeWorkspaceUserContextId, true, undefined];
  }

  getTabsToExclude(aTab) {
    // Essentials don't belong to any space, so compare against the active one.
    // Otherwise, every regular tab would be excluded. See gh-17317.
    const tabWorkspaceId =
      aTab.getAttribute("zen-workspace-id") || this.activeWorkspace;
    const containerId = aTab.getAttribute("usercontextid") ?? "0";
    return gBrowser.tabs.filter(
      tab =>
        tab.hasAttribute("discarded-skip-on-close") ||
        (!this._shouldShowTab(
          tab,
          tabWorkspaceId,
          containerId,
          this._workspaceCache
        ) &&
          !tab.hasAttribute("zen-empty-tab"))
    );
  }

  async shortcutSwitchTo(index) {
    const workspaces = this.getWorkspaces();
    // The index may be out of bounds, if it doesnt exist, don't do anything
    if (index >= workspaces.length || index < 0) {
      return;
    }
    const workspaceToSwitch = workspaces[index];
    await this.changeWorkspace(workspaceToSwitch);
  }

  isBookmarkInAnotherWorkspace(bookmark) {
    if (!this._workspaceBookmarksCache?.bookmarks) {
      return false;
    }
    const bookmarkGuid = bookmark.bookmarkGuid;
    const activeWorkspaceUuid = this.activeWorkspace;
    let isInActiveWorkspace = false;
    let isInOtherWorkspace = false;

    for (const [workspaceUuid, bookmarkGuids] of Object.entries(
      this._workspaceBookmarksCache.bookmarks
    )) {
      if (bookmarkGuids.includes(bookmarkGuid)) {
        if (workspaceUuid === activeWorkspaceUuid) {
          isInActiveWorkspace = true;
        } else {
          isInOtherWorkspace = true;
        }
      }
    }

    // Return true only if the bookmark is in another workspace and not in the active one
    return isInOtherWorkspace && !isInActiveWorkspace;
  }

  // Session restore functions
  get allStoredTabs() {
    if (this._allStoredTabs) {
      return this._allStoredTabs;
    }

    // we need to go through each tab in each container
    const essentialsContainer = document.querySelectorAll(
      "#zen-essentials .zen-workspace-tabs-section"
    );
    let pinnedContainers = [];
    let normalContainers = [];
    if (!this._hasInitializedTabsStrip) {
      pinnedContainers = [document.getElementById("pinned-tabs-container")];
      normalContainers = [this.activeWorkspaceStrip];
    } else {
      let workspaces = Array.from(this._workspaceCache || []);
      // Make the active workspace first
      workspaces = workspaces.sort((a, b) =>
        /* eslint-disable no-nested-ternary */
        a.uuid === this.activeWorkspace
          ? -1
          : b.uuid === this.activeWorkspace
            ? 1
            : 0
      );
      for (const workspace of workspaces) {
        const container = this.workspaceElement(workspace.uuid);
        if (container) {
          pinnedContainers.push(container.pinnedTabsContainer);
          normalContainers.push(container.tabsContainer);
        }
      }
    }
    return (this._allStoredTabs = this.#tabsInContainers([
      ...essentialsContainer,
      ...pinnedContainers,
      ...normalContainers,
    ]));
  }

  /**
   * @param {Element[]} containers - Tab sections whose children are tabs or
   *   tab groups
   * @returns {MozTabbrowserTab[]} Their tabs, each followed by its glance
   */
  #tabsInContainers(containers) {
    const tabs = [];
    for (const container of containers) {
      for (const tab of container.children) {
        if (gBrowser.isTab(tab)) {
          this.#pushTabAndGlance(tabs, tab);
        } else if (gBrowser.isTabGroup(tab)) {
          for (const groupTab of tab.tabs) {
            this.#pushTabAndGlance(tabs, groupTab);
          }
        }
      }
    }
    return tabs;
  }

  #pushTabAndGlance(tabs, tab) {
    tabs.push(tab);
    if (tab.hasAttribute("glance-id")) {
      const glance = tab.querySelector(".tabbrowser-tab[glance-id]");
      if (glance) {
        tabs.push(glance);
      }
    }
  }

  get allTabGroups() {
    if (!this._hasInitializedTabsStrip) {
      let children = this.tabboxChildren;
      return children.filter(node => gBrowser.isTabGroup(node));
    }
    const essentialsContainers = document.querySelectorAll(
      "#zen-essentials .zen-essentials-container"
    );
    const pinnedContainers = [];
    const normalContainers = [];
    for (const workspace of this._workspaceCache) {
      const container = this.workspaceElement(workspace.uuid);
      if (container) {
        pinnedContainers.push(container.pinnedTabsContainer);
        normalContainers.push(container.tabsContainer);
      }
    }
    const containers = [
      ...essentialsContainers,
      ...pinnedContainers,
      ...normalContainers,
    ];
    const tabGroups = [];
    for (const container of containers) {
      for (const tabGroup of container.querySelectorAll("tab-group")) {
        tabGroups.push(tabGroup);
      }
      for (const tabGroup of container.querySelectorAll("zen-folder")) {
        tabGroups.push(tabGroup);
      }
    }
    return tabGroups;
  }

  get allUsedBrowsers() {
    if (!this._hasInitializedTabsStrip) {
      return gBrowser.browsers;
    }
    const browsers = [];
    for (const tab of this.allStoredTabs) {
      const browser = tab.linkedBrowser;
      if (browser) {
        browsers.push(browser);
      }
    }
    return browsers;
  }

  get pinnedTabCount() {
    return this.pinnedTabsContainer.children.length - 1;
  }

  reorganizeTabsAfterWelcome() {
    const children = gBrowser.tabContainer.arrowScrollbox.children;
    const remainingTabs = Array.from(children).filter(child =>
      gBrowser.isTab(child)
    );
    for (const tab of remainingTabs) {
      this.moveTabToWorkspace(tab, this.activeWorkspace);
    }
  }

  async switchIfNeeded(browser) {
    const tab = gBrowser.getTabForBrowser(browser);
    await this.switchTabIfNeeded(tab);
  }

  async switchTabIfNeeded(tab) {
    if (!tab || window.closed) {
      console.warn("switchTabIfNeeded called with null tab");
      return;
    }

    // Validate tab state
    if (
      tab.closing ||
      !tab.documentGlobal ||
      tab.documentGlobal.closed ||
      !tab.linkedBrowser
    ) {
      console.warn("Tab is no longer valid, cannot select it");
      return;
    }

    try {
      const currentWorkspace = this.getActiveWorkspaceFromCache();
      // Check if we need to change workspace
      if (
        (tab.getAttribute("zen-workspace-id") !== this.activeWorkspace &&
          !tab.hasAttribute("zen-essential")) ||
        (currentWorkspace.containerTabId !==
          parseInt(tab.parentNode.getAttribute("container")) &&
          this.containerSpecificEssentials)
      ) {
        // Use a mutex-like approach to prevent concurrent workspace changes
        if (this._workspaceChangeInProgress) {
          console.warn(
            "Workspace change already in progress, deferring tab switch"
          );
          return;
        }

        let workspaceToSwitch = undefined;
        if (tab.hasAttribute("zen-essential")) {
          // Find first workspace with the same container
          const containerTabId = parseInt(
            tab.parentNode.getAttribute("container")
          );
          // +0 to convert to number
          workspaceToSwitch = this._workspaceCache.find(
            workspace => workspace.containerTabId + 0 === containerTabId
          );
        } else {
          workspaceToSwitch = this.getWorkspaceFromId(
            tab.getAttribute("zen-workspace-id")
          );
        }
        if (!workspaceToSwitch) {
          console.error("No workspace found for tab, cannot switch");
          gBrowser.selectedTab = tab;
          return;
        }

        this._workspaceChangeInProgress = true;
        try {
          this.lastSelectedWorkspaceTabs[workspaceToSwitch.uuid] =
            gZenGlanceManager.getTabOrGlanceParent(tab);
          await this.changeWorkspace(workspaceToSwitch);
        } finally {
          this._workspaceChangeInProgress = false;
        }
      }

      // Safely switch to the tab using our debounced method
      gBrowser.selectedTab = tab;
    } catch (e) {
      console.error("Error in switchTabIfNeeded:", e);
    }
  }

  getDefaultContainer() {
    if (!this.workspaceEnabled) {
      return 0;
    }
    const workspaces = this._workspaceCache;
    if (!workspaces) {
      return 0;
    }
    const activeWorkspace = this.activeWorkspace;
    const workspace = workspaces.find(w => w.uuid === activeWorkspace);
    return workspace.containerTabId;
  }

  onWindowResize(event = undefined) {
    if (
      !(!event || event.target === window) ||
      document.documentElement.hasAttribute("inDOMFullscreen")
    ) {
      return;
    }
    gZenUIManager.updateTabsToolbar(!!event);
    // Check if workspace icons overflow the parent container
    let parent = this.workspaceIcons;
    if (!parent || this._processingResize) {
      return;
    }
    if (!gZenPinnedTabManager.expandedSidebarMode) {
      for (const icon of parent.children) {
        if (icon.tagName === "toolbarbutton") {
          icon.style.width = ""; // Reset to default size when in expanded mode
        }
      }
      parent.removeAttribute("icons-overflow");
      return;
    }
    const maxButtonSize = AppConstants.platform == "macosx" ? 34 : 32; // IMPORTANT: This should match the CSS size of the icons
    const minButtonSize = maxButtonSize / 2; // Minimum size for icons when space is limited
    const separation = 3; // Space between icons

    // Calculate the total width needed for all icons
    const totalWidth = Array.from(parent.children).reduce((width, icon) => {
      if (icon.tagName === "toolbarbutton") {
        return width + minButtonSize + separation;
      }
      return width;
    }, 0);

    // Check if the total width exceeds the parent's width.
    const parentWidth =
      window.windowUtils.getBoundsWithoutFlushing(parent).width;
    if (totalWidth > parentWidth) {
      parent.setAttribute("icons-overflow", "true");
    } else {
      parent.removeAttribute("icons-overflow");
    }

    // Set the width of each icon to the maximum size they can fit on
    const widthPerButton = Math.max(
      (parentWidth - separation * (parent.children.length - 1)) /
        parent.children.length,
      minButtonSize
    );
    for (const icon of parent.children) {
      if (icon.tagName === "toolbarbutton") {
        icon.style.width = `${Math.min(widthPerButton, maxButtonSize)}px`;
      }
    }
  }

  fixTabInsertLocation(tab) {
    if (tab.hasAttribute("zen-essential")) {
      // Essential tabs should always be inserted at the end of the essentials section
      const essentialsSection = this.getEssentialsSection(tab);
      if (essentialsSection) {
        const target = tab.group?.hasAttribute("split-view-group")
          ? tab.group
          : tab;
        essentialsSection.appendChild(target);
      }
    } else if (tab.pinned) {
      // Pinned tabs should always be inserted at the end of the pinned tabs container
      const pinnedContainer = this.pinnedTabsContainer;
      if (pinnedContainer) {
        pinnedContainer.insertBefore(tab, pinnedContainer.lastChild);
      }
    }
  }

  updateOverflowingTabs() {
    if (!this._hasInitializedTabsStrip) {
      return;
    }
    const currentWorkspaceStrip = this.workspaceElement(this.activeWorkspace);
    if (!currentWorkspaceStrip) {
      return;
    }
    if (currentWorkspaceStrip.overflows) {
      gBrowser.tabContainer.setAttribute("overflow", "true");
    } else {
      gBrowser.tabContainer.removeAttribute("overflow");
    }
  }

  handleTabCloseWindow() {
    if (Services.prefs.getBoolPref("zen.tabs.close-window-with-empty")) {
      document.getElementById("cmd_closeWindow").doCommand();
    }
  }
}

window.gZenWorkspaces = new nsZenWorkspaces();
