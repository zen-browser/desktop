// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenMultiWindowFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

/**
 * Lays out the sidebar, toolbars and window controls for the current
 * combination of preferences.
 */
window.gZenVerticalTabsManager = {
  _hasSetSingleToolbar: false,
  _hasMovedSidebarButtons: false,
  _hidesTopNavBar: false,

  init() {
    this._multiWindowFeature = new nsZenMultiWindowFeature();
    this._initWaitPromise();

    this.initializePreferences(this._onPrefChange.bind(this));
    this._toolbarOriginalParent =
      document.getElementById("nav-bar").parentElement;

    window.addEventListener("ZenCompactMode:LayoutUpdate", () =>
      this._updateEvent()
    );
    this.initRightSideOrderContextMenu();
    this.initSetProfileContextMenu();

    window.addEventListener(
      "customizationstarting",
      this._preCustomize.bind(this)
    );
    window.addEventListener(
      "aftercustomization",
      this._postCustomize.bind(this)
    );

    this._updateEvent();

    if (!this.isWindowsStyledButtons) {
      document.documentElement.setAttribute(
        "zen-window-buttons-reversed",
        true
      );
    }
  },

  toggleExpand() {
    const newVal = !Services.prefs.getBoolPref("zen.view.sidebar-expanded");
    Services.prefs.setBoolPref("zen.view.sidebar-expanded", newVal);
  },

  get navigatorToolbox() {
    return gNavToolbox;
  },

  initRightSideOrderContextMenu() {
    const kConfigKey = "zen.tabs.vertical.right-side";
    const fragment = window.MozXULElement.parseXULToFragment(`
      <menuitem id="zen-toolbar-context-tabs-right"
                type="checkbox"
                ${Services.prefs.getBoolPref(kConfigKey) ? 'checked="true"' : ""}
                data-lazy-l10n-id="zen-toolbar-context-tabs-right"
                command="cmd_zenToggleTabsOnRight"
        />
    `);
    document.getElementById("toolbar-context-customize").before(fragment);
  },

  initSetProfileContextMenu() {
    const fragment = window.MozXULElement.parseXULToFragment(`
      <menu id="zen-toolbar-context-set-profile"
            data-lazy-l10n-id="zen-workspaces-panel-context-default-profile">
        <menupopup />
      </menu>
      <menuseparator id="zen-toolbar-context-set-profile-separator"/>
    `);
    const menu = fragment.firstElementChild;
    menu.addEventListener("popupshowing", event =>
      gZenWorkspaces.updateWorkspaceActionsMenuContainer(event)
    );
    menu.addEventListener("command", event =>
      gZenWorkspaces.contextChangeContainerTab(event)
    );

    const contextMenu = document.getElementById("toolbar-context-menu");
    contextMenu.addEventListener("popupshowing", event => {
      if (event.target === contextMenu) {
        menu.hidden = !gZenWorkspaces.shouldShowContainers;
      }
    });
    document
      .getElementById("toolbar-context-reloadSelectedTab")
      .before(fragment);
  },

  get _topButtonsSeparatorElement() {
    if (this.__topButtonsSeparatorElement) {
      return this.__topButtonsSeparatorElement;
    }
    this.__topButtonsSeparatorElement = document.getElementById(
      "zen-sidebar-top-buttons-separator"
    );
    return this.__topButtonsSeparatorElement;
  },

  /**
   * Whether aItem is a strip item that should animate in. Checked again a
   * frame after the item opens, because glance and split view only claim a
   * tab once it has been created.
   *
   * @param {Element} aItem
   * @returns {boolean}
   */
  _canAnimateItemOpen(aItem) {
    return !(
      gReduceMotion ||
      !gZenUIManager.motion ||
      !aItem ||
      !gZenUIManager._hasLoadedDOM ||
      !aItem.isConnected ||
      aItem.closing ||
      // We do want to do some animations during testing with profiling enabled
      // so we can capture and improve them.
      (gZenUIManager.testingEnabled && !gZenUIManager.profilingEnabled) ||
      !gZenStartup.isReady ||
      aItem.group?.hasAttribute("split-view-group") ||
      aItem.hasAttribute("zen-glance-tab") ||
      window.gZenViewSplitter?.waitingForSplitTab ||
      document.hidden
    );
  },

  animateItemOpen(aItem) {
    if (!this._canAnimateItemOpen(aItem)) {
      return;
    }

    const isLastItem = () => {
      const visibleItems = gBrowser.tabContainer.ariaFocusableItems;
      return visibleItems[visibleItems.length - 1] === aItem;
    };

    try {
      const itemSize = aItem.getBoundingClientRect().height;
      const marginBottom = isLastItem() ? null : [`-${itemSize}px`, "0px"];
      // Hold the collapsed start state now so the item doesn't take its space
      // for a frame.
      if (marginBottom) {
        aItem.style.marginBottom = marginBottom[0];
      }
      aItem.style.opacity = "0";
      window.requestIdleCallback(
        () => {
          if (!this._canAnimateItemOpen(aItem)) {
            aItem.style.removeProperty("margin-bottom");
            aItem.style.removeProperty("opacity");
            return;
          }
          this._startItemOpenAnimation(aItem, marginBottom);
        },
        { timeout: 150 }
      );
    } catch (e) {
      console.error(e);
    }
  },

  /**
   * @param {Element} aItem
   * @param {string[]} [marginBottom] Keyframes collapsing the item's space,
   *   for an item with something below it to make room for.
   */
  _startItemOpenAnimation(aItem, marginBottom) {
    try {
      gZenUIManager.motion
        .animate(
          aItem,
          {
            opacity: [0, 1],
            transform: ["scale(0.95)", "scale(1)"],
            ...(marginBottom && { marginBottom }),
          },
          {
            duration: 0.12,
            easing: "easeOut",
          }
        )
        .then(() => {})
        .catch(err => {
          console.error(err);
        })
        .finally(() => {
          aItem.style.removeProperty("margin-bottom");
          aItem.style.removeProperty("transform");
          aItem.style.removeProperty("opacity");
        });
    } catch (e) {
      console.error(e);
    }
  },

  animateItemClose(aItem) {
    if (
      aItem.hasAttribute("zen-essential") ||
      aItem.group?.hasAttribute("split-view-group") ||
      !gZenUIManager.motion ||
      gReduceMotion ||
      document.hidden
    ) {
      return Promise.resolve();
    }
    const height = window.windowUtils.getBoundsWithoutFlushing(aItem).height;
    const visibleItems = gBrowser.tabContainer.ariaFocusableItems;
    const isLastItem = visibleItems[visibleItems.length - 1] === aItem;
    const animation = gZenUIManager.motion.animate(
      aItem,
      {
        opacity: [1, 0],
        transform: ["scale(1)", "scale(0.95)"],
        ...(isLastItem
          ? {}
          : {
              marginBottom: [`0px`, `-${height}px`],
            }),
      },
      {
        duration: 0.2,
        ease: [0.32, 0.72, 0, 1],
      }
    );
    const animationNeverSettled = new Promise(resolve =>
      setTimeout(() => {
        resolve();
        animation.stop();
      }, 500)
    );
    return Promise.race([animation, animationNeverSettled]);
  },

  get actualWindowButtons() {
    // we have multiple ".titlebar-buttonbox-container" in the DOM, because of the titlebar
    if (!this.__actualWindowButtons) {
      this.__actualWindowButtons = !this.isWindowsStyledButtons
        ? document.querySelector(".titlebar-buttonbox-container") // TODO: test if it works 100% of the time
        : document.querySelector("#nav-bar .titlebar-buttonbox-container");
      this.__actualWindowButtons.setAttribute("overflows", "false");
    }
    return this.__actualWindowButtons;
  },

  async _preCustomize() {
    await this._multiWindowFeature.foreachWindowAsActive(async browser => {
      browser.gZenVerticalTabsManager._updateEvent({
        forCustomizableMode: true,
        dontRebuildAreas: true,
      });
    });
    this.rebuildAreas();
    this.navigatorToolbox.setAttribute("zen-sidebar-expanded", "true");
    document.documentElement.setAttribute("zen-sidebar-expanded", "true"); // force expanded sidebar
  },

  _postCustomize() {
    // No need to use `await` here, because the customization is already done
    this._multiWindowFeature.foreachWindowAsActive(async browser => {
      browser.gZenVerticalTabsManager._updateEvent({ dontRebuildAreas: true });
    });
  },

  initializePreferences(updateEvent) {
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "_prefsVerticalTabs",
      "zen.tabs.vertical",
      true,
      updateEvent
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "_prefsRightSide",
      "zen.tabs.vertical.right-side",
      false,
      updateEvent
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "_prefsUseSingleToolbar",
      "zen.view.use-single-toolbar",
      false,
      updateEvent
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "_prefsToolbarStyle",
      "zen.view.toolbar-style",
      "integrated",
      updateEvent
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "_prefsSidebarExpanded",
      "zen.view.sidebar-expanded",
      false,
      updateEvent
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "_prefsSidebarExpandedMaxWidth",
      "zen.view.sidebar-expanded.max-width",
      300,
      updateEvent
    );
  },

  _initWaitPromise() {
    this._waitPromise = new Promise(resolve => {
      this._resolveWaitPromise = resolve;
    });
  },

  async _onPrefChange() {
    this._resolveWaitPromise();

    // only run if we are in the active window
    await this._multiWindowFeature.foreachWindowAsActive(async browser => {
      if (
        browser.gZenVerticalTabsManager._multiWindowFeature.windowIsActive(
          browser
        )
      ) {
        return;
      }
      await browser.gZenVerticalTabsManager._waitPromise;
      browser.gZenVerticalTabsManager._updateEvent({ dontRebuildAreas: true });
      browser.gZenVerticalTabsManager._initWaitPromise();
    });

    if (nsZenMultiWindowFeature.isActiveWindow) {
      this._updateEvent();
      this._initWaitPromise();
    }
  },

  recalculateURLBarHeight() {
    if (gZenWorkspaces._processingResize) {
      return;
    }
    if (this._urlbarHeightRecalcScheduled) {
      return;
    }
    this._urlbarHeightRecalcScheduled = true;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        delete this._urlbarHeightRecalcScheduled;
        let height;
        if (!this._hasSetSingleToolbar) {
          height =
            AppConstants.platform == "macosx" || this.isLittleWindow ? 34 : 32;
        } else if (!gURLBar.hasAttribute("breakout-extend")) {
          height = 38;
        }
        if (typeof height !== "undefined") {
          gURLBar.style.setProperty("--urlbar-height", `${height}px`);
        }
        gURLBar.style.setProperty(
          "--urlbar-width",
          `${window.windowUtils.getBoundsWithoutFlushing(document.getElementById("urlbar-container")).width}px`
        );
      });
    });
  },

  getSidebarMinWidth() {
    if (AppConstants.platform === "macosx") {
      return 169;
    }

    let useCaptionButtons = this._resolveLayoutState().hidesTopNavBar;
    if (this._prefsRightSide) {
      useCaptionButtons &&= this.isWindowsStyledButtons;
    } else {
      useCaptionButtons &&= !this.isWindowsStyledButtons;
    }
    if (useCaptionButtons) {
      let captionButtons = this.actualWindowButtons;
      let captionButtonsWidth =
        window.windowUtils.getBoundsWithoutFlushing(captionButtons).width;
      return 117 + captionButtonsWidth;
    }

    return 152;
  },

  /**
   * Resolves the independent sidebar, compact-mode, and toolbar-style
   * preferences into the effective window layout state.
   *
   * @param {boolean} [forCustomizableMode=false]
   * @returns {object}
   */
  _resolveLayoutState(forCustomizableMode = false) {
    const isLittleWindow = this.isLittleWindow;
    const isCompactMode =
      gZenCompactModeManager.preference &&
      !forCustomizableMode &&
      !isLittleWindow;
    const isVerticalTabs = this._prefsVerticalTabs || forCustomizableMode;
    const isSidebarExpanded =
      (this._prefsSidebarExpanded || !isVerticalTabs) && !isLittleWindow;
    const isRightSide =
      this._prefsRightSide && isVerticalTabs && !isLittleWindow;

    const canUseCustomToolbar =
      !forCustomizableMode && !this.hidesTabsToolbar && !isLittleWindow;
    const isSingleToolbar =
      canUseCustomToolbar &&
      ((this._prefsUseSingleToolbar && isVerticalTabs && isSidebarExpanded) ||
        !isVerticalTabs);
    const isMinimalToolbar =
      canUseCustomToolbar &&
      !isSingleToolbar &&
      this._prefsToolbarStyle === "minimal";
    let toolbarMode = "integrated";
    if (isSingleToolbar) {
      toolbarMode = "sidebar";
    } else if (isMinimalToolbar) {
      toolbarMode = "minimal";
    }

    return {
      isLittleWindow,
      isCompactMode,
      isVerticalTabs,
      isSidebarExpanded,
      isRightSide,
      toolbarMode,
      isSingleToolbar,
      isMinimalToolbar,
      hidesTopNavBar: isSingleToolbar || isMinimalToolbar,
      usesSidebarButtons:
        isSingleToolbar || (isMinimalToolbar && isSidebarExpanded),
    };
  },

  /** @returns {"sidebar" | "integrated" | "minimal"} */
  get toolbarMode() {
    return this._resolveLayoutState().toolbarMode;
  },

  _syncToolbarModeAttributes(toolbarMode) {
    const root = document.documentElement;
    if (toolbarMode === "sidebar") {
      root.setAttribute("zen-single-toolbar", true);
    } else {
      root.removeAttribute("zen-single-toolbar");
    }
    if (toolbarMode === "minimal") {
      root.setAttribute("zen-minimal-toolbar", true);
    } else {
      root.removeAttribute("zen-minimal-toolbar");
    }
    window.gZenBrowserToolbar?.refresh();
  },

  _moveButtonsToSidebar({
    navBar,
    buttonsTarget,
    topButtons,
    titlebar,
    appContentNavbarContainer,
    windowButtons,
    doNotChangeWindowButtons,
    isCompactMode,
    isSingleToolbar,
  }) {
    this._navbarParent = navBar.parentElement;
    const elements = Array.from(
      document.querySelectorAll(
        '#nav-bar-customization-target > :is([cui-areatype="toolbar"], .chromeclass-toolbar-additional):not(#urlbar-container):not(toolbarspring)'
      )
    );
    const normalButtons = [];
    const extensionButtons = [];
    for (const element of elements) {
      if (
        element.hasAttribute("data-extensionid") &&
        Services.prefs.getBoolPref("zen.view.overflow-webext-toolbar", true)
      ) {
        extensionButtons.push(element);
      } else {
        normalButtons.push(element);
      }
    }
    if (!this._hasMovedSidebarButtons) {
      buttonsTarget.append(this._topButtonsSeparatorElement);
    }
    this._hasMovedSidebarButtons = true;
    this._hasSetSingleToolbar = isSingleToolbar;
    for (const button of normalButtons.reverse()) {
      this.appendCustomizableItem(this._topButtonsSeparatorElement, button);
    }
    for (const extension of extensionButtons) {
      this.appendCustomizableItem(this._topButtonsSeparatorElement, extension);
    }
    buttonsTarget.prepend(document.getElementById("unified-extensions-button"));
    const panelUIButton = document.getElementById("PanelUI-button");
    buttonsTarget.prepend(panelUIButton);
    panelUIButton.setAttribute("overflows", "false");
    buttonsTarget.parentElement.append(
      document.getElementById("nav-bar-overflow-button")
    );
    if (this.isWindowsStyledButtons && !doNotChangeWindowButtons) {
      appContentNavbarContainer.append(windowButtons);
    }
    if (isCompactMode) {
      titlebar.moveBefore(navBar, titlebar.firstChild);
      titlebar.moveBefore(topButtons, titlebar.firstChild);
    } else {
      titlebar.parentNode.moveBefore(topButtons, titlebar);
      titlebar.parentNode.moveBefore(navBar, titlebar);
    }
  },

  _restoreButtonsToNavBar({ navBar, dontRebuildAreas }) {
    this._hasMovedSidebarButtons = false;
    this._hasSetSingleToolbar = false;
    this._navbarParent.prepend(navBar);
    const elements = document.querySelectorAll(
      '#zen-sidebar-top-buttons-customization-target > :is([cui-areatype="toolbar"], .chromeclass-toolbar-additional)'
    );
    for (const button of elements) {
      document.getElementById("nav-bar-customization-target").append(button);
    }
    this._topButtonsSeparatorElement.remove();
    const panelUIButton = document.getElementById("PanelUI-button");
    navBar.appendChild(panelUIButton);
    panelUIButton.removeAttribute("overflows");
    navBar.appendChild(document.getElementById("nav-bar-overflow-button"));
    this._toolbarOriginalParent.prepend(navBar);
    if (!dontRebuildAreas) {
      this.rebuildAreas();
    }
  },

  // eslint-disable-next-line complexity
  _updateEvent({ forCustomizableMode = false, dontRebuildAreas = false } = {}) {
    if (this._isUpdating) {
      return;
    }
    this._isUpdating = true;
    try {
      this._updateMaxWidth();

      if (window.docShell) {
        window.docShell.treeOwner
          .QueryInterface(Ci.nsIInterfaceRequestor)
          .getInterface(Ci.nsIAppWindow)
          .rollupAllPopups();
      }

      const topButtons = document.getElementById("zen-sidebar-top-buttons");
      const titlebar = document.getElementById("titlebar");
      const {
        isCompactMode,
        isVerticalTabs,
        isSidebarExpanded,
        isRightSide,
        toolbarMode,
        isSingleToolbar,
        isMinimalToolbar,
        hidesTopNavBar,
        usesSidebarButtons,
      } = this._resolveLayoutState(forCustomizableMode);

      gBrowser.tabContainer.setAttribute(
        "orient",
        isVerticalTabs ? "vertical" : "horizontal"
      );
      gBrowser.tabContainer.arrowScrollbox.setAttribute(
        "orient",
        isVerticalTabs ? "vertical" : "horizontal"
      );
      // on purpose, we set the orient to horizontal, because the arrowScrollbox is vertical
      gBrowser.tabContainer.arrowScrollbox.scrollbox.setAttribute(
        "orient",
        isVerticalTabs ? "vertical" : "horizontal"
      );

      const buttonsTarget = document.getElementById(
        "zen-sidebar-top-buttons-customization-target"
      );
      if (isRightSide) {
        this.navigatorToolbox.setAttribute("zen-right-side", "true");
        document.documentElement.setAttribute("zen-right-side", "true");
      } else {
        this.navigatorToolbox.removeAttribute("zen-right-side");
        document.documentElement.removeAttribute("zen-right-side");
      }

      const wasSidebarExpanded = document.documentElement.hasAttribute(
        "zen-sidebar-expanded"
      );
      if (isSidebarExpanded !== wasSidebarExpanded) {
        delete this._hadSidebarCollapse;
        if (isSidebarExpanded) {
          this._hadSidebarCollapse = true;
          this.navigatorToolbox.setAttribute("zen-sidebar-expanded", "true");
          document.documentElement.setAttribute("zen-sidebar-expanded", "true");
          gBrowser.tabContainer.setAttribute("expanded", "true");
        } else {
          this.navigatorToolbox.removeAttribute("zen-sidebar-expanded");
          document.documentElement.removeAttribute("zen-sidebar-expanded");
          gBrowser.tabContainer.removeAttribute("expanded");
        }
      }

      this._hidesTopNavBar = hidesTopNavBar;
      const appContentNavbarContainer = document.getElementById(
        "zen-appcontent-navbar-container"
      );
      const appContentNavbarWrapper = document.getElementById(
        "zen-appcontent-navbar-wrapper"
      );
      appContentNavbarWrapper.style.transition = "none";
      let shouldHide = false;
      if (
        hidesTopNavBar &&
        ((!isRightSide && this.isWindowsStyledButtons) ||
          (isRightSide && !this.isWindowsStyledButtons) ||
          (isCompactMode && this.isWindowsStyledButtons))
      ) {
        appContentNavbarWrapper.setAttribute("should-hide", true);
        shouldHide = true;
      } else {
        appContentNavbarWrapper.removeAttribute("should-hide");
      }

      // Check if the sidebar is in hover mode
      if (
        !this.navigatorToolbox.hasAttribute("zen-right-side") &&
        !isCompactMode
      ) {
        this.navigatorToolbox.prepend(topButtons);
      }

      const windowButtons = this.actualWindowButtons;
      const doNotChangeWindowButtons =
        !isCompactMode && isRightSide && this.isWindowsStyledButtons;
      const navBar = document.getElementById("nav-bar");

      if (usesSidebarButtons) {
        this._moveButtonsToSidebar({
          navBar,
          buttonsTarget,
          topButtons,
          titlebar,
          appContentNavbarContainer,
          windowButtons,
          doNotChangeWindowButtons,
          isCompactMode,
          isSingleToolbar,
        });
      } else if (this._hasMovedSidebarButtons) {
        this._restoreButtonsToNavBar({ navBar, dontRebuildAreas });
      }
      this._syncToolbarModeAttributes(toolbarMode);

      if (isCompactMode) {
        titlebar.prepend(topButtons);
      } else if (isSidebarExpanded) {
        titlebar.before(topButtons);
      } else {
        titlebar.prepend(topButtons);
      }

      // Case: single or minimal toolbar, not compact mode, not right side and macos styled buttons
      if (
        !doNotChangeWindowButtons &&
        hidesTopNavBar &&
        !isCompactMode &&
        !isRightSide &&
        !this.isWindowsStyledButtons
      ) {
        topButtons.prepend(windowButtons);
      }

      const canHideTabBarPref = Services.prefs.getBoolPref(
        "zen.view.compact.hide-tabbar"
      );
      const captionsShouldStayOnSidebar =
        !canHideTabBarPref &&
        ((!this.isWindowsStyledButtons && !isRightSide) ||
          (this.isWindowsStyledButtons && isRightSide));
      if (
        (!hidesTopNavBar && isCompactMode && !captionsShouldStayOnSidebar) ||
        (!isSidebarExpanded && !isMinimalToolbar)
      ) {
        navBar.prepend(topButtons);
      }

      // Case: single or minimal toolbar, compact mode, right side and windows styled buttons
      if (
        hidesTopNavBar &&
        isCompactMode &&
        isRightSide &&
        this.isWindowsStyledButtons
      ) {
        topButtons.prepend(windowButtons);
      }

      if (doNotChangeWindowButtons) {
        if (isRightSide && !isSidebarExpanded && !isMinimalToolbar) {
          navBar.appendChild(windowButtons);
        } else {
          topButtons.appendChild(windowButtons);
        }
      } else if (!hidesTopNavBar && !isCompactMode) {
        if (this.isWindowsStyledButtons) {
          if (isRightSide) {
            appContentNavbarContainer.append(windowButtons);
          } else {
            navBar.append(windowButtons);
          }
        } else {
          // not windows styled buttons
          // eslint-disable-next-line no-lonely-if
          if (isRightSide || !isSidebarExpanded) {
            navBar.prepend(windowButtons);
          } else {
            topButtons.prepend(windowButtons);
          }
        }
      } else if (!hidesTopNavBar && isCompactMode) {
        if (captionsShouldStayOnSidebar) {
          topButtons.prepend(windowButtons);
        } else {
          navBar.appendChild(windowButtons);
        }
      } else if (hidesTopNavBar && isCompactMode) {
        if (!isRightSide && !this.isWindowsStyledButtons) {
          topButtons.prepend(windowButtons);
        }
      }

      if (shouldHide) {
        appContentNavbarContainer.append(windowButtons);
      }

      if (
        this._hasMovedSidebarButtons &&
        Services.prefs.getBoolPref("zen.view.overflow-webext-toolbar", true)
      ) {
        topButtons.setAttribute(
          "addon-webext-overflowtarget",
          "zen-overflow-extensions-list"
        );
      } else {
        topButtons.setAttribute(
          "addon-webext-overflowtarget",
          "overflowed-extensions-list"
        );
      }

      gZenCompactModeManager.updateCompactModeContext(hidesTopNavBar);
      window.dispatchEvent(new Event("resize"));
      gZenUIManager.updateTabsToolbar();
      this.rebuildURLBarMenus();
      appContentNavbarWrapper.style.transition = "";
    } catch (e) {
      console.error(e);
    }
    this._isUpdating = false;
  },

  rebuildURLBarMenus() {
    gURLBar.updatePlaceholder();
  },

  rebuildAreas() {
    CustomizableUI.zenInternalCU._rebuildRegisteredAreas(
      /* zenDontRebuildCollapsed */ true
    );
  },

  _updateMaxWidth() {
    const maxWidth = Services.prefs.getIntPref(
      "zen.view.sidebar-expanded.max-width"
    );
    const toolbox = gNavToolbox;
    toolbox.style.setProperty(
      "--zen-toolbox-min-width",
      `${this.getSidebarMinWidth()}px`
    );
    if (!this._prefsCompactMode) {
      toolbox.style.maxWidth = `${maxWidth}px`;
    } else {
      toolbox.style.removeProperty("maxWidth");
    }
  },

  get expandButton() {
    if (this._expandButton) {
      return this._expandButton;
    }
    this._expandButton = document.getElementById("zen-expand-sidebar-button");
    return this._expandButton;
  },

  toggleTabsOnRight() {
    const newVal = !Services.prefs.getBoolPref("zen.tabs.vertical.right-side");
    Services.prefs.setBoolPref("zen.tabs.vertical.right-side", newVal);
  },

  appendCustomizableItem(target, child, placements = []) {
    if (
      this._hasMovedSidebarButtons &&
      (target.id === "zen-sidebar-top-buttons-customization-target" ||
        target === this._topButtonsSeparatorElement)
    ) {
      if (placements.includes(child.id)) {
        this._topButtonsSeparatorElement.before(child);
        return;
      } else if (
        this._hasSetSingleToolbar &&
        child.hasAttribute("data-extensionid") &&
        Services.prefs.getBoolPref("zen.view.overflow-webext-toolbar", true)
      ) {
        if (gURLBar._isOverflowingItems) {
          const overflowElements = document.getElementById(
            "zen-overflow-extensions-list"
          );
          overflowElements.appendChild(child);
        } else {
          const element = document.getElementById("page-action-buttons");
          child.setAttribute("context", "toolbar-context-menu");
          element.before(child);
        }
        return;
      }
    }
    if (target === this._topButtonsSeparatorElement) {
      this._topButtonsSeparatorElement.after(child);
    } else {
      target.appendChild(child);
    }
  },
};

ChromeUtils.defineLazyGetter(gZenVerticalTabsManager, "isLittleWindow", () =>
  document.documentElement.hasAttribute("zen-little-window")
);

ChromeUtils.defineLazyGetter(
  gZenVerticalTabsManager,
  "hidesTabsToolbar",
  () =>
    document.documentElement.hasAttribute("popup-window") ||
    gZenVerticalTabsManager.isLittleWindow
);

ChromeUtils.defineLazyGetter(
  gZenVerticalTabsManager,
  "isWindowsStyledButtons",
  () =>
    !(
      window.AppConstants.platform === "macosx" ||
      window.matchMedia("(-moz-gtk-csd-reversed-placement)").matches ||
      Services.prefs.getBoolPref(
        "zen.view.experimental-force-window-controls-left"
      )
    )
);

XPCOMUtils.defineLazyPreferenceGetter(
  gZenVerticalTabsManager,
  "_canReplaceNewTab",
  "zen.urlbar.replace-newtab",
  true
);
