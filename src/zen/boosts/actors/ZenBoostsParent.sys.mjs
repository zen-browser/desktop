// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  gZenBoostsManager: "resource:///modules/zen/boosts/ZenBoostsManager.sys.mjs",
});

const liveActors = new Set();

function observeBoostActors(_subject, topic) {
  for (const actor of [...liveActors]) {
    actor.observe(null, topic);
  }
}

export class ZenBoostsParent extends JSWindowActorParent {
  #zapBar = null;

  static OBSERVERS = [
    "zen-boosts-update",
    "zen-boosts-disable-zap",
    "zen-boosts-disable-picker",
  ];

  // Topics the content child is allowed to forward to the observer service.
  // Anything outside this set is rejected to prevent content-triggered
  // notifications on unrelated chrome observers.
  static ALLOWED_NOTIFY_TOPICS = new Set([
    "zap-state-update",
    "zap-list-update",
    "selector-picker-state-update",
    "selector-picker-picked",
  ]);

  /**
   * Creates a new ZenBoostsParent actor instance and registers it with the
   * shared boost observer.
   */
  constructor() {
    super();

    liveActors.add(this);
    if (liveActors.size === 1) {
      for (const topic of ZenBoostsParent.OBSERVERS) {
        Services.obs.addObserver(observeBoostActors, topic);
      }
    }
  }

  /**
   * Called when the actor is destroyed. Removes it from the shared observer.
   */
  didDestroy() {
    liveActors.delete(this);
    if (liveActors.size === 0) {
      for (const topic of ZenBoostsParent.OBSERVERS) {
        Services.obs.removeObserver(observeBoostActors, topic);
      }
    }
    this.#setZapBarVisible(false);
  }

  /**
   * Shows or removes the zap bar in the chrome of the zapped browser.
   *
   * @param {boolean} visible - Whether the bar should be shown.
   */
  #setZapBarVisible(visible) {
    if (!visible) {
      this.#zapBar?.remove();
      this.#zapBar = null;
      return;
    }
    if (this.#zapBar) {
      return;
    }

    const browsingContext = this.browsingContext;
    const browser = browsingContext?.top.embedderElement;
    // Zap mode only runs on top-level documents.
    if (!browser || browsingContext.parent) {
      return;
    }
    const bar = browser.ownerDocument.createElement("zen-zap-bar");
    bar.browser = browser;
    bar.actor = this;
    browser.parentNode.insertAdjacentElement("afterend", bar);
    this.#zapBar = bar;
  }

  get #boostDomain() {
    const uri = this.manager?.documentURI;
    if (
      this.browsingContext.parent ||
      !lazy.gZenBoostsManager.canBoostSite(uri)
    ) {
      return null;
    }
    return uri.asciiHost;
  }

  /**
   * Observer callback that handles boost update notifications.
   * Sends a message to child actors when boosts are updated.
   *
   * @param {object} subject - The subject of the notification.
   * @param {string} topic - The topic of the notification.
   */
  observe(subject, topic) {
    switch (topic) {
      case "zen-boosts-update":
        this.sendAsyncMessage("ZenBoost:BoostDataUpdated");
        break;
      case "zen-boosts-disable-zap":
        this.sendAsyncMessage("ZenBoost:DisableZapMode");
        break;
      case "zen-boosts-disable-picker":
        this.sendAsyncMessage("ZenBoost:DisablePickerMode");
        break;
    }
  }

  /**
   * Handles messages received from child actors.
   *
   * @param {object} message - The message object containing name and data.
   * @returns {Promise<object | null>} A promise that resolves to the reply or null.
   */
  async receiveMessage(message) {
    switch (message.name) {
      case "ZenBoost:OpenInspector": {
        const { require } = ChromeUtils.importESModule(
          "resource://devtools/shared/loader/Loader.sys.mjs"
        );

        const { gDevTools } = require("devtools/client/framework/devtools");

        let win = Services.wm.getMostRecentWindow("navigator:browser");
        let tab = win.gBrowser.selectedTab;

        let toolbox = gDevTools.getToolboxForTab(tab);

        if (toolbox) {
          await gDevTools.closeToolboxForTab(tab);
        } else {
          await gDevTools.showToolboxForTab(tab, "inspector");
        }
        break;
      }
      case "ZenBoost:Notify": {
        const { topic, msg } = message.data ?? {};
        if (!ZenBoostsParent.ALLOWED_NOTIFY_TOPICS.has(topic)) {
          console.warn(
            `[ZenBoostsParent]: Rejected notify for disallowed topic: ${topic}`
          );
          break;
        }
        Services.obs.notifyObservers(
          this.browsingContext.top.embedderElement,
          topic,
          msg
        );
        break;
      }
      case "ZenBoost:ZapSelector": {
        const data = message.data ?? {};
        const domain = this.#boostDomain;
        if (!domain || typeof data.selector !== "string" || !data.selector) {
          break;
        }

        const mode = data.mode === "focus" ? "focus" : "zap";
        if (data.action == "add") {
          lazy.gZenBoostsManager.addZapSelectorToActive(
            data.selector,
            domain,
            mode
          );
        } else if (data.action == "remove") {
          lazy.gZenBoostsManager.removeZapSelectorToActive(
            data.selector,
            domain,
            mode
          );
        } else if (data.action == "clear") {
          const selectors = Array.isArray(data.selectors)
            ? data.selectors.filter(entry => typeof entry === "string")
            : null;
          lazy.gZenBoostsManager.clearZapSelectorsForActive(
            domain,
            data.mode ? mode : null,
            selectors
          );
        }
        break;
      }
      case "ZenBoost:GetZapSelectors": {
        const domain = this.#boostDomain;
        if (
          !domain ||
          !lazy.gZenBoostsManager.registeredBoostForDomain(domain)
        ) {
          break;
        }
        const { boostData } =
          lazy.gZenBoostsManager.loadActiveBoostFromStore(domain).boostEntry;
        return {
          zapSelectors: boostData.zapSelectors ?? [],
          focusSelectors: boostData.focusSelectors ?? [],
        };
      }
      case "ZenBoost:GetScript": {
        if (this.browsingContext.parent) {
          break;
        }
        return lazy.gZenBoostsManager.scriptForURI(this.manager.documentURI);
      }
      case "ZenBoost:ZapBarState": {
        this.#setZapBarVisible(!!message.data?.visible);
        break;
      }
      case "ZenBoost:ZapBarUpdate": {
        const entries = (message.data?.entries ?? [])
          .filter(entry => typeof entry?.selector === "string")
          .map(({ selector, count }) => ({
            selector,
            count: Number.isFinite(count) ? count : 0,
          }));
        if (this.#zapBar) {
          this.#zapBar.entries = entries;
        }
        break;
      }
      default: {
        console.warn(`[ZenBoostsParent]: Unknown message: ${message.name}`);
        break;
      }
    }

    return null;
  }
}
