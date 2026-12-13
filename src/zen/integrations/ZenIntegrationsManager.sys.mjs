// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { ZenIntegrationError } from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";
import { nsZenProviderManager } from "resource:///modules/ZenProviderManager.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  nsZenPeriodicTask: "resource:///modules/ZenPeriodicTask.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "pollInterval",
  "zen.integrations.poll-interval",
  60000
);

const providers = [
  {
    path: "resource:///modules/zen/integrations/GoogleCalendarIntegration.sys.mjs",
    module: "nsZenGoogleCalendarIntegration",
  },
  {
    path: "resource:///modules/zen/integrations/GmailIntegration.sys.mjs",
    module: "nsZenGmailIntegration",
  },
  {
    path: "resource:///modules/zen/integrations/NotionIntegration.sys.mjs",
    module: "nsZenNotionIntegration",
  },
  {
    path: "resource:///modules/zen/integrations/FigmaIntegration.sys.mjs",
    module: "nsZenFigmaIntegration",
  },
  {
    path: "resource:///modules/zen/integrations/GithubPullIntegration.sys.mjs",
    module: "nsZenGithubPullIntegration",
  },
];

/**
 * Process-wide owner of the integrations
 *
 * Windows observe "zen-integrations-updated" with the context key as data.
 */
class nsZenIntegrationsManager extends nsZenProviderManager {
  #initialized = false;
  #task = null;
  #inFlight = new Map();
  /** Bumped per context when its cached items stop being wanted. */
  #generations = new Map();

  integrations = new Map();

  constructor() {
    super({ stateFile: "zen-integrations.jsonlz4", providers });
  }

  init() {
    if (this.#initialized) {
      return this.stateRestored.promise;
    }
    this.#initialized = true;

    this.loadProviders();
    this.loadState().then(data => {
      data.contexts ||= {};
      this.stateRestored.resolve();
    });

    this.startObservingWake();
    Services.obs.addObserver(this, "zen-live-folders-updated");
    this.#task = new lazy.nsZenPeriodicTask(
      () => this.#poll(),
      lazy.pollInterval
    );
    this.#task.start();

    return this.stateRestored.promise;
  }

  uninit() {
    if (!this.#initialized) {
      return;
    }
    Services.obs.removeObserver(this, "zen-live-folders-updated");
    this.#task.stop();
    this.#task = null;
    this.saveState(false);
    this.integrations.clear();
    super.uninit();
    this.#initialized = false;
  }

  onWake() {
    this.#task.start();
  }

  observe(_subject, topic) {
    if (topic === "zen-live-folders-updated") {
      // An always-on panel has no source of its own: it reads what a live
      // folder holds. Left to the poll, a tab goes up to a poll interval
      // before its panel knows there is anything to show for it.
      this.#poll({ onlyAlwaysOn: true });
    }
  }

  // Resolving tabs
  // --------------
  get enabled() {
    return Services.prefs.getBoolPref("zen.integrations.enabled", true);
  }

  isProviderEnabled(type) {
    return (
      this.registry.get(type)?.alwaysOn ||
      Services.prefs.getBoolPref(`zen.integrations.${type}.enabled`, true)
    );
  }

  /**
   * Whether the user has answered the provider's first prompt.
   *
   * @param {string} type
   * @returns {boolean}
   */
  isOptedIn(type) {
    return (
      this.registry.get(type)?.alwaysOn ||
      Services.prefs.getBoolPref(`zen.integrations.${type}.prompted`, false)
    );
  }

  /**
   * Whether a provider fetches and shows anything: turned on, and opted in
   * from the panel's prompt.
   *
   * @param {nsZenIntegration} integration
   * @returns {boolean}
   */
  isActive(integration) {
    return (
      this.enabled &&
      this.isProviderEnabled(integration.type) &&
      this.isOptedIn(integration.type)
    );
  }

  /**
   * Answers the prompt for a provider, then fetches everything it anchors.
   *
   * @param {string} type
   */
  optIn(type) {
    Services.prefs.setBoolPref(`zen.integrations.${type}.enabled`, true);
    Services.prefs.setBoolPref(`zen.integrations.${type}.prompted`, true);
    for (const integration of this.integrations.values()) {
      if (integration.type === type) {
        this.refresh(integration, { force: true });
      }
    }
  }

  /**
   * Turns a provider off; its panel stays closed until settings turn it on.
   *
   * @param {string} type
   */
  optOut(type) {
    Services.prefs.setBoolPref(`zen.integrations.${type}.enabled`, false);
    Services.prefs.setBoolPref(`zen.integrations.${type}.prompted`, true);
    for (const contextKey of Object.keys(this.storedState?.contexts ?? {})) {
      if (contextKey.startsWith(`${type}:`)) {
        this.invalidate(contextKey);
      }
    }
  }

  /**
   * Drops a context's items and disowns any fetch under way, so neither a
   * turned-off provider nor a previous account can fill the cache later.
   *
   * @param {string} contextKey
   */
  invalidate(contextKey) {
    this.#generations.set(contextKey, this.#generation(contextKey) + 1);
    this.#inFlight.delete(contextKey);
    const context = this.#context(contextKey);
    context.items = [];
    context.fetchedAt = 0;
    context.error = null;
    this.saveState();
    this.#notify(contextKey);
  }

  #generation(contextKey) {
    return this.#generations.get(contextKey) || 0;
  }

  /**
   * The URL a tab stands for.
   *
   * @param {MozTabbrowserTab} tab
   * @returns {nsIURI | null}
   */
  tabURI(tab) {
    // A lazy browser answers this from session data without loading.
    const current = this.#httpsURI(tab.linkedBrowser?.currentURI?.spec);
    const pinned = this.#httpsURI(tab._zenPinnedInitialState?.entry?.url);
    if (
      current &&
      pinned &&
      this.#serviceOf(current) !== this.#serviceOf(pinned)
    ) {
      return pinned;
    }
    return current || pinned;
  }

  #httpsURI(spec) {
    if (!spec) {
      return null;
    }
    try {
      const uri = Services.io.newURI(spec);
      return uri.schemeIs("https") ? uri : null;
    } catch {
      return null;
    }
  }

  #serviceOf(uri) {
    for (const ProviderClass of this.registry.values()) {
      if (ProviderClass.matches(uri)) {
        return ProviderClass.type;
      }
    }
    return null;
  }

  providerFor(uri) {
    if (!uri || !this.enabled) {
      return null;
    }
    for (const ProviderClass of this.registry.values()) {
      if (
        this.isProviderEnabled(ProviderClass.type) &&
        ProviderClass.matches(uri)
      ) {
        return ProviderClass;
      }
    }
    return null;
  }

  /**
   * Whether a tab is one the panel can hang off: pinned or essential, on a
   * site a provider handles.
   *
   * @param {MozTabbrowserTab} tab
   * @returns {boolean}
   */
  isAnchorTab(tab) {
    return (
      !tab.closing &&
      (tab.pinned || tab.hasAttribute("zen-essential")) &&
      !lazy.PrivateBrowsingUtils.isWindowPrivate(tab.documentGlobal) &&
      !!this.providerFor(this.tabURI(tab))?.anchorsTab(tab)
    );
  }

  /**
   * @param {MozTabbrowserTab} tab
   * @returns {nsZenIntegration | null} The integration for the tab's context,
   *   created on first use.
   */
  integrationFor(tab) {
    const uri = this.tabURI(tab);
    const ProviderClass = this.providerFor(uri);
    if (!ProviderClass || !this.storedState) {
      return null;
    }
    const userContextId = parseInt(tab.getAttribute("usercontextid"), 10) || 0;
    const contextKey = ProviderClass.contextKey(uri, userContextId);
    let integration = this.integrations.get(contextKey);
    if (!integration) {
      integration = new ProviderClass({
        manager: this,
        contextKey,
        userContextId,
        uri,
        config: this.#context(contextKey).config,
      });
      this.integrations.set(contextKey, integration);
    }
    return integration;
  }

  // Per-context state
  // -----------------
  #context(contextKey) {
    const contexts = this.storedState.contexts;
    contexts[contextKey] ||= {
      config: {},
      items: [],
      fetchedAt: 0,
      error: null,
    };
    return contexts[contextKey];
  }

  /**
   * @param {string} contextKey
   * @returns {{items: object[], error: string | null, fetchedAt: number,
   *   loading: boolean}}
   */
  status(contextKey) {
    const context = this.#context(contextKey);
    return {
      items: context.items,
      error: context.error,
      fetchedAt: context.fetchedAt,
      loading: this.#inFlight.has(contextKey),
    };
  }

  /**
   * Persists what an integration learnt about its account, so it is not
   * looked up again on the next start.
   *
   * @param {nsZenIntegration} integration
   */
  saveConfig(integration) {
    this.#context(integration.contextKey).config = { ...integration.config };
    this.saveState();
  }

  /**
   * Whether the Essential shows how long until the next event.
   *
   * @param {string} contextKey
   * @returns {boolean}
   */
  isPillEnabled(contextKey) {
    return this.#context(contextKey).pill !== false;
  }

  setPillEnabled(contextKey, enabled) {
    this.#context(contextKey).pill = enabled;
    this.saveState();
    this.#notify(contextKey);
  }

  // Fetching
  // --------
  /**
   * Fetches the integration's items unless the cache is fresh.
   *
   * @param {nsZenIntegration} integration
   * @param {object} [options]
   * @param {boolean} [options.force] - Fetch even when the cache is fresh.
   * @returns {Promise<void>}
   */
  refresh(integration, { force = false } = {}) {
    const { contextKey } = integration;
    if (!this.isActive(integration)) {
      return Promise.resolve();
    }
    const context = this.#context(contextKey);
    if (
      !force &&
      !context.error &&
      Date.now() - context.fetchedAt < lazy.pollInterval
    ) {
      return Promise.resolve();
    }
    if (this.#inFlight.has(contextKey)) {
      return this.#inFlight.get(contextKey);
    }
    const promise = this.#fetch(integration, context).finally(() => {
      if (this.#inFlight.get(contextKey) === promise) {
        this.#inFlight.delete(contextKey);
      }
      this.saveState();
      this.#notify(contextKey);
    });
    this.#inFlight.set(contextKey, promise);
    this.#notify(contextKey);
    return promise;
  }

  async #fetch(integration, context) {
    const { contextKey } = integration;
    const generation = this.#generation(contextKey);
    const wanted = () =>
      generation === this.#generation(contextKey) && this.isActive(integration);
    try {
      const items = await integration.fetchItems();
      if (!wanted()) {
        return;
      }
      context.items = items;
      context.fetchedAt = Date.now();
      context.error = null;
    } catch (error) {
      if (!wanted()) {
        return;
      }
      if (error instanceof ZenIntegrationError) {
        context.error = error.code;
        if (error.code === "sign-in") {
          context.items = [];
        }
      } else {
        context.error = "failed";
        console.error(
          `ZenIntegrations: ${integration.contextKey} failed`,
          error
        );
      }
    }
  }

  async #poll({ onlyAlwaysOn = false } = {}) {
    const seen = new Set();
    for (const window of Services.wm.getEnumerator("navigator:browser")) {
      if (window.closed || !window.gBrowser) {
        continue;
      }
      for (const tab of window.gBrowser.tabs) {
        if (!this.isAnchorTab(tab)) {
          continue;
        }
        const integration = this.integrationFor(tab);
        if (
          !integration ||
          seen.has(integration.contextKey) ||
          (onlyAlwaysOn && !integration.constructor.alwaysOn)
        ) {
          continue;
        }
        seen.add(integration.contextKey);
        // Reading a folder again costs nothing, so the cache is never the
        // reason an always-on panel stays away.
        await this.refresh(integration, { force: onlyAlwaysOn });
      }
    }
  }

  /**
   * Shows an item in its tab, selecting the tab and switching space first.
   *
   * @param {nsZenIntegration} integration
   * @param {object} item
   * @param {MozTabbrowserTab} tab
   */
  async openItem(integration, item, tab) {
    await tab.documentGlobal.gZenWorkspaces.switchTabIfNeeded(tab);
    integration.open(item, tab);
  }

  #notify(contextKey) {
    Services.obs.notifyObservers(null, "zen-integrations-updated", contextKey);
  }
}

export const ZenIntegrationsManager = new nsZenIntegrationsManager();
