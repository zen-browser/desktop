// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { ZenUIComponent } from "resource:///modules/zen/ui/ZenUIComponent.sys.mjs";

const lazy = {};
ChromeUtils.defineLazyGetter(lazy, "boosts", () =>
  Cc["@mozilla.org/zen/boosts-backend;1"].getService(Ci.nsIZenBoostsBackend)
);

const ENABLED_PREF = "zen.browser-toolbar.enabled";
const TINT_PREF = "zen.browser-toolbar.tint-from-page";
const DEVELOPER_PREF = "zen.developer-mode.enabled";
const POLICY_DISABLED_PREF = "devtools.policy.disabled";
const REASONS = ["developer", "split"];

export function isLocalDevelopmentURI(uri) {
  if (!uri || (!uri.schemeIs("http") && !uri.schemeIs("https"))) {
    return false;
  }
  return ["localhost", "127.0.0.1", "::1"].includes(uri.asciiHost);
}

function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map(channel => {
    const value = channel / 255;
    return value <= 0.03928
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * A toolbar shown above a browser
 */
export class ZenBrowserToolbar extends ZenUIComponent {
  #entries = new WeakMap();

  init() {
    this.window.gZenBrowserToolbar = this;
    this.listenBrowserProgress();
    this.addEventListener("EndSwapDocShells", { capture: true });
    Services.prefs.addObserver(ENABLED_PREF, this);
    Services.prefs.addObserver(TINT_PREF, this);
    Services.prefs.addObserver(DEVELOPER_PREF, this);
    Services.prefs.addObserver(POLICY_DISABLED_PREF, this);
    Services.obs.addObserver(this, "zen-boosts-update");
    for (const tab of this.window.gBrowser.tabs) {
      const browser = tab.linkedBrowser;
      if (
        browser.closest(".browserSidebarContainer")?.hasAttribute("zen-split")
      ) {
        this.toggle(browser, "split", true);
      }
    }
    this.observe();
  }

  uninit() {
    this.window.gBrowser.removeTabsProgressListener(this);
    Services.prefs.removeObserver(ENABLED_PREF, this);
    Services.prefs.removeObserver(TINT_PREF, this);
    Services.prefs.removeObserver(DEVELOPER_PREF, this);
    Services.prefs.removeObserver(POLICY_DISABLED_PREF, this);
    Services.obs.removeObserver(this, "zen-boosts-update");
  }

  /**
   * Shows the toolbar of a browser for a reason, or withdraws that reason.
   *
   * @param {XULBrowserElement} browser
   * @param {"developer" | "split"} reason
   * @param {boolean} active
   */
  toggle(browser, reason, active) {
    let entry = this.#entries.get(browser);
    if (!entry) {
      if (!active) {
        return;
      }
      entry = {
        reasons: new Set(),
        toolbar: null,
        sampled: false,
        sampledColor: null,
      };
      this.#entries.set(browser, entry);
    }
    entry.reasons[active ? "add" : "delete"](reason);
    this.#update(browser, entry);
  }

  /** Re-evaluates every toolbar after the window's toolbar layout changed. */
  refresh() {
    for (const tab of this.window.gBrowser.tabs) {
      const entry = this.#entries.get(tab.linkedBrowser);
      if (entry) {
        this.#update(tab.linkedBrowser, entry);
      }
    }
  }

  /**
   * Whether a browser's toolbar follows the colour of its page, so every new
   * document in it has to be sampled.
   *
   * @param {XULBrowserElement} browser
   * @returns {boolean}
   */
  isSampled(browser) {
    return !!this.#entries.get(browser)?.sampled;
  }

  /**
   * Refreshes the address and history buttons of a browser's toolbar once a
   * new document has loaded in it, which is the only navigation signal a
   * background pane sends.
   *
   * @param {XULBrowserElement} browser
   */
  onPageLoaded(browser) {
    const entry = this.#entries.get(browser);
    if (entry?.toolbar) {
      this.#setNavigation(entry.toolbar, browser, browser.currentURI);
    }
  }

  /**
   * Paints the toolbar of a browser with the colour sampled from the top of
   * its page, or restores the default surface.
   *
   * @param {XULBrowserElement} browser
   * @param {number[] | null} rgb
   */
  setColor(browser, rgb) {
    const entry = this.#entries.get(browser);
    const toolbar = entry?.toolbar;
    if (!toolbar || toolbar.hasAttribute("developer")) {
      return;
    }
    entry.sampledColor = rgb;
    if (!rgb) {
      toolbar.style.removeProperty("--zen-browser-toolbar-background");
      toolbar.style.removeProperty("color-scheme");
      return;
    }
    const [r, g, b] = rgb;
    const boosted = lazy.boosts.resolveColor(
      browser.browsingContext,
      (0xff000000 | (b << 16) | (g << 8) | r) >>> 0
    );
    const shown = [
      boosted & 0xff,
      (boosted >>> 8) & 0xff,
      (boosted >>> 16) & 0xff,
    ];
    toolbar.style.setProperty(
      "--zen-browser-toolbar-background",
      `rgb(${shown})`
    );
    toolbar.style.colorScheme =
      relativeLuminance(shown) > 0.179 ? "light" : "dark";
  }

  onLocationChange(webProgress, request, location) {
    if (!webProgress.isTopLevel) {
      return;
    }
    const browser = this.window.gBrowser.selectedBrowser;
    this.#updateDeveloperMode(browser, location);
    const entry = this.#entries.get(browser);
    if (entry?.toolbar) {
      this.#setNavigation(entry.toolbar, browser, location);
    }
    this.#updateNavigationOwner();
  }

  on_focus(event) {
    this.#openUrlbarFor(event.target);
  }

  on_command(event) {
    const { classList } = event.target;
    if (classList.contains("zen-browser-toolbar-back")) {
      this.#browserOf(event.target).goBack();
    } else if (classList.contains("zen-browser-toolbar-forward")) {
      this.#browserOf(event.target).goForward();
    }
  }

  on_EndSwapDocShells(event) {
    const browser = event.originalTarget;
    this.#updateDeveloperMode(browser, browser.currentURI);
  }

  observe(subject, topic) {
    if (topic === "zen-boosts-update") {
      for (const tab of this.window.gBrowser.tabs) {
        const entry = this.#entries.get(tab.linkedBrowser);
        if (entry?.sampled) {
          this.setColor(tab.linkedBrowser, entry.sampledColor);
        }
      }
      return;
    }
    this.refresh();
    for (const tab of this.window.gBrowser.tabs) {
      this.#updateDeveloperMode(
        tab.linkedBrowser,
        tab.linkedBrowser.currentURI
      );
    }
  }

  #updateDeveloperMode(browser, uri) {
    const active =
      Services.prefs.getBoolPref(ENABLED_PREF, false) &&
      Services.prefs.getBoolPref(DEVELOPER_PREF, true) &&
      !Services.prefs.getBoolPref(POLICY_DISABLED_PREF, false) &&
      isLocalDevelopmentURI(uri);
    this.window.gBrowser
      .getTabForBrowser(browser)
      ?.toggleAttribute("zen-developer-mode", active);
    this.toggle(browser, "developer", active);
  }

  #update(browser, entry) {
    const stack = browser.closest(".browserStack");
    const enabled =
      Services.prefs.getBoolPref(ENABLED_PREF, false) &&
      !this.window.gBrowser
        .getTabForBrowser(browser)
        ?.hasAttribute("zen-empty-tab");
    const active = {
      developer: enabled && entry.reasons.has("developer"),
      split:
        enabled &&
        entry.reasons.has("split") &&
        this.document.documentElement.hasAttribute("zen-single-toolbar"),
    };
    if (!stack || !Object.values(active).includes(true)) {
      if (entry.toolbar) {
        entry.toolbar.remove();
        entry.toolbar = null;
        stack?.removeAttribute("zen-browser-toolbar");
        if (entry.sampled) {
          this.#observePage(browser, false);
        }
        entry.sampled = false;
      }
      if (!entry.reasons.size) {
        this.#entries.delete(browser);
      }
      this.#updateNavigationOwner();
      return;
    }
    if (!entry.toolbar) {
      entry.toolbar = this.document.importNode(
        this.document.getElementById("zen-browser-toolbar-template").content,
        true
      ).firstElementChild;
      const input = entry.toolbar.querySelector(".zen-browser-toolbar-input");
      input.addEventListener("focus", this);
      entry.toolbar.addEventListener("command", this);
      stack.prepend(entry.toolbar);
    }
    for (const reason of REASONS) {
      entry.toolbar.toggleAttribute(reason, active[reason]);
    }
    stack.setAttribute(
      "zen-browser-toolbar",
      active.developer ? "developer" : ""
    );
    this.#setNavigation(entry.toolbar, browser, browser.currentURI);
    const sampled =
      !active.developer && Services.prefs.getBoolPref(TINT_PREF, true);
    if (sampled !== entry.sampled) {
      entry.sampled = sampled;
      if (!sampled) {
        entry.toolbar.style.removeProperty("--zen-browser-toolbar-background");
        entry.toolbar.style.removeProperty("color-scheme");
      }
      this.#observePage(browser, sampled);
    }
    this.#updateNavigationOwner();
  }

  #updateNavigationOwner() {
    const toolbar = this.#entries.get(
      this.window.gBrowser.selectedBrowser
    )?.toolbar;
    const root = this.document.documentElement;
    const owns =
      !!toolbar &&
      toolbar.hasAttribute("split") &&
      !toolbar.hasAttribute("developer");
    if (owns !== root.hasAttribute("zen-browser-toolbar-navigation")) {
      root.toggleAttribute("zen-browser-toolbar-navigation", owns);
      this.window.dispatchEvent(new this.window.Event("resize"));
    }
  }

  #setNavigation(toolbar, browser, uri) {
    const exposable = uri && Services.io.createExposableURI(uri);
    const spec = exposable?.displaySpec ?? "";
    toolbar.querySelector(".zen-browser-toolbar-input").value = spec;
    toolbar
      .querySelector(".zen-browser-toolbar-address")
      .setAttribute(
        "value",
        exposable && /^https?$/.test(exposable.scheme)
          ? exposable.displayHost.replace(/^www\./, "")
          : spec
      );
    toolbar
      .querySelector(".zen-browser-toolbar-back")
      .toggleAttribute("disabled", !browser.canGoBack);
    toolbar
      .querySelector(".zen-browser-toolbar-forward")
      .toggleAttribute("disabled", !browser.canGoForward);
  }

  #browserOf(element) {
    return element.closest(".browserStack").querySelector(":scope > browser");
  }

  /**
   * Opens the URL bar over a developer toolbar, for the page of that pane.
   *
   * @param {HTMLInputElement} input - The address field of the toolbar.
   */
  #openUrlbarFor(input) {
    const { gBrowser, gURLBar } = this.window;
    const browser = this.#browserOf(input);
    gBrowser.selectedTab = gBrowser.getTabForBrowser(browser);
    const toolbar = input.closest(".zen-browser-toolbar");
    const { top, left, width } = toolbar.getBoundingClientRect();
    gURLBar.style.setProperty("--zen-inline-urlbar-top", `${top}px`);
    gURLBar.style.setProperty("--zen-inline-urlbar-left", `${left}px`);
    gURLBar.style.setProperty("--zen-inline-urlbar-width", `${width}px`);
    gURLBar.setAttribute("zen-inline-urlbar", "true");
    this.document.getElementById("Browser:OpenLocation").doCommand();
  }

  #observePage(browser, observe) {
    const windowGlobal = browser.browsingContext?.currentWindowGlobal;
    if (!windowGlobal || windowGlobal.isClosed) {
      return;
    }
    windowGlobal
      .getActor("ZenBrowserToolbar")
      .sendAsyncMessage(
        observe ? "ZenBrowserToolbar:Observe" : "ZenBrowserToolbar:Stop"
      );
  }
}
