// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { ZenUIComponent } from "resource:///modules/zen/ui/ZenUIComponent.sys.mjs";

const lazy = {};

ChromeUtils.defineLazyGetter(lazy, "boosts", () =>
  Cc["@mozilla.org/zen/boosts-backend;1"].getService(Ci.nsIZenBoostsBackend)
);

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserUIUtils: "resource:///modules/BrowserUIUtils.sys.mjs",
  FeatureCallout: "resource:///modules/asrouter/FeatureCallout.sys.mjs",
  SharingUtils: "moz-src:///browser/components/sharing/SharingUtils.sys.mjs",
  ZenPortraitCapture:
    "resource:///modules/zen/browsertoolbar/ZenPortraitCapture.sys.mjs",
});

const ENABLED_PREF = "zen.browser-toolbar.enabled";
const TINT_PREF = "zen.browser-toolbar.tint-from-page";
const POLICY_DISABLED_PREF = "devtools.policy.disabled";
const REASONS = ["developer", "split"];

export function isLocalDevelopmentURI(uri) {
  if (!uri || (!uri.schemeIs("http") && !uri.schemeIs("https"))) {
    return false;
  }
  return ["localhost", "127.0.0.1", "::1"].includes(uri.asciiHost);
}

/**
 * Whether the person has shown themselves to be a developer, after which
 * every site offers the developer toolbar in its site data panel.
 *
 * @returns {boolean}
 */
export function isDeveloperModeUnlocked() {
  return Services.prefs.getBoolPref("zen.developer-mode.unlocked", false);
}

function developerModePrincipal(uri) {
  return Services.scriptSecurityManager.createContentPrincipal(uri, {});
}

/**
 * Whether a site shows the developer toolbar.
 *
 * @param {nsIURI} uri
 * @returns {boolean}
 */
export function isDeveloperModeAllowed(uri) {
  if (!uri || (!uri.schemeIs("http") && !uri.schemeIs("https"))) {
    return false;
  }
  const permission = Services.perms.testPermissionFromPrincipal(
    developerModePrincipal(uri),
    "zen-developer-mode"
  );
  if (permission === Services.perms.UNKNOWN_ACTION) {
    return isLocalDevelopmentURI(uri);
  }
  return permission === Services.perms.ALLOW_ACTION;
}

/**
 * Turns the developer toolbar on or off for the site of a URI, which is the
 * address a tab shows even while it displays an error page for it.
 *
 * @param {nsIURI} uri
 * @param {boolean} allowed
 */
export function setDeveloperModeAllowed(uri, allowed) {
  Services.perms.addFromPrincipal(
    developerModePrincipal(uri),
    "zen-developer-mode",
    allowed ? Services.perms.ALLOW_ACTION : Services.perms.DENY_ACTION
  );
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
  #capture = null;
  #calloutShowing = false;

  init() {
    this.window.gZenBrowserToolbar = this;
    this.listenBrowserTabsProgress();
    this.addEventListener("TabSelect");
    this.addEventListener("EndSwapDocShells", { capture: true });
    Services.prefs.addObserver(ENABLED_PREF, this);
    Services.prefs.addObserver(TINT_PREF, this);
    Services.prefs.addObserver("zen.browser-toolbar.full-url", this);
    const menu = this.document.getElementById("zen-browser-toolbar-menu");
    menu.addEventListener("popupshowing", this);
    menu.addEventListener("command", this);
    Services.prefs.addObserver(POLICY_DISABLED_PREF, this);
    Services.obs.addObserver(this, "zen-boosts-update");
    Services.obs.addObserver(this, "perm-changed");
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
    Services.prefs.removeObserver("zen.browser-toolbar.full-url", this);
    Services.prefs.removeObserver(POLICY_DISABLED_PREF, this);
    Services.obs.removeObserver(this, "zen-boosts-update");
    Services.obs.removeObserver(this, "perm-changed");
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
        coloredAt: -Infinity,
      };
      this.#entries.set(browser, entry);
    }
    entry.reasons[active ? "add" : "delete"](reason);
    this.#update(browser, entry);
  }

  /** Turns developer mode on or off for the site of the selected tab. */
  toggleDeveloperMode() {
    const uri = this.window.gBrowser.currentURI;
    if (
      !Services.prefs.getBoolPref(ENABLED_PREF, false) ||
      Services.prefs.getBoolPref(POLICY_DISABLED_PREF, false) ||
      this.window.gZenVerticalTabsManager.hidesTabsToolbar ||
      (!uri.schemeIs("http") && !uri.schemeIs("https"))
    ) {
      return;
    }
    setDeveloperModeAllowed(uri, !isDeveloperModeAllowed(uri));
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
   * new document has loaded in it.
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
    const now = this.window.performance.now();
    toolbar.toggleAttribute("streaming", now - entry.coloredAt < 200);
    entry.coloredAt = now;
    if (!rgb) {
      toolbar.style.removeProperty("background-color");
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
    toolbar.style.backgroundColor = `rgb(${shown})`;
    toolbar.style.colorScheme =
      relativeLuminance(shown) > 0.179 ? "light" : "dark";
  }

  onLocationChange(browser, webProgress, request, location) {
    if (webProgress.isTopLevel) {
      this.#updateNavigation(browser, location);
    }
  }

  on_TabSelect() {
    const browser = this.window.gBrowser.selectedBrowser;
    this.#updateNavigation(browser, browser.currentURI);
  }

  #updateNavigation(browser, location) {
    const selected = browser === this.window.gBrowser.selectedBrowser;
    if (selected) {
      this.#updateDeveloperMode(browser, location);
    }
    const entry = this.#entries.get(browser);
    if (entry?.toolbar) {
      this.#setNavigation(entry.toolbar, browser, location);
    }
    if (selected) {
      this.#updateNavigationOwner();
    }
  }

  on_click(event) {
    if (event.button === 0) {
      this.#openUrlbarFor(event.target);
    }
  }

  on_keydown(event) {
    if (
      event.key === "Enter" ||
      (event.key.length === 1 &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey)
    ) {
      this.#openUrlbarFor(event.target);
    }
  }

  on_command(event) {
    const { classList } = event.target;
    if (event.target.closest("menupopup")) {
      this.#onMenuCommand(classList);
    } else if (classList.contains("zen-browser-toolbar-back")) {
      this.#browserOf(event.target).goBack();
    } else if (classList.contains("zen-browser-toolbar-forward")) {
      this.#browserOf(event.target).goForward();
    } else if (classList.contains("zen-browser-toolbar-portrait")) {
      this.#openCapture(event.target, this.#browserOf(event.target));
    }
  }

  /**
   * Prepares the pane context menu for the pane it was opened on, which
   * becomes the selected pane like it does for any other pane interaction.
   *
   * @param {Event} event
   */
  on_popupshowing(event) {
    const menu = event.target;
    if (menu.id !== "zen-browser-toolbar-menu") {
      return;
    }
    const toolbar = (menu.triggerNode ?? menu.anchorNode)?.closest(
      ".zen-browser-toolbar"
    );
    if (!toolbar) {
      event.preventDefault();
      return;
    }
    const { gBrowser } = this.window;
    const browser = this.#browserOf(toolbar);
    gBrowser.selectedTab = gBrowser.getTabForBrowser(browser);
    this.document.l10n.setAttributes(
      menu.querySelector(".zen-browser-toolbar-menu-full-url"),
      Services.prefs.getBoolPref("zen.browser-toolbar.full-url", false)
        ? "zen-browser-toolbar-menu-hide-full-url"
        : "zen-browser-toolbar-menu-show-full-url"
    );
    lazy.SharingUtils.ensureShareMenu(
      browser,
      null,
      menu.querySelector(".zen-browser-toolbar-menu-copy")
    );
  }

  #onMenuCommand(classList) {
    const { gZenCommonActions, BrowserAddonUI } = this.window;
    if (classList.contains("zen-browser-toolbar-menu-copy")) {
      gZenCommonActions.copyCurrentURLToClipboard();
    } else if (classList.contains("zen-browser-toolbar-menu-extensions")) {
      BrowserAddonUI.openAddonsMgr("addons://list/extension");
    } else if (classList.contains("zen-browser-toolbar-menu-full-url")) {
      Services.prefs.setBoolPref(
        "zen.browser-toolbar.full-url",
        !Services.prefs.getBoolPref("zen.browser-toolbar.full-url", false)
      );
    }
  }

  #openCapture(anchor, browser) {
    if (!anchor) {
      return;
    }
    this.#capture ??= new lazy.ZenPortraitCapture(this.window);
    this.#capture.toggle(anchor, browser);
  }

  on_EndSwapDocShells(event) {
    const browser = event.originalTarget;
    this.#updateDeveloperMode(browser, browser.currentURI);
  }

  observe(subject, topic) {
    if (
      topic === "perm-changed" &&
      subject &&
      subject.QueryInterface(Ci.nsIPermission).type !== "zen-developer-mode"
    ) {
      return;
    }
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
    const allowed =
      Services.prefs.getBoolPref(ENABLED_PREF, false) &&
      !Services.prefs.getBoolPref(POLICY_DISABLED_PREF, false) &&
      isDeveloperModeAllowed(uri);
    if (
      allowed &&
      !Services.prefs.getBoolPref("zen.developer-mode.unlocked", false)
    ) {
      Services.prefs.setBoolPref("zen.developer-mode.unlocked", true);
    }
    const active =
      allowed && !this.window.gZenVerticalTabsManager.hidesTabsToolbar;
    const tab = this.window.gBrowser.getTabForBrowser(browser);
    tab?.toggleAttribute("zen-developer-mode", active);
    this.#updateDeveloperHost(tab, uri, active);
    this.toggle(browser, "developer", active);
    if (
      active &&
      !this.#calloutShowing &&
      Services.prefs.getBoolPref("zen.developer-mode.show-callout", false)
    ) {
      this.#showCallout(browser);
    }
  }

  /**
   * Shows the page's hostname as the tab's sublabel while it is in developer
   * mode, so developer tabs are told apart even when they are not selected.
   *
   * @param {MozTabbrowserTab | null} tab
   * @param {nsIURI} uri
   * @param {boolean} active
   */
  #updateDeveloperHost(tab, uri, active) {
    if (!tab) {
      return;
    }
    const label = tab.querySelector(".zen-tab-sublabel");
    if (active) {
      const host = (uri.hostPort || uri.host).replace(/^www\./, "");
      tab.setAttribute("zen-developer-sublabel", "true");
      tab.setAttribute("zen-show-sublabel", host);
      if (label) {
        this.document.l10n.setArgs(label, { tabSubtitle: host });
      }
    } else if (tab.hasAttribute("zen-developer-sublabel")) {
      tab.removeAttribute("zen-developer-sublabel");
      tab.removeAttribute("zen-show-sublabel");
      if (label) {
        this.document.l10n.setArgs(label, {
          tabSubtitle: "zen-default-pinned",
        });
      }
    }
  }

  /**
   * Tells the person, when a developer toolbar appears, that the site data
   * panel can turn it off for the site. The callout comes back on later
   * toolbars until one of its buttons dismisses it.
   *
   * @param {XULBrowserElement} browser
   */
  async #showCallout(browser) {
    this.#calloutShowing = true;
    const { gBrowser } = this.window;
    await new Promise(resolve => {
      const check = () => {
        if (gBrowser.selectedBrowser === browser) {
          resolve();
          return;
        }
        this.window.addEventListener("TabSelect", check, { once: true });
      };
      check();
    });
    const toolbar = this.#entries.get(browser)?.toolbar;
    const mark = toolbar?.querySelector(".zen-browser-toolbar-developer-mark");
    if (!mark || !toolbar.hasAttribute("developer")) {
      this.#calloutShowing = false;
      return;
    }
    mark.setAttribute("zen-callout-anchor", "true");
    const onClick = event => {
      const button = event.target.closest(
        "#feature-callout button.primary, #feature-callout button.secondary"
      );
      if (!button) {
        return;
      }
      Services.prefs.setBoolPref("zen.developer-mode.show-callout", false);
      if (button.classList.contains("primary")) {
        setDeveloperModeAllowed(browser.currentURI, false);
      }
    };
    this.document.addEventListener("click", onClick, true);
    const shown = await new lazy.FeatureCallout({
      win: this.window,
      location: "chrome",
      context: "chrome",
      browser,
      theme: { preset: "chrome" },
    }).showFeatureCallout({
      id: "ZEN_DEVELOPER_MODE_CALLOUT",
      template: "feature_callout",
      groups: ["cfr"],
      content: {
        id: "ZEN_DEVELOPER_MODE_CALLOUT",
        template: "multistage",
        backdrop: "transparent",
        transitions: true,
        screens: [
          {
            id: "ZEN_DEVELOPER_MODE_CALLOUT",
            anchors: [
              {
                selector: "[zen-callout-anchor]",
                panel_position: {
                  anchor_attachment: "bottomcenter",
                  callout_attachment: "topleft",
                },
              },
            ],
            content: {
              position: "callout",
              width: "380px",
              title_logo: {
                imageURL: "chrome://browser/skin/zen-icons/developer.svg",
                width: "18px",
                height: "18px",
                marginInline: "0 8px",
              },
              title: { string_id: "zen-developer-mode-callout-title" },
              subtitle: { string_id: "zen-developer-mode-callout-subtitle" },
              primary_button: {
                label: { string_id: "zen-developer-mode-callout-disable" },
                action: { dismiss: true },
              },
              secondary_button: {
                label: { string_id: "zen-developer-mode-callout-keep" },
                action: { dismiss: true },
              },
            },
          },
        ],
      },
    });
    const panel = shown && this.document.getElementById("feature-callout");
    if (!panel) {
      this.document.removeEventListener("click", onClick, true);
      this.#calloutShowing = false;
      return;
    }
    panel.addEventListener(
      "popuphidden",
      () => {
        this.document.removeEventListener("click", onClick, true);
        this.#calloutShowing = false;
      },
      { once: true }
    );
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
        stack?.parentElement.parentElement.removeAttribute(
          "zen-browser-toolbar"
        );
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
      input.addEventListener("click", this);
      input.addEventListener("keydown", this);
      entry.toolbar.addEventListener("command", this);
      stack.prepend(entry.toolbar);
    }
    for (const reason of REASONS) {
      entry.toolbar.toggleAttribute(reason, active[reason]);
    }
    if (active.split) {
      entry.toolbar.setAttribute("context", "zen-browser-toolbar-menu");
      this.document.getElementById("zen-browser-toolbar-menu").hidden = false;
    } else {
      entry.toolbar.removeAttribute("context");
    }
    stack.parentElement.parentElement.setAttribute(
      "zen-browser-toolbar",
      active.developer ? "developer" : ""
    );
    this.#setNavigation(entry.toolbar, browser, browser.currentURI);
    const sampled =
      !active.developer && Services.prefs.getBoolPref(TINT_PREF, true);
    if (sampled !== entry.sampled) {
      entry.sampled = sampled;
      if (!sampled) {
        entry.toolbar.style.removeProperty("background-color");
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
    const spec = exposable
      ? lazy.BrowserUIUtils.trimURL(exposable.displaySpec)
      : "";
    toolbar.querySelector(".zen-browser-toolbar-input").value = spec;
    const [subdomain, domain, path] = this.#addressParts(exposable, spec);
    const address = toolbar.querySelector(".zen-browser-toolbar-address");
    address.setAttribute("value", subdomain + domain + path);
    address
      .querySelector(".zen-browser-toolbar-address-subdomain")
      .setAttribute("value", subdomain && `\u200e${subdomain}\u200e`);
    address
      .querySelector(".zen-browser-toolbar-address-domain")
      .setAttribute("value", domain);
    address
      .querySelector(".zen-browser-toolbar-address-path")
      .setAttribute("value", path);
    const tab = this.window.gBrowser.getTabForBrowser(browser);
    const unloaded = !!tab && !tab.linkedPanel;
    toolbar
      .querySelector(".zen-browser-toolbar-back")
      .toggleAttribute("disabled", unloaded || !browser.canGoBack);
    toolbar
      .querySelector(".zen-browser-toolbar-forward")
      .toggleAttribute("disabled", unloaded || !browser.canGoForward);
  }

  #addressParts(exposable, spec) {
    const trimmed = spec.replace(/\/$/, "");
    if (!exposable || !/^https?$/.test(exposable.scheme)) {
      return ["", "", trimmed];
    }
    const host = exposable.displayHost;
    const labels = host.split(".");
    let domainLabels = labels.length;
    try {
      domainLabels = Services.eTLD.getBaseDomain(exposable).split(".").length;
    } catch {}
    const domain = labels.slice(-domainLabels).join(".");
    const subdomain = host.slice(0, host.length - domain.length);
    const hostStart = trimmed.indexOf(host);
    if (
      hostStart == -1 ||
      !Services.prefs.getBoolPref("zen.browser-toolbar.full-url", false)
    ) {
      return [subdomain.replace(/^www\./, ""), domain, ""];
    }
    return [
      trimmed.slice(0, hostStart) + subdomain,
      domain,
      trimmed.slice(hostStart + host.length),
    ];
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
    const { value, selectionStart, selectionEnd } = input;
    const browser = this.#browserOf(input);
    gBrowser.selectedTab = gBrowser.getTabForBrowser(browser);
    const toolbar = input.closest(".zen-browser-toolbar");
    const { top, left, width } = toolbar.getBoundingClientRect();
    gURLBar.style.setProperty("--zen-inline-urlbar-top", `${top}px`);
    gURLBar.style.setProperty("--zen-inline-urlbar-left", `${left}px`);
    gURLBar.style.setProperty("--zen-inline-urlbar-width", `${width}px`);
    gURLBar.setAttribute("zen-inline-urlbar", "true");
    this.document.getElementById("Browser:OpenLocation").doCommand();
    if (selectionStart !== selectionEnd) {
      this.#selectInUrlbar(value, selectionStart, selectionEnd);
    }
  }

  /**
   * Selects in the URL bar the part of the address that was selected in the
   * developer toolbar, so it can be edited right away.
   *
   * @param {string} address - The address the developer toolbar showed.
   * @param {number} start - Where the selection started in that address.
   * @param {number} end - Where the selection ended in that address.
   */
  #selectInUrlbar(address, start, end) {
    const { gURLBar } = this.window;
    // The URL bar can show more of the address, such as its scheme.
    const offset = gURLBar.value.indexOf(address);
    if (offset !== -1) {
      gURLBar.setSelectionRange(offset + start, offset + end);
    }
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
