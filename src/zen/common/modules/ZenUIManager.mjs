// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenMenuBar } from "chrome://browser/content/zen-components/ZenMenubar.mjs";
import { nsZenToastManager } from "resource:///modules/zen/ZenToasts.mjs";
import { nsZenUrlbarController } from "resource:///modules/zen/urlbar/ZenUrlbarController.mjs";
import { UrlbarShared } from "chrome://browser/content/urlbar/UrlbarShared.mjs";

const SPRING_SETTLE_DISTANCE = 0.01;

// ZMN low-GPU mode. While on, these prefs are held at the values below, and
// whatever the user had before is restored when the mode is turned off.
const LOW_GPU_PREF = "zen.view.low-gpu-mode";
const LOW_GPU_SAVED_PREF = "zen.view.low-gpu-mode.saved-prefs";
const LOW_GPU_OVERRIDES = {
  // Drop the NSVisualEffectView behind the window, so the window is opaque.
  "zen.widget.macos.window-vibrancy": false,
  // prefers-reduced-motion for the UI and for web pages. Zen's own code
  // already skips most of its motion when this matches (gReduceMotion).
  "ui.prefersReducedMotion": 1,
  // prefers-reduced-transparency: the acrylic URL bar and sidebar fall back
  // to opaque backgrounds instead of 40px backdrop blurs.
  "ui.prefersReducedTransparency": 1,
  // Accelerated canvas keeps up to this many MB of cache in the GPU process
  // (Firefox default 256).
  "gfx.canvas.accelerated.cache-size": 64,
};

// Minimum height the floating URL bar is vertically centered against.
const FLOATING_URLBAR_MIN_HEIGHT = 333;
const FLOATING_URLBAR_MAX_WIDTH = 750;

// Panels shown as native NSPopovers on macOS, which clip instead of scroll.
const NATIVE_POPOVER_PANELS = [
  "appMenu-popup",
  "customizationui-widget-panel",
  "widget-overflow",
];

/**
 * Window-level UI glue for Zen.
 */
class nsZenUIManager {
  testingEnabled = Services.prefs.getBoolPref("zen.testing.enabled", false);
  profilingEnabled = Services.prefs.getBoolPref(
    "zen.testing.profiling.enabled",
    false
  );

  /** Where the user last pressed the mouse, so animations can start there. */
  _lastClickPosition = null;
  /** True once spaces are initialized. */
  _hasLoadedDOM = false;
  /** Set by spaces to skip the tab container rebuild of the next toolbar update. */
  _preventToolbarRebuild = false;

  #toasts = new nsZenToastManager();
  #urlbar = new nsZenUrlbarController();
  #zoomChangeListener = null;

  // Elements that get `has-popup-menu` while a popup opened from them is up.
  #popupTrackingElements = new Set();
  #currentPopup = null;
  #currentPopupTrackElement = null;
  #removeHasPopupAttribute = null;

  constructor() {
    ChromeUtils.defineLazyGetter(this, "tabsWrapper", () =>
      document.getElementById("zen-tabs-wrapper")
    );
  }

  init() {
    window.gZenMenubar = new nsZenMenuBar();

    this.#syncLowGpuMode();
    Services.prefs.addObserver(LOW_GPU_PREF, this.#onLowGpuModeChanged);
    window.addEventListener(
      "unload",
      () =>
        Services.prefs.removeObserver(LOW_GPU_PREF, this.#onLowGpuModeChanged),
      { once: true }
    );

    document.addEventListener("popupshowing", this);
    document.addEventListener("popuphidden", this);
    document.addEventListener("mousedown", this, true);
    window.addEventListener("TabClose", this);
    for (const id of [
      "cmd_fullZoomEnlarge",
      "cmd_fullZoomReduce",
      "cmd_fullZoomReset",
    ]) {
      document.getElementById(id).addEventListener("command", () => {
        this.#onZoomCommand();
      });
    }

    gZenWorkspaces.promiseInitialized.finally(() => {
      this._hasLoadedDOM = true;
      this.updateTabsToolbar();
    });

    gZenVerticalTabsManager.init();
    this.#urlbar.init();

    this.#initCreateNewPopup();
    this.#debloatContextMenus();
    this.#addCompactModeButtonIfNeeded();
    this.#initBookmarkCollapseListener();

    document
      .getElementById("PersonalToolbar")
      .setAttribute("fullscreentoolbar", "true");
  }

  handleEvent(event) {
    switch (event.type) {
      case "popupshowing":
        this.#onPopupShowing(event);
        break;
      case "popuphidden":
        this.#onPopupHidden(event);
        break;
      case "mousedown":
        this._lastClickPosition = {
          clientX: event.clientX,
          clientY: event.clientY,
        };
        break;
      case "TabClose":
        this.onTabClose(event);
        break;
    }
  }

  get motion() {
    if (!window.Motion) {
      Services.scriptloader.loadSubScript(
        "chrome://browser/content/zen-vendor/motion.min.mjs",
        window
      );
      this.#applyLowGpuToMotion();
    }
    return window.Motion;
  }

  get lowGpuMode() {
    return Services.prefs.getBoolPref(LOW_GPU_PREF, false);
  }

  #onLowGpuModeChanged = () => {
    this.#syncLowGpuMode();
  };

  #applyLowGpuToMotion() {
    const config = window.Motion?.MotionGlobalConfig;
    if (config) {
      // Motion jumps straight to the final keyframe and still resolves its
      // promises and onComplete callbacks, so callers don't hang.
      config.skipAnimations = this.lowGpuMode;
    }
  }

  /**
   * Holds the low-GPU overrides while the mode is on and puts the user's own
   * values back when it is turned off. Every window runs this; the saved pref
   * makes it idempotent, so only the first window to see a change acts on it.
   */
  #syncLowGpuMode() {
    this.#applyLowGpuToMotion();
    const enabled = this.lowGpuMode;
    const savedJSON = Services.prefs.getStringPref(LOW_GPU_SAVED_PREF, "");
    if (enabled) {
      if (!savedJSON) {
        const saved = {};
        for (const prefName of Object.keys(LOW_GPU_OVERRIDES)) {
          saved[prefName] = Services.prefs.prefHasUserValue(prefName)
            ? this.#readPref(prefName)
            : null;
        }
        Services.prefs.setStringPref(LOW_GPU_SAVED_PREF, JSON.stringify(saved));
      }
      for (const [prefName, value] of Object.entries(LOW_GPU_OVERRIDES)) {
        if (this.#readPref(prefName) !== value) {
          this.#writePref(prefName, value);
        }
      }
      return;
    }
    if (!savedJSON) {
      return;
    }
    Services.prefs.clearUserPref(LOW_GPU_SAVED_PREF);
    let saved = {};
    try {
      saved = JSON.parse(savedJSON);
    } catch (e) {
      console.error("ZMN low-GPU mode: bad saved prefs", e);
    }
    for (const prefName of Object.keys(LOW_GPU_OVERRIDES)) {
      const value = saved[prefName];
      if (value === null || value === undefined) {
        Services.prefs.clearUserPref(prefName);
      } else {
        this.#writePref(prefName, value);
      }
    }
  }

  #readPref(prefName) {
    switch (Services.prefs.getPrefType(prefName)) {
      case Services.prefs.PREF_BOOL:
        return Services.prefs.getBoolPref(prefName);
      case Services.prefs.PREF_INT:
        return Services.prefs.getIntPref(prefName);
      case Services.prefs.PREF_STRING:
        return Services.prefs.getStringPref(prefName);
    }
    return null;
  }

  #writePref(prefName, value) {
    if (typeof value === "boolean") {
      Services.prefs.setBoolPref(prefName, value);
    } else if (typeof value === "number") {
      Services.prefs.setIntPref(prefName, value);
    } else {
      Services.prefs.setStringPref(prefName, String(value));
    }
  }

  /**
   * Animate an element using Element.animate API.
   * This is not using gZenUIManager.motion, because motion library has some issues
   * with certain properties and we want to have a simple wrapper for that.
   *
   * @param {Element} element
   * @param {object} rawKeyframes - Property to keyframe values. `x`, `y`,
   *   `scaleX` and `scaleY` are folded into a `transform` keyframe.
   * @param {...any} args - Passed through to Element.animate.
   */
  async elementAnimate(element, rawKeyframes, ...args) {
    rawKeyframes = { ...rawKeyframes };
    if (
      (rawKeyframes.y ||
        rawKeyframes.x ||
        rawKeyframes.scaleX ||
        rawKeyframes.scaleY) &&
      !rawKeyframes.transform
    ) {
      const yValues = rawKeyframes.y || [];
      const xValues = rawKeyframes.x || [];
      const scaleYValues = rawKeyframes.scaleY || [];
      const scaleXValues = rawKeyframes.scaleX || [];
      delete rawKeyframes.y;
      delete rawKeyframes.x;
      delete rawKeyframes.scaleY;
      delete rawKeyframes.scaleX;
      rawKeyframes.transform = [];
      if (
        yValues.length !== 0 &&
        xValues.length !== 0 &&
        yValues.length !== xValues.length
      ) {
        console.error("y and x keyframes must have the same length");
      }
      const keyframeLength = Math.max(
        yValues.length,
        xValues.length,
        scaleYValues.length,
        scaleXValues.length
      );
      for (let i = 0; i < keyframeLength; i++) {
        const y = yValues[i] !== undefined ? `translateY(${yValues[i]}px)` : "";
        const x = xValues[i] !== undefined ? `translateX(${xValues[i]}px)` : "";
        const scaleY =
          scaleYValues[i] !== undefined ? `scaleY(${scaleYValues[i]})` : "";
        const scaleX =
          scaleXValues[i] !== undefined ? `scaleX(${scaleXValues[i]})` : "";
        rawKeyframes.transform.push(`${x} ${y} ${scaleX} ${scaleY}`.trim());
      }
    }
    const keyframes = [];
    for (let i = 0; i < Object.values(rawKeyframes)[0].length; i++) {
      const frame = {};
      for (const [property, values] of Object.entries(rawKeyframes)) {
        frame[property] = values[i];
      }
      keyframes.push(frame);
    }
    if (this.lowGpuMode) {
      // Jump to the end state: same promise, no frames in between.
      const [options, ...rest] = args;
      args = [
        typeof options === "object" && options !== null
          ? { ...options, duration: 0, delay: 0, iterations: 1 }
          : 0,
        ...rest,
      ];
    }
    return new Promise(resolve => {
      const animation = element.animate(keyframes, ...args);
      animation.onfinish = () => resolve();
    });
  }

  /**
   * Runs a spring through Element.animate by sampling it into evenly spaced
   * keyframes.
   *
   * @param {Element} element
   * @param {object} keyframes - Property to [from, to] pairs. `x`, `y`,
   *   `scaleX` and `scaleY` are folded into `transform` like elementAnimate.
   * @param {object} options
   * @param {number} options.duration - Milliseconds until the spring visibly
   *   reaches its target, like Motion's visualDuration. It keeps settling for
   *   a short tail after that, so the animation runs somewhat longer.
   * @param {number} [options.bounce] - 0 for no overshoot, up to 1.
   * @param {number} [options.delay] - Milliseconds before the spring starts.
   * @param {string} [options.fill] - Passed through to Element.animate.
   */
  animateSpring(
    element,
    keyframes,
    { duration, bounce = 0, delay = 0, fill = "none" }
  ) {
    const { progress, duration: settleDuration } = this.springProgress(
      duration,
      bounce
    );
    const sampled = {};
    for (const [property, [from, to]] of Object.entries(keyframes)) {
      const clamp = property === "opacity";
      sampled[property] = progress.map(p => {
        const value = from + (to - from) * p;
        return clamp ? Math.min(1, Math.max(0, value)) : value;
      });
    }
    return this.elementAnimate(element, sampled, {
      duration: settleDuration,
      delay,
      fill,
      easing: "linear",
    });
  }

  /**
   * Lights an element's text up from left to right.
   *
   * @param {Element} element - Holds the text
   * @param {object} [options]
   * @param {number} [options.delay] - Milliseconds before the light starts.
   * @returns {Promise<void>} Settles when the text is fully lit.
   */
  async revealText(element, { delay = 0 } = {}) {
    if (
      document.documentElement.getAttribute("zen-sidebar-expanded") !==
        "true" ||
      gReduceMotion
    ) {
      return;
    }
    const duration = 320;
    element.setAttribute("zen-text-reveal", "true");
    const animation = element.animate(
      { backgroundPositionX: ["0%", "-50%"] },
      { duration, delay, easing: "linear", fill: "both" }
    );
    this.#scatterRevealDots(element, animation, delay, duration);
    try {
      await animation.finished;
    } catch {}
    element.removeAttribute("zen-text-reveal");
  }

  /**
   * The light's edge sits where the repeating gradient wraps, which moves
   * one and a half widths of the element over the animation, so it reaches
   * a point `x` pixels in at `x / (1.5 * width)` of the way through. The
   * text is measured once layout is done anyway, never forcing a flush.
   *
   * @param {Element} element
   * @param {Animation} animation - The light, already running.
   * @param {number} delay
   * @param {number} duration
   */
  async #scatterRevealDots(element, animation, delay, duration) {
    const { box, text, host } = await window.promiseDocumentFlushed(() => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return {
        box: window.windowUtils.getBoundsWithoutFlushing(element),
        text: range.getBoundingClientRect(),
        host: window.windowUtils.getBoundsWithoutFlushing(
          element.offsetParent ?? element.parentElement
        ),
      };
    });
    const start = Math.max(text.left, box.left);
    const end = Math.min(text.width ? text.right : box.right, box.right);
    if (!element.isConnected || end <= start || !box.width) {
      return;
    }
    const elapsed = animation.currentTime ?? 0;
    const dots = [];
    for (
      let x = start + Math.random() * 4;
      x < end;
      x += 3 + Math.random() * 7
    ) {
      const dot = document.createElement("span");
      dot.className = "zen-text-reveal-dot";
      const size = 3.5 + Math.random() * 3;
      const y = text.top + text.height * (0.2 + Math.random() * 0.6);
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${x - host.left - size / 2}px`;
      dot.style.top = `${y - host.top - size / 2}px`;
      const reached = ((x - box.left) / (1.5 * box.width)) * duration;
      dots.push({
        dot,
        delay: Math.max(0, delay + reached + Math.random() * 40 - elapsed),
      });
    }
    element.parentElement.append(...dots.map(({ dot }) => dot));
    for (const { dot, delay: dotDelay } of dots) {
      const rise = -(2 + Math.random() * 5);
      const drift = (Math.random() - 0.5) * 5;
      dot
        .animate(
          [
            { transform: "translate(0, 0) scale(0)", opacity: 0 },
            {
              transform: `translate(${drift / 3}px, ${rise / 3}px) scale(1)`,
              opacity: 1,
              offset: 0.25 + Math.random() * 0.15,
            },
            {
              transform: `translate(${drift}px, ${rise}px) scale(0.2)`,
              opacity: 0,
            },
          ],
          {
            duration: 280 + Math.random() * 200,
            delay: dotDelay,
            easing: "ease-out",
            fill: "both",
          }
        )
        .finished.then(
          () => dot.remove(),
          () => dot.remove()
        );
    }
  }

  /**
   * The visual duration to give a spring so that it has fully settled after
   * `duration` milliseconds, for motion that has to end on time.
   *
   * @param {number} duration - Milliseconds until the spring is still.
   * @param {number} [bounce] - 0 for no overshoot, up to 1.
   * @returns {number} Milliseconds to pass as the spring's duration.
   */
  springVisualDuration(duration, bounce = 0) {
    const settleRatio = this.springProgress(1000, bounce).duration / 1000;
    return duration / settleRatio;
  }

  /**
   * Samples the position of a unit spring released from rest.
   *
   * @param {number} duration - Milliseconds until the spring visibly
   *   reaches its target.
   * @param {number} bounce - 0 for no overshoot, up to 1.
   * @returns {{progress: number[], duration: number}} Progress values from
   *   0 to 1 (overshooting when underdamped) at a fixed 120Hz spacing, and
   *   the milliseconds they span.
   */
  springProgress(duration, bounce) {
    const dampingRatio = Math.min(1, Math.max(0.05, 1 - bounce));
    const settled = SPRING_SETTLE_DISTANCE;
    const omega = (2 * Math.PI) / ((duration / 1000) * 1.2);
    let seconds;
    if (dampingRatio < 1) {
      seconds =
        -Math.log((settled * Math.sqrt(1 - dampingRatio ** 2)) / dampingRatio) /
        (dampingRatio * omega);
    } else {
      let low = 0;
      let high = 100;
      for (let i = 0; i < 60; i++) {
        const mid = (low + high) / 2;
        if (Math.exp(-mid) * (1 + mid) > settled) {
          low = mid;
        } else {
          high = mid;
        }
      }
      seconds = (low + high) / 2 / omega;
    }
    const samples = Math.max(12, Math.ceil(seconds * 120));
    const progress = [];
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * seconds;
      const decay = Math.exp(-dampingRatio * omega * t);
      if (dampingRatio < 1) {
        const omegaD = omega * Math.sqrt(1 - dampingRatio ** 2);
        progress.push(
          1 -
            decay *
              (Math.cos(omegaD * t) +
                ((dampingRatio * omega) / omegaD) * Math.sin(omegaD * t))
        );
      } else {
        progress.push(1 - decay * (1 + omega * t));
      }
    }
    progress[samples] = 1;
    return { progress, duration: seconds * 1000 };
  }

  /**
   * Shakes an element from side to side to catch the user's eye.
   *
   * @param {Element} element
   * @param {number} delay Milliseconds to wait before shaking.
   */
  shakeElement(element, delay = 0) {
    return this.elementAnimate(
      element,
      { x: [0, -12, 8, -4, 2, 0] },
      { duration: 600, delay, easing: "ease-out" }
    );
  }

  /**
   * Shows a toast message. See nsZenToastManager.show for the options.
   *
   * @param {string} messageId - Fluent id of the message.
   * @param {object} [options]
   */
  showToast(messageId, options = {}) {
    return this.#toasts.show(messageId, options);
  }

  /**
   * Takes a toast down before its timeout, for when what it asked the user
   * to do has been done.
   *
   * @param {string} messageId - Fluent id of the toast to hide.
   */
  hideToast(messageId) {
    this.#toasts.hide(messageId);
  }

  #onZoomCommand() {
    const browser = gBrowser.selectedBrowser;
    if (this.#zoomChangeListener) {
      window.removeEventListener("FullZoomChange", this.#zoomChangeListener);
    }
    this.#zoomChangeListener = event => {
      if (event.originalTarget !== browser) {
        return;
      }
      this.#zoomChangeListener = null;
      if (browser === gBrowser.selectedBrowser) {
        this.#onFullZoomChange(browser);
      }
    };
    window.addEventListener("FullZoomChange", this.#zoomChangeListener, {
      once: true,
    });
  }

  #onFullZoomChange(browser) {
    const isSingleToolbar = gZenVerticalTabsManager._hasSetSingleToolbar;
    const zoomButtonHidden =
      isSingleToolbar &&
      !Services.prefs.getBoolPref(
        "zen.urlbar.single-toolbar-show-zoom-button",
        false
      );
    const urlbarHidden =
      gZenCompactModeManager.preference &&
      (isSingleToolbar ||
        Services.prefs.getBoolPref("zen.view.compact.hide-toolbar", false));
    const showToast = zoomButtonHidden || urlbarHidden;
    const isBlankPage =
      browser.currentURI.spec === "about:blank" &&
      (!browser.contentPrincipal || browser.contentPrincipal.isNullPrincipal);
    const isPdfViewer =
      browser.contentPrincipal?.spec === "resource://pdf.js/web/viewer.html";
    if (!showToast || isBlankPage || isPdfViewer) {
      return;
    }

    this.showToast("zen-zoom-changed-toast", {
      l10nArgs: { percentage: Number(browser.fullZoom.toFixed(2)) },
    });
  }

  /**
   * Repositions the floating URL bar and lets the sidebar recompute its
   * sizes. Called after layout-affecting changes such as resizes and tab
   * closes.
   *
   * @param {boolean} [fromResizeEvent] - True when triggered by a window
   *   resize, which only needs the URL bar repositioned.
   */
  updateTabsToolbar(fromResizeEvent = false) {
    const urlbarHeight = Math.max(
      FLOATING_URLBAR_MIN_HEIGHT,
      window.windowUtils.getBoundsWithoutFlushing(gURLBar).height
    );
    gURLBar.style.setProperty(
      "--zen-urlbar-top",
      `${window.innerHeight / 2 - urlbarHeight / 2}px`
    );
    gURLBar.style.setProperty(
      "--zen-urlbar-width",
      `${Math.min(window.innerWidth / 1.5, FLOATING_URLBAR_MAX_WIDTH)}px`
    );
    gZenVerticalTabsManager.actualWindowButtons.removeAttribute(
      "zen-has-hover"
    );
    gZenVerticalTabsManager.recalculateURLBarHeight();
    if (!this._preventToolbarRebuild && !fromResizeEvent) {
      setTimeout(() => {
        gZenWorkspaces.updateTabsContainers();
      }, 0);
    }
    this._preventToolbarRebuild = false;
  }

  onTabClose(event = undefined) {
    if (!event?.target?._closedInMultiselection) {
      if (event) {
        // _endRemoveTab already refreshes the tab containers once the tab is
        // gone, so don't queue another refresh for every closed tab.
        this._preventToolbarRebuild = true;
      }
      this.updateTabsToolbar();
    }
  }

  onFloatingURLBarOpen() {
    requestAnimationFrame(() => {
      this.updateTabsToolbar();
    });
  }

  /**
   * Adds the 'has-popup-menu' attribute to the element when popup is opened on it.
   *
   * @param {Element} element element to track
   */
  addPopupTrackingAttribute(element) {
    this.#popupTrackingElements.add(element);
  }

  removePopupTrackingAttribute(element) {
    this.#popupTrackingElements.delete(element);
  }

  // On macOS, the app menu panel is displayed as a native NSPopover which
  // silently clips content beyond the screen without informing Firefox's
  // layout engine. This makes bottom menu items unreachable by scrolling.
  // Setting max-height based on available screen space lets Firefox's layout
  // handle the constraint, enabling proper overflow scrolling.
  // See gh-12782
  #constrainNativePopoverHeight(panel) {
    if (!NATIVE_POPOVER_PANELS.includes(panel.id)) {
      return;
    }
    // NSPopover adds 13px of chrome on all sides (26px vertical total),
    // measured via Accessibility Inspector on macOS 26 (Tahoe).
    // Previous macOS versions have similar or smaller values, so this is a
    // conservative upper bound.
    const popoverChrome = 26;
    panel.style.maxHeight = `${window.screen.availHeight - popoverChrome}px`;
  }

  #onPopupShowing(showEvent) {
    if (
      AppConstants.platform === "macosx" &&
      Services.prefs.getBoolPref("widget.macos.native-context-menus", false)
    ) {
      this.#constrainNativePopoverHeight(showEvent.target);
    }
    // A tooltip's popuphidden doesn't always reach us (gh-16525).
    if (showEvent.originalTarget.localName == "tooltip") {
      return;
    }
    const target = showEvent.target.hasAttribute?.("zen-track-anchor")
      ? showEvent.target.anchorNode
      : showEvent.explicitOriginalTarget;
    if (!target) {
      return;
    }
    for (const el of this.#popupTrackingElements) {
      // target may be inside a shadow root, not directly under the element
      // we also ignore menus inside panels
      if (
        !el.contains(target) ||
        (Element.isInstance(target) && target?.closest("panel")) ||
        // See bug #7590: Ignore menupopup elements opening.
        // Also see #10612 for the exclusion of the zen-appcontent-navbar-wrapper
        (target.tagName === "menupopup" &&
          el.id !== "zen-appcontent-navbar-wrapper")
      ) {
        continue;
      }
      document.removeEventListener("mousemove", this.#removeHasPopupAttribute);
      gZenCompactModeManager._setElementExpandAttribute(
        el,
        true,
        "has-popup-menu"
      );
      this.#currentPopup = showEvent.target;
      this.#currentPopupTrackElement = el;
      break;
    }
  }

  #onPopupHidden(hideEvent) {
    if (!this.#currentPopup || this.#currentPopup !== hideEvent.target) {
      return;
    }
    const element = this.#currentPopupTrackElement;
    const collapse = () =>
      gZenCompactModeManager._setElementExpandAttribute(
        element,
        false,
        "has-popup-menu"
      );
    if (document.getElementById("main-window").matches(":hover")) {
      collapse();
    } else {
      // Keep the element open until the mouse comes back into the window.
      this.#removeHasPopupAttribute = collapse;
      document.addEventListener("mousemove", collapse, { once: true });
    }
    this.#currentPopup = null;
    this.#currentPopupTrackElement = null;
  }

  /**
   * Picks the anchor corner for panels so they open towards the content
   * area, depending on where the sidebar and toolbar are.
   *
   * @param {Element} panel
   * @param {Element} anchor
   * @returns {string} A XUL popup position such as "bottomleft topleft".
   */
  panelUIPosition(panel, anchor) {
    // The alignment position of the panel is determined during the "popuppositioned" event
    // when the panel opens. The alignment positions help us determine in which orientation
    // the panel is anchored to the screen space.
    //
    // *  "after_start": The panel is anchored at the top-left     corner in LTR locales, top-right    in RTL locales.
    // *    "after_end": The panel is anchored at the top-right    corner in LTR locales, top-left     in RTL locales.
    // * "before_start": The panel is anchored at the bottom-left  corner in LTR locales, bottom-right in RTL locales.
    // *   "before_end": The panel is anchored at the bottom-right corner in LTR locales, bottom-left  in RTL locales.
    //
    //   ┌─Anchor(LTR)          ┌─Anchor(RTL)
    //   │       Anchor(RTL)─┐  │       Anchor(LTR)─┐
    //   │                   │  │                   │
    //   x───────────────────x  x───────────────────x
    //   │                   │  │                   │
    //   │       Panel       │  │       Panel       │
    //   │   "after_start"   │  │    "after_end"    │
    //   │                   │  │                   │
    //   └───────────────────┘  └───────────────────┘
    //
    //   ┌───────────────────┐  ┌───────────────────┐
    //   │                   │  │                   │
    //   │       Panel       │  │       Panel       │
    //   │   "before_start"  │  │    "before_end"   │
    //   │                   │  │                   │
    //   x───────────────────x  x───────────────────x
    //   │                   │  │                   │
    //   │       Anchor(RTL)─┘  │       Anchor(LTR)─┘
    //   └─Anchor(LTR)          └─Anchor(RTL)
    //
    // The default choice for the panel is "after_start", to match the content context menu's alignment. However, it is
    // possible to end up with any of the four combinations. Before the panel is opened, the XUL popup manager needs to
    // make a determination about the size of the panel and whether or not it will fit within the visible screen area with
    // the intended alignment. The manager may change the panel's alignment before opening to ensure the panel is fully visible.
    //
    // For example, if the panel is opened such that the bottom edge would be rendered off screen, then the XUL popup manager
    // will change the alignment from "after_start" to "before_start", anchoring the panel's bottom corner to the target screen
    // location instead of its top corner. This transformation ensures that the whole of the panel is visible on the screen.
    //
    // When the panel is anchored by one of its bottom corners (the "before_..." options), then it causes unintentionally odd
    // behavior where dragging the text-area resizer downward with the mouse actually grows the panel's top edge upward, since
    // the bottom of the panel is anchored in place. We want to disable the resizer if the panel was positioned to be anchored
    // from one of its bottom corners.
    let block = "bottomleft";
    let inline = "topleft";
    if (anchor?.closest("#zen-sidebar-top-buttons")) {
      block = "topleft";
    }
    const singleToolbar = gZenVerticalTabsManager._hasSetSingleToolbar;
    if (
      (singleToolbar && gZenVerticalTabsManager._prefsRightSide) ||
      (panel?.id === "zen-unified-site-data-panel" && !singleToolbar) ||
      (panel?.id === "unified-extensions-panel" && singleToolbar)
    ) {
      block = "bottomright";
      inline = "topright";
    }
    return `${block} ${inline}`;
  }

  handleNewTab(...args) {
    return this.#urlbar.handleNewTab(...args);
  }

  /**
   * The clipboard text a new tab would be opened with, shaped the same way
   * BrowserCommands.openTab shapes it, or an empty string when there is
   * nothing to paste.
   *
   * @returns {string}
   */
  clipboardForNewTab() {
    const clipboard = readFromClipboard();
    if (!clipboard) {
      return "";
    }
    return UrlbarShared.stripUnsafeProtocolOnPaste(clipboard).trim();
  }

  /**
   * Whether a new tab request is the accel click on a new tab button that asks
   * for the clipboard to be pasted and searched, which the button advertises
   * while the accel key is held over it.
   *
   * @param {Event} [event] - The event that asked for the new tab.
   * @returns {boolean}
   */
  newTabButtonWantsClipboard(event) {
    // A XUL command event wraps the one that caused it, and only the innermost
    // of them is targeted at the button itself.
    let source = event;
    while (source?.sourceEvent) {
      source = source.sourceEvent;
    }
    if (source?.target?.id !== "tabs-newtab-button") {
      return false;
    }
    // Command events carry the modifiers but not getModifierState, so resolve
    // the accel key the way BrowserUtils.whereToOpenLink does.
    return AppConstants.platform === "macosx" ? source.metaKey : source.ctrlKey;
  }

  matchesCloseToken(closeToken, event) {
    return this.#urlbar.matchesCloseToken(closeToken, event);
  }

  _isOwner(closeSeq) {
    return this.#urlbar.isOwner(closeSeq);
  }

  revertUrlbar() {
    this.#urlbar.revert();
  }

  onUrlbarOpen() {
    this.#urlbar.onUrlbarOpen();
  }

  onUrlbarClose() {
    this.#urlbar.onUrlbarClose();
  }

  enableCommandsMode(event) {
    this.#urlbar.enableCommandsMode(event);
  }

  maybeEnterSiteSearch(event, executeAction) {
    return this.#urlbar.maybeEnterSiteSearch(event, executeAction);
  }

  showUrlbarNotification(options) {
    return this.#urlbar.showNotification(options);
  }

  removeUrlbarNotification() {
    this.#urlbar.removeNotification();
  }

  getOpenUILinkWhere(url, browser, openUILinkWhere) {
    return this.#urlbar.getOpenUILinkWhere(url, browser, openUILinkWhere);
  }

  openAndChangeToTab(url, options) {
    const browserWindow = window.parent || window;
    const tab = browserWindow.gBrowser.addTrustedTab(url, options);
    browserWindow.gBrowser.selectedTab = tab;
    return tab;
  }

  generateUuidv4() {
    return Services.uuid.generateUUID().toString();
  }

  createValidXULText(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Section: startup DOM tweaks

  #addCompactModeButtonIfNeeded() {
    const kPref = "zen.ui.migration.compact-mode-button-added";
    const navbarPlacements = CustomizableUI.getWidgetIdsInArea(
      "zen-sidebar-top-buttons"
    );
    try {
      if (
        !navbarPlacements.length &&
        !Services.prefs.getBoolPref(kPref, false)
      ) {
        CustomizableUI.addWidgetToArea(
          "zen-toggle-compact-mode",
          "zen-sidebar-top-buttons",
          0
        );
        gZenVerticalTabsManager._topButtonsSeparatorElement.before(
          document.getElementById("zen-toggle-compact-mode")
        );
      }
    } catch (e) {
      console.error("Error adding compact mode button to sidebar:", e);
    }
    Services.prefs.setBoolPref(kPref, true);
  }

  // Mirrors the bookmarks toolbar visibility on the root element for CSS.
  #initBookmarkCollapseListener() {
    const bookmarkToolbar = document.getElementById("PersonalToolbar");
    const update = visible => {
      document.documentElement.toggleAttribute("zen-has-bookmarks", visible);
    };
    // Set it initially if bookmarks toolbar is visible, customizable UI
    // is ran before this function.
    update(!bookmarkToolbar.hasAttribute("collapsed"));
    bookmarkToolbar.addEventListener("toolbarvisibilitychange", event =>
      update(event.detail.visible)
    );
  }

  #debloatContextMenus() {
    if (!Services.prefs.getBoolPref("zen.view.context-menu.refresh", false)) {
      return;
    }
    const contextMenusToClean = [
      // Remove the 'new tab below' context menu.
      // reason: It doesn't properly work with zen and it's philosophy of not having
      //   new tabs. It's also semi-not working as it doesn't create a new tab below
      //   the current one.
      "context_openANewTab",
    ];
    for (const id of contextMenusToClean) {
      document.getElementById(id)?.setAttribute("hidden", "true");
    }
  }

  // Rotates the "create new" plus icon while its popup is open.
  #initCreateNewPopup() {
    const popup = document.getElementById("zenCreateNewPopup");
    const button = document.getElementById("zen-create-new-button");
    const animateIcon = degrees => {
      const image = button.querySelector("image");
      const animation = this.motion.animate(
        image,
        { rotate: degrees },
        { type: "spring", stiffness: 460, damping: 15, mass: 0.5 }
      );
      if (gReduceMotion) {
        animation.complete();
      }
    };
    popup.addEventListener("popupshowing", event => {
      if (event.target === popup) {
        button.setAttribute("open", "true");
        animateIcon(45);
      }
    });
    popup.addEventListener("popuphiding", event => {
      if (event.target === popup) {
        button.removeAttribute("open");
        animateIcon(0);
      }
    });
  }
}

window.gZenUIManager = new nsZenUIManager();
