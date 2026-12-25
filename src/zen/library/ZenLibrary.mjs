/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import {
  html,
  nothing,
  repeat,
} from "chrome://global/content/vendor/lit.all.mjs";
import { MozLitElement } from "chrome://global/content/lit-utils.mjs";

const { ZenLibraryWidget } = ChromeUtils.importESModule(
  "moz-src:///zen/library/ZenLibraryWidget.sys.mjs"
);

let lazy = {};

ChromeUtils.defineESModuleGetters(
  lazy,
  {
    ZenLibraryHistorySection:
      "moz-src:///zen/library/sections/ZenLibraryHistorySection.mjs",
    ZenLibraryDownloadsSection:
      "moz-src:///zen/library/sections/ZenLibraryDownloadsSection.mjs",
    ZenLibraryBoostsSection:
      "moz-src:///zen/library/sections/ZenLibraryBoostsSection.mjs",
    ZenLibraryMediaSection:
      "moz-src:///zen/library/sections/ZenLibraryMediaSection.mjs",
    ZenLibrarySpacesSection:
      "moz-src:///zen/library/sections/ZenLibrarySpacesSection.mjs",
    ZenLibrarySpaceRoutingSection:
      "moz-src:///zen/library/sections/ZenLibrarySpaceRoutingSection.mjs",
  },
  { global: "current" }
);

const LAST_TAB_PREF = "zen.library.last-tab";
const HIDDEN_TABS_PREF = "zen.library.hidden-tabs";
const CLEANUP_DELAY_MS = 30000;
const IDLE_CLEANUP_TIMEOUT_MS = 2000;

ChromeUtils.defineLazyGetter(lazy, "appContentWrapper", function () {
  return document.getElementById("zen-appcontent-wrapper");
});

ChromeUtils.defineLazyGetter(lazy, "navBar", function () {
  return document.getElementById("nav-bar");
});

ChromeUtils.defineLazyGetter(lazy, "toastContainer", function () {
  return document.getElementById("zen-toast-container");
});

export class ZenLibrary extends MozLitElement {
  static instance = null;
  static getInstance() {
    this.instance ??= document.querySelector("zen-library");
    return this.instance;
  }

  #contentMounted = false;
  #mounted = new Set();

  #springControls = null;

  #toolboxWidth = 0;
  #navBarOverhang = 0;

  #originalButtonsNextSibling = null;

  #shouldUnfreezeSwipe = false;
  #canSwipe = false;
  #beforeSwipeState = 0;

  #progress = 0;
  #isOpen = false;
  // Where the last request to open or close is heading, which #isOpen only
  // catches up with once that request has waited for styles and a flush.
  #target = 0;
  // Bumped by every request, so one that has been overtaken by a newer one,
  // or a spring that has been replaced, no longer touches the library.
  #animation = 0;
  #initialized = false;

  #wrapperSwipeAttached = false;
  #tabMenu = null;
  #tabMenuItems = [];

  #resizeObserver = new ResizeObserver(() => {
    this.openProgress = this.#progress;
  });

  static queries = {
    _content: "#zen-library-content",
    _header: "#zen-library-header",
    _footer: "#zen-library-footer",
  };

  static properties = {
    _activeTab: { type: String },
    customizing: { type: Boolean, state: true },
  };

  constructor() {
    super();
    this.zenLibrarySections = {
      ...(!window.gZenWorkspaces.privateWindowOrDisabled
        ? { "space-routing": lazy.ZenLibrarySpaceRoutingSection }
        : {}),
      media: lazy.ZenLibraryMediaSection,
      downloads: lazy.ZenLibraryDownloadsSection,
      boosts: lazy.ZenLibraryBoostsSection,
      ...(!window.gZenWorkspaces.privateWindowOrDisabled
        ? {
            spaces: lazy.ZenLibrarySpacesSection,
          }
        : {}),
      history: lazy.ZenLibraryHistorySection,
    };
    this.customizing = false;
    const lastTab = Services.prefs.getStringPref(LAST_TAB_PREF, "history");
    this.activeTab = lastTab in this.zenLibrarySections ? lastTab : "history";
    this.#mounted.add(this.activeTab);
  }

  #tabsObserver = {
    observe: () => this.requestUpdate(),
  };

  /** @returns {Set<string>} The sections taken out of the rail */
  get #hiddenTabs() {
    return new Set(
      Services.prefs
        .getStringPref(HIDDEN_TABS_PREF, "")
        .split(",")
        .map(id => id.trim())
        .filter(Boolean)
    );
  }

  /** @returns {object[]} The sections the rail shows as it stands */
  get #railSections() {
    const hidden = this.#hiddenTabs;
    return Object.values(this.zenLibrarySections).filter(
      Section => this.customizing || !hidden.has(Section.id)
    );
  }

  #toggleCustomizing() {
    this.customizing = !this.customizing;
    this.toggleAttribute("customizing", this.customizing);
    if (this.#customizeButton) {
      this.#customizeButton.toggleAttribute("checked", this.customizing);
    }
  }

  /**
   * Takes a section out of the rail, or puts it back.
   *
   * @param {string} id - The section a tab stands for
   */
  #toggleTabHidden(id) {
    const hidden = this.#hiddenTabs;
    if (hidden.has(id)) {
      hidden.delete(id);
    } else {
      // The rail is of no use with nothing left in it.
      const sections = Object.values(this.zenLibrarySections);
      if (sections.length - hidden.size < 2) {
        return;
      }
      hidden.add(id);
    }
    Services.prefs.setStringPref(HIDDEN_TABS_PREF, [...hidden].join(","));
    if (hidden.has(this.activeTab)) {
      const next = Object.values(this.zenLibrarySections).find(
        Section => !hidden.has(Section.id)
      );
      if (next) {
        this.activeTab = next.id;
      }
    }
    this.requestUpdate();
  }

  static get isLibraryOpen() {
    const lib = this.getInstance();
    return lib ? lib.#isOpen : undefined;
  }

  static get isLibrarySlightlyOpen() {
    const lib = this.getInstance();
    return lib?.openProgress > 0.001;
  }

  static get libraryProgress() {
    return this.getInstance()?.openProgress;
  }

  static get libraryOnRight() {
    const lib = this.getInstance();
    return lib ? lib.#libraryOnRight : undefined;
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("unload", this, { once: true });
    Services.prefs.addObserver(HIDDEN_TABS_PREF, this.#tabsObserver);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    Services.prefs.removeObserver(HIDDEN_TABS_PREF, this.#tabsObserver);
  }

  set isHidden(value) {
    this.requestUpdate();
    this.hidden = value;
  }

  set activeTab(value) {
    if (this._activeTab === value) {
      return;
    }

    this._activeTab = value;
    this.#mounted.add(value);
    Services.prefs.setStringPref(LAST_TAB_PREF, value);
  }

  get activeTab() {
    return this._activeTab;
  }

  get activeSection() {
    return this.zenLibrarySections[this.activeTab];
  }

  get openProgress() {
    return this.#progress;
  }

  set openProgress(value) {
    let p = value;

    const stealWindowButtonsPastPoint = 0.6;
    this.#progress = p;
    const isPastWindowButtonSwitchPoint = p > stealWindowButtonsPastPoint;

    if (this.#stylesLoaded && p !== 0) {
      let libraryWidth =
        window.windowUtils.getBoundsWithoutFlushing(this).width;
      const compactModeOffsetDirection = this.#libraryOnRight
        ? -this.#toolboxWidth + ZenThemeModifier.elementSeparation
        : this.#toolboxWidth - ZenThemeModifier.elementSeparation;
      const compactModeOffset = this.#isCompactMode
        ? compactModeOffsetDirection
        : 0;

      const leftAligned = this.#libraryOnRight ? -1 : 1;
      let webOffset =
        leftAligned * (libraryWidth - this.#toolboxWidth) + compactModeOffset;

      this.style.setProperty(
        "transform",
        `translateX(calc(${leftAligned} * -100% * (1 - ${value})))`
      );
      lazy.appContentWrapper.style.setProperty(
        "transform",
        `translateX(${value * webOffset}px)`
      );
      lazy.navBar.style.setProperty(
        "transform",
        `translateX(${value * leftAligned * this.#navBarOverhang}px)`
      );
      lazy.toastContainer.style.setProperty(
        "transform",
        `translateY(var(--zen-element-separation)) translateX(${-(value * webOffset)}px)`
      );

      const toolboxProgress = Math.min(1, value * 3);
      if (this.#isCompactMode) {
        if (this.#libraryOnRight) {
          gNavToolbox.style.setProperty(
            "transform",
            `translateX(calc(100% * ${toolboxProgress}))`
          );
        } else {
          gNavToolbox.style.setProperty(
            "transform",
            `translateX(calc(-100% * ${toolboxProgress}))`
          );
        }
        gNavToolbox?.style.removeProperty("opacity");
      } else {
        const toolboxScale = 1 - toolboxProgress * 0.04;
        const toolboxOpacity = 1 - toolboxProgress;
        gNavToolbox?.style.setProperty("transform", `scale(${toolboxScale})`);
        gNavToolbox?.style.setProperty("opacity", `${toolboxOpacity}`);
      }
    }

    if (isPastWindowButtonSwitchPoint && this.#coversWindowButtons) {
      this.#adoptWindowButtons();
    } else if (!isPastWindowButtonSwitchPoint) {
      this.#restoreWindowButtons();
    }
  }

  get #hasAdoptedButtons() {
    return this.#originalButtonsNextSibling !== null;
  }

  get #libraryOnRight() {
    return gZenVerticalTabsManager._prefsRightSide;
  }

  get #isCompactMode() {
    return (
      window.gZenCompactModeManager.preference &&
      (Services.prefs.getBoolPref("zen.view.compact.hide-tabbar") ||
        Services.prefs.getBoolPref("zen.view.use-single-toolbar"))
    );
  }

  /**
   * Whether the window buttons sit in the sidebar column the library covers.
   */
  get #coversWindowButtons() {
    if (!gZenVerticalTabsManager.isWindowsStyledButtons) {
      return !this.#libraryOnRight;
    }
    return this.#libraryOnRight && !this.#isCompactMode;
  }

  /**
   * Right clicking a tab offers what that section has for the whole of what it
   * lists, as its static `tabMenu` says, and the way back to the library window
   * Firefox came with.
   *
   * @param {MouseEvent} event - The right click on a tab
   * @param {object} Section - The section the tab stands for
   */
  #openTabMenu(event, Section) {
    const offered = Section.tabMenu ?? [];
    if (!offered.length) {
      return;
    }
    event.preventDefault();
    const items = [...offered];
    if (Section.legacyLibraryView) {
      items.push({
        l10nId: "library-open-legacy",
        separatorBefore: true,
        command: () =>
          window.PlacesCommandHook.showPlacesOrganizer(
            Section.legacyLibraryView
          ),
      });
    }
    if (!this.#tabMenu) {
      this.#tabMenu = window.MozXULElement.parseXULToFragment(
        `<menupopup class="zen-library-tab-menu"/>`
      ).firstElementChild;
      this.#tabMenu.addEventListener("command", menuEvent => {
        this.#tabMenuItems[menuEvent.target.dataset.index]?.command();
      });
      document.getElementById("mainPopupSet").appendChild(this.#tabMenu);
    }
    this.#tabMenuItems = [];
    this.#tabMenu.replaceChildren(...this.#buildTabMenuItems(items));
    this.#tabMenu.openPopupAtScreen(event.screenX, event.screenY, true);
  }

  /**
   * Turns what a section offers into menu nodes, an item carrying `items`
   * becoming a submenu. Each command keeps its own index in `#tabMenuItems`,
   * which is what the popup's single command listener looks it up by.
   *
   * @param {object[]} items - What the menu, or one of its submenus, offers
   * @returns {Element[]} The nodes for it
   */
  #buildTabMenuItems(items) {
    const nodes = [];
    for (const item of items) {
      if (item.separatorBefore && nodes.length) {
        nodes.push(document.createXULElement("menuseparator"));
      }
      if (item.items) {
        const menu = document.createXULElement("menu");
        menu.setAttribute("data-l10n-id", item.l10nId);
        const popup = document.createXULElement("menupopup");
        popup.append(...this.#buildTabMenuItems(item.items));
        menu.appendChild(popup);
        nodes.push(menu);
        continue;
      }
      const menuitem = document.createXULElement("menuitem");
      menuitem.dataset.index = this.#tabMenuItems.push(item) - 1;
      menuitem.setAttribute("data-l10n-id", item.l10nId);
      nodes.push(menuitem);
    }
    return nodes;
  }

  #clearStyleProperties() {
    lazy.appContentWrapper.style.removeProperty("transform");
    lazy.navBar.style.removeProperty("transform");
    lazy.toastContainer.style.removeProperty("transform");
    gNavToolbox.style.removeProperty("transform");
    gNavToolbox.style.removeProperty("opacity");
  }

  /**
   * Clones the window button element to avoid layout issues
   * and moves the original to the library sidebar.
   */
  #adoptWindowButtons() {
    if (this.#hasAdoptedButtons) {
      return;
    }

    const realButtons = gZenVerticalTabsManager.actualWindowButtons;
    if (!this.#originalButtonsNextSibling) {
      this.#originalButtonsNextSibling = {
        isNext: realButtons.nextSibling,
        sibling: realButtons.nextSibling || realButtons.previousSibling,
        clone: realButtons.cloneNode(true),
      };

      this.#originalButtonsNextSibling.clone.classList.add(
        "zen-library-window-buttons-clone"
      );
      if (this.#originalButtonsNextSibling.isNext) {
        this.#originalButtonsNextSibling.sibling.before(
          this.#originalButtonsNextSibling.clone
        );
      } else {
        this.#originalButtonsNextSibling.sibling.after(
          this.#originalButtonsNextSibling.clone
        );
      }

      this._header.appendChild(realButtons);
    }
  }

  #restoreWindowButtons() {
    if (!this.#hasAdoptedButtons) {
      return;
    }

    const realButtons = gZenVerticalTabsManager.actualWindowButtons;
    if (this.#originalButtonsNextSibling) {
      this.#originalButtonsNextSibling.clone.remove();
      if (this.#originalButtonsNextSibling.isNext) {
        this.#originalButtonsNextSibling.sibling.before(realButtons);
      } else {
        this.#originalButtonsNextSibling.sibling.after(realButtons);
      }
      this.#originalButtonsNextSibling = null;
    }
  }

  #stylesLoaded = null;

  /**
   * @returns {Promise} A promise that is resolved once the styles have been loaded
   */
  #whenStylesLoaded() {
    this.#stylesLoaded ??= this.updateComplete.then(() => {
      const link = this.querySelector("link[rel='stylesheet']");
      if (!link || link.sheet) {
        return undefined;
      }
      return new Promise(resolve => {
        link.addEventListener("load", resolve, { once: true });
        link.addEventListener("error", resolve, { once: true });
      });
    });
    return this.#stylesLoaded;
  }

  #cleanupTimer = null;
  #idleCleanup = null;

  #scheduleIdleCleanup() {
    this.#cancelIdleCleanup();
    this.#cleanupTimer = window.setTimeout(() => {
      this.#cleanupTimer = null;
      this.#idleCleanup = window.requestIdleCallback(
        () => {
          this.#idleCleanup = null;
          this.#stylesLoaded = null;

          this.#contentMounted = false;
          this.#mounted = new Set([this.activeTab]);
          this.requestUpdate();
        },
        { timeout: IDLE_CLEANUP_TIMEOUT_MS }
      );
    }, CLEANUP_DELAY_MS);
  }

  #cancelIdleCleanup() {
    if (this.#cleanupTimer) {
      window.clearTimeout(this.#cleanupTimer);
      this.#cleanupTimer = null;
    }
    if (this.#idleCleanup) {
      window.cancelIdleCallback(this.#idleCleanup);
      this.#idleCleanup = null;
    }
  }

  static get isAvailable() {
    return (
      Services.prefs.getBoolPref("zen.library.enabled") &&
      !gZenVerticalTabsManager.hidesTabsToolbar
    );
  }

  /**
   * Opens or closes the library. With a tab id, opens the library on that
   * tab, switches to it if already open on another, or closes if it is
   * already the open one. Without one, plainly toggles open and closed.
   *
   * @param {string?} [tab] - A section id to open on
   */
  static toggle(tab = undefined) {
    if (!this.isAvailable) {
      return;
    }

    const lib = this.getInstance();
    const opening = lib.#target === 1;
    if (tab && tab in lib.zenLibrarySections) {
      if (opening && lib.activeTab === tab) {
        this.animateProgress(0);
      } else if (opening) {
        lib.activeTab = tab;
      } else {
        lib.activeTab = tab;
        this.animateProgress(1);
      }
      return;
    }
    this.animateProgress(opening ? 0 : 1);
  }

  /**
   * Animates the openProgress value of the
   * library using a spring based animation.
   * Handles initialization and cleanup.
   *
   * @param {number} target - The target end value
   */
  static async animateProgress(target) {
    const lib = this.getInstance();

    const settled =
      target === lib.#target &&
      target === lib.openProgress &&
      lib.#isOpen === (target === 1) &&
      !lib.#springControls;
    if (settled) {
      return;
    }

    const animation = ++lib.#animation;
    lib.#target = target;
    lib.#cancelIdleCleanup();
    await lib.#whenStylesLoaded();
    await window.promiseDocumentFlushed(() => {});
    if (animation !== lib.#animation) {
      return;
    }

    if (lib.#springControls) {
      lib.#springControls.stop();
      lib.#springControls = null;
    }

    if (target === 1) {
      lib.#onOpenInit();
      lib.#isOpen = true;
    } else if (target === 0) {
      lib.#isOpen = false;
      lib.#canSwipe = false;
      // Choosing the rail's tabs is over with the library it was done in.
      if (lib.customizing) {
        lib.#toggleCustomizing();
      }
      lib.#tellSection("onLibraryClosing");
    }

    const finish = () => {
      if (animation !== lib.#animation) {
        return;
      }
      if (target === 0) {
        lib.#cleanup();
      }

      lib.openProgress = target;
      lib.#springControls = null;
      lib.removeAttribute("transitioning");
    };

    lib.setAttribute("transitioning", "true");
    if (lib.openProgress === target) {
      finish();
      return;
    }
    lib.#springControls = gZenUIManager.motion.animate(
      lib.openProgress,
      target,
      {
        type: "spring",
        stiffness: 720,
        damping: 47,
        mass: 1.2,
        onUpdate: latest => {
          if (animation === lib.#animation) {
            lib.openProgress = latest;
          }
        },
        onComplete: finish,
      }
    );
  }

  static close() {
    let lib = this.getInstance();
    if (lib) {
      this.animateProgress(0);
    }
  }

  /**
   * Checks if the library can be opened
   * if a swipe would happen right now.
   *
   * @returns {boolean} True if library can be swiped
   */
  static readySwipeOpenLibrary() {
    const spaces = gZenWorkspaces.getWorkspaces();
    const current = gZenWorkspaces.getActiveWorkspaceFromCache();
    const libraryEnabled = this.isAvailable;
    const libraryOnRight = this.libraryOnRight;

    return (
      spaces.indexOf(current) === (libraryOnRight ? spaces.length - 1 : 0) &&
      libraryEnabled &&
      gZenWorkspaces.shouldSwipeEdgeActions
    );
  }

  /**
   * Resets the swipe which avoids the library getting
   * stuck after a swipe is interrupted by another swipe.
   */
  static async swipeReset() {
    const lib = this.getInstance();
    if (!lib.#shouldUnfreezeSwipe) {
      return;
    }
    lib.#shouldUnfreezeSwipe = false;

    // If a swipe is cancelled and instantly interrupted by a new swipe
    // that doesn't involve library (space switch),
    // which will cancel but not reset the ongoing revert animation,
    // the library will end up stuck.
    // To counteract this, we set the progress manually.
    this.animateProgress(lib.openProgress > 0.5 ? 1 : 0);
  }

  /**
   * Callback for when a swipe action is started.
   */
  static async startSwipe() {
    const lib = this.getInstance();
    const animation = ++lib.#animation;
    lib.#cancelIdleCleanup();
    lib.#canSwipe = true;
    lib.#beforeSwipeState = this.isLibraryOpen ? 1 : 0;

    await lib.#whenStylesLoaded();
    await window.promiseDocumentFlushed(() => {});
    // The swipe may already have ended, its own animation taking over.
    if (animation !== lib.#animation) {
      return;
    }

    lib.#onOpenInit();

    if (lib.#springControls) {
      lib.#springControls.stop();
      lib.#springControls = null;
    }

    lib.setAttribute("transitioning", "true");
    lib.style.pointerEvents = "none";
    lib.#shouldUnfreezeSwipe = true;
  }

  /**
   * Helper function to create an overshoot /
   * rubber band effect for the swipe interaction.
   *
   * @param {number} offset - The amount that overshot
   * @param {number} dimension - Reference scale
   * @param {number} constant - Rubber constant
   * @returns {number} The damped value
   */
  static #rubberBand(offset, dimension, constant = 0.55) {
    if (offset === 0 || dimension === 0) {
      return 0;
    }
    return (
      dimension *
      (1 - Math.exp(-(Math.abs(offset) * constant) / dimension)) *
      Math.sign(offset)
    );
  }

  /**
   * Calculates the correct progress based on the
   * normalized swipe translation and updates the
   * swipe progress with additional rubber banding.
   *
   * @param {number} rawProgress - The swipe translation
   */
  static swipeProgress(rawProgress) {
    const lib = this.getInstance();
    if (!lib.#canSwipe) {
      return;
    }

    const DAMPING_DIMENSION = 0.2;
    const RUBBER_BAND_CONSTANT = 0.08;
    const LIBRARY_SWIPE_FULL = 0.8;

    const translation = lib.#libraryOnRight ? -rawProgress : rawProgress;
    const deltaProgress = translation * LIBRARY_SWIPE_FULL;
    const progress = lib.#beforeSwipeState + deltaProgress;

    let progressDamped;
    if (progress < 0) {
      progressDamped =
        0 + this.#rubberBand(progress, DAMPING_DIMENSION, RUBBER_BAND_CONSTANT);
    } else if (progress > 1) {
      progressDamped =
        1 +
        this.#rubberBand(progress - 1, DAMPING_DIMENSION, RUBBER_BAND_CONSTANT);
    } else {
      progressDamped = progress;
    }

    lib.openProgress = progressDamped;
  }

  /**
   * Callback for when a swipe is
   * successfully stopped.
   *
   * @param {number} direction - The swipe direction
   * @returns {boolean} True if the new library state is open
   */
  static stopSwipe(direction) {
    const lib = this.getInstance();

    if (lib.#libraryOnRight) {
      direction = direction * -1;
    }

    const target = Math.max(-direction, 0);
    this.animateProgress(target);
    lib.#endSwipeAction();

    lib.#shouldUnfreezeSwipe = false;

    return lib.#isOpen;
  }

  /**
   * Callback for whenever the cancel
   * swipe animation is completed.
   */
  static swipeAnimationEnd() {
    const lib = this.getInstance();
    lib.#endSwipeAction();
  }

  /**
   * Callback for whenever the swipe ends, called
   * either after a successful swipe (instantly),
   * cancelled swipe (after the cancel animation ends)
   * or when the swipe is interrupted (instant)
   */
  #endSwipeAction() {
    this.style.pointerEvents = "";
    this.#canSwipe = false;
    this.#beforeSwipeState = null;
    this.removeAttribute("transitioning");

    // This will only run if the swipe was
    // cancelled, otherwise cleanup will happen
    // in animateProgress (onComplete). A spring still running may dip
    // below zero on its way closed, and stopping it there would strand it.
    if (!ZenLibrary.isLibrarySlightlyOpen && !this.#springControls) {
      this.#cleanup();
    }
  }

  /**
   * Attaches the swipe callbacks to the
   * main app wrapper to avoid the swipe
   * ending unexpectedly mid-swipe.
   */
  #attachWrapperToSwipe() {
    if (this.#wrapperSwipeAttached) {
      return;
    }
    const appWrapper = document.getElementById("zen-main-app-wrapper");
    window.gZenWorkspaces._swipeManager?.attachWorkspaceSwipeGestures(
      appWrapper
    );
    this.#wrapperSwipeAttached = true;
  }

  /**
   * Detaches the swipe callbacks from
   * the main app wrapper.
   */
  #detachWrapperOfSwipe() {
    if (!this.#wrapperSwipeAttached) {
      return;
    }
    const appWrapper = document.getElementById("zen-main-app-wrapper");
    window.gZenWorkspaces._swipeManager?.detachWorkspaceSwipeGestures(
      appWrapper
    );
    this.#wrapperSwipeAttached = false;
  }

  /**
   * Fetches the actual width of the
   * navigator-toolbox and caches it.
   */
  #refreshToolboxWidth() {
    this.#toolboxWidth =
      window.windowUtils.getBoundsWithoutFlushing(gNavToolbox).width;
  }

  /**
   * Measures how far the top toolbar reaches over the collapsed sidebar,
   * which the library has to push it by on top of the web content.
   */
  #refreshNavBarOverhang() {
    this.#navBarOverhang = 0;
    if (!lazy.appContentWrapper.contains(lazy.navBar)) {
      return;
    }
    const navBar = window.windowUtils.getBoundsWithoutFlushing(lazy.navBar);
    const content = window.windowUtils.getBoundsWithoutFlushing(
      lazy.appContentWrapper
    );
    const overhang = this.#libraryOnRight
      ? navBar.right - content.right
      : content.left - navBar.left;
    this.#navBarOverhang = Math.max(0, overhang);
  }

  createRenderRoot() {
    return this;
  }

  static SIDEBAR_COMMANDS = [
    "cmd_zenToggleSidebar",
    "cmd_zenToggleTabsOnRight",
  ];

  #disabledCommands = [];

  /** Turns those commands off for as long as the library is up. */
  #holdSidebarCommands() {
    this.#disabledCommands = [];
    for (const id of ZenLibrary.SIDEBAR_COMMANDS) {
      const command = document.getElementById(id);
      if (command && !command.hasAttribute("disabled")) {
        command.setAttribute("disabled", "true");
        this.#disabledCommands.push(command);
      }
    }
  }

  /** Hands them back once the library is out of the way. */
  #releaseSidebarCommands() {
    for (const command of this.#disabledCommands) {
      command.removeAttribute("disabled");
    }
    this.#disabledCommands = [];
  }

  /**
   * Internal callback for whenever the
   * library is about to be opened.
   */
  #onOpenInit() {
    this.#tellSection("onLibraryOpening");
    if (!this.#initialized) {
      this.#initialized = true;
      this.isHidden = false;

      gURLBar.view.close();

      this.#cancelIdleCleanup();
      if (!this.#contentMounted) {
        this.#contentMounted = true;
        this.requestUpdate();
      }

      this.setAttribute("open", "true");
      this.#holdSidebarCommands();
      document.addEventListener("keydown", this, true);
      window.addEventListener("TabOpen", this);

      this.#attachWrapperToSwipe();
      window.gZenWorkspaces._swipeManager?.attachWorkspaceSwipeGestures(this);
      this.#resizeObserver.observe(this);
      ZenLibraryWidget.attachLibrary(this);
      this.#refreshToolboxWidth();
      this.#refreshNavBarOverhang();
    }
    this.#focusActiveSection();
  }

  async #focusActiveSection() {
    // On the first open the sections are only being mounted now.
    await this.updateComplete;
    this.#tellSection("onLibraryOpened");
  }

  /**
   * Internal callback for cleaning up the library
   * after the library was just closed.
   */
  #cleanup() {
    // Even an already cleaned up library may have been restyled since, by the
    // last frames of a spring that outlived a swipe.
    this.#clearStyleProperties();
    if (!this.#initialized) {
      return;
    }
    this.#initialized = false;
    this.removeAttribute("open");
    this.#releaseSidebarCommands();
    for (const tab of this.querySelectorAll(".zen-library-tab[animate]")) {
      tab.removeAttribute("animate");
    }
    this.#mounted = new Set([this.activeTab]);
    this.requestUpdate();

    if (this.#springControls) {
      this.#springControls.stop();
      this.#springControls = null;
    }
    this.removeAttribute("transitioning");

    this.#detachWrapperOfSwipe();
    window.gZenWorkspaces._swipeManager?.detachWorkspaceSwipeGestures(this);

    this.#restoreWindowButtons();
    ZenLibraryWidget.detachLibrary(this);
    this.#resizeObserver.disconnect();
    document.removeEventListener("keydown", this, true);
    window.removeEventListener("TabOpen", this);
    this.isHidden = true;
    this.#scheduleIdleCleanup();
  }

  handleEvent(e) {
    switch (e.type) {
      case "TabOpen":
        this.onTabOpen();
        break;
      case "unload":
        this.#teardown();
        break;
      case "keydown":
        this.onKeyDown(e);
        break;
    }
  }

  #teardown() {
    Services.prefs.removeObserver(HIDDEN_TABS_PREF, this.#tabsObserver);
    this.#cleanup();
    this.#cancelIdleCleanup();
    this.#contentMounted = false;
    this.#mounted = new Set([this.activeTab]);
    this._content?.replaceChildren();
  }

  onTabOpen() {
    if (this.#isOpen && !this.#keepingOpen) {
      ZenLibrary.animateProgress(0);
    }
  }

  #keepingOpen = false;

  /**
   * Opens something in a tab without the library taking that as a reason to
   * close itself, for a tab asked for from inside it that stays in the
   * background.
   *
   * @param {function()} openTab - Opens the tab
   */
  keepOpenWhile(openTab) {
    this.#keepingOpen = true;
    try {
      openTab();
    } finally {
      this.#keepingOpen = false;
    }
  }

  onKeyDown(e) {
    if (
      !this.hasAttribute("open") ||
      e.key !== "Escape" ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.shiftKey
    ) {
      return;
    }
    for (const section of this._content?.children ?? []) {
      if (section.dataset?.section === this.activeTab && section.onEscape?.()) {
        e.preventDefault();
        return;
      }
    }
    const focused = document.activeElement;
    if (
      focused?.closest("zen-library") === this &&
      !focused.closest(".zen-library-search-box")
    ) {
      return;
    }
    ZenLibrary.animateProgress(0);
  }

  firstUpdated() {
    if (super.firstUpdated) {
      super.firstUpdated();
    }
    this.#buildFooterButtons();
  }

  /**
   * Helper for preparing the XUL buttons
   * at the bottom of the Library sidebar.
   */
  #buildFooterButtons() {
    const footer = this.querySelector("#zen-library-footer");

    const buttons = [
      {
        image: "chrome://browser/skin/zen-icons/back.svg",
        l10nId: "library-footer-close-button",
        command: () => ZenLibrary.animateProgress(0),
      },
      {
        image: "chrome://browser/skin/zen-icons/paintbrush-fill.svg",
        l10nId: "library-footer-customize-button",
        id: "zen-library-customize-button",
        command: () => this.#toggleCustomizing(),
      },
      {
        image: "chrome://browser/skin/zen-icons/heart-circle-fill.svg",
        l10nId: "library-footer-donate-button",
        command: () => {
          window.openTrustedLinkIn("https://www.zen-browser.app/donate", "tab");
          ZenLibrary.animateProgress(0);
        },
      },
    ];

    for (const { image, l10nId, id, command } of buttons) {
      const button = document.createXULElement("toolbarbutton");
      button.className = "toolbarbutton-1";
      button.setAttribute("image", image);
      button.setAttribute("data-l10n-id", l10nId);
      if (id) {
        button.id = id;
        this.#customizeButton = button;
      }
      button.addEventListener("command", command);
      footer.appendChild(button);
    }
  }

  #customizeButton = null;

  updated(changedProperties) {
    super.updated?.(changedProperties);
    this.#updateMountedSections();
  }

  /**
   * Tells the section being looked at that the library is opening or closing,
   * for one that would rather not be dragged along as it slides.
   *
   * @param {"onLibraryOpening"|"onLibraryClosing"} hook
   */
  #tellSection(hook) {
    for (const section of this._content?.children ?? []) {
      if (section.dataset?.section === this.activeTab) {
        section[hook]?.();
      }
    }
  }

  #updateMountedSections() {
    for (const section of this._content?.children ?? []) {
      const id = section.dataset?.section;
      if (!id) {
        continue;
      }
      const showing = id === this.activeTab;
      const wasShowing = section.hasAttribute("showing");
      section.hidden = !showing;
      section.toggleAttribute("showing", showing);
      if (showing !== wasShowing) {
        (showing ? section.onShown : section.onHidden)?.call(section);
      }
    }
  }

  render() {
    return html`
      <link
        rel="stylesheet"
        href="chrome://browser/content/zen-styles/zen-library.css"
      />
      <hbox id="zen-library-panel">
        <vbox id="zen-library-side">
          <vbox id="zen-library-header"></vbox>
          <vbox id="zen-library-sidebar-tabs">
            ${this.#railSections.map(
              Section => html`
                <vbox
                  class="zen-library-tab"
                  ?active=${this.activeTab === Section.id}
                  ?hidden-tab=${this.#hiddenTabs.has(Section.id)}
                  data-section=${Section.id}
                  @contextmenu=${event => this.#openTabMenu(event, Section)}
                  @click=${event => {
                    if (this.customizing) {
                      return;
                    }
                    if (this.activeTab !== Section.id) {
                      this.activeTab = Section.id;
                      const previousTab =
                        event.currentTarget.parentNode.querySelector(
                          `.zen-library-tab[animate="true"]`
                        );
                      if (previousTab) {
                        previousTab.removeAttribute("animate");
                      }
                      event.currentTarget.setAttribute("animate", "true");
                    }
                  }}
                >
                  <div class="zen-library-tab-icon">
                    <div class="zen-library-tab-icon-image"></div>
                  </div>
                  <label
                    data-l10n-id=${Section.tabLabel ?? Section.label}
                  ></label>
                  ${
                    this.customizing
                      ? html`
                          <button
                            class="zen-library-tab-toggle no-squircles"
                            data-l10n-id=${
                              this.#hiddenTabs.has(Section.id)
                                ? "library-tab-restore-button"
                                : "library-tab-remove-button"
                            }
                            @click=${event => {
                              event.stopPropagation();
                              this.#toggleTabHidden(Section.id);
                            }}
                          >
                            <img
                              src=${
                                this.#hiddenTabs.has(Section.id)
                                  ? "chrome://browser/skin/zen-icons/plus.svg"
                                  : "chrome://browser/skin/zen-icons/close.svg"
                              }
                              alt=""
                            />
                          </button>
                        `
                      : nothing
                  }
                </vbox>
              `
            )}
          </vbox>
          <toolbar
            id="zen-library-footer"
            class="chromeclass-location"
            mode="icons"
            fullscreentoolbar="true"
          ></toolbar>
        </vbox>
        <vbox id="zen-library-content">
          ${
            this.#contentMounted
              ? repeat(
                  [...this.#mounted],
                  id => id,
                  id => this.zenLibrarySections[id].render(this)
                )
              : nothing
          }
        </vbox>
      </hbox>
    `;
  }
}

customElements.define("zen-library", ZenLibrary);
