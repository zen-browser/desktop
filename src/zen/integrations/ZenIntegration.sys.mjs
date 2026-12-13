// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  fetchWithContainer: "resource:///modules/ZenContainerFetch.sys.mjs",
});

/**
 * Thrown by an integration when it cannot produce items. The code decides
 * what the panel shows and offers.
 */
export class ZenIntegrationError extends Error {
  /**
   * @param {"sign-in" | "failed"} code
   *   "sign-in": the site has no session in this container; the cached
   *   items are dropped.
   *   "failed": the request or parsing failed, the cached items stay.
   * @param {string} [message]
   */
  constructor(code, message = code) {
    super(message);
    this.name = "ZenIntegrationError";
    this.code = code;
  }
}

/**
 * Base class for an integration.
 *
 * Subclasses set the static `type` and `kind`, decide which URLs they handle
 * in `matches()`, and implement `fetchItems()`.
 */
export class nsZenIntegration {
  static type = "";

  /** What the items are, which picks how the panel renders them. */
  static kind = "events";

  /**
   * An integration that only shows what another feature fetched. No prompt
   * to enable it, no settings, no options menu.
   */
  static alwaysOn = false;

  /**
   * @param {nsIURI} _uri - The tab's pinned or current URL.
   * @returns {boolean} Whether this provider handles the tab.
   */
  static matches(_uri) {
    return false;
  }

  /**
   * Distinguishes accounts that share a container, for example Google's
   * `/u/1/` slot. The host is a safe default.
   *
   * @param {nsIURI} uri
   * @returns {string}
   */
  static scope(uri) {
    return uri.host;
  }

  /**
   * @param {MozTabbrowserTab} _tab - A pinned tab or Essential whose URL
   *   this provider matches.
   * @returns {boolean} Whether the tab gets a preview.
   */
  static anchorsTab(_tab) {
    return true;
  }

  static contextKey(uri, userContextId) {
    return `${this.type}:${userContextId}:${this.scope(uri)}`;
  }

  constructor({ manager, contextKey, userContextId, uri, config = {} }) {
    this.manager = manager;
    this.contextKey = contextKey;
    this.userContextId = userContextId;
    this.uri = uri;
    this.config = { ...config };
  }

  get type() {
    return this.constructor.type;
  }

  get kind() {
    return this.constructor.kind;
  }

  get scope() {
    return this.constructor.scope(this.uri);
  }

  /** The service's name, for the panel's messages. */
  get displayName() {
    return this.uri.host;
  }

  /** The service's icon, shown when the panel first asks to enable it. */
  get iconURL() {
    return null;
  }

  /**
   * @returns {Promise<object[]>} The items to show, newest or soonest first.
   * @throws {ZenIntegrationError}
   */
  async fetchItems() {
    throw new Error("Unimplemented");
  }

  /**
   * The span an events integration covers.
   *
   * @returns {{start: number, end: number, hours: number}}
   */
  get eventsWindow() {
    const hours = 7;
    const start = new Date();
    start.setMinutes(0, 0, 0);
    start.setHours(start.getHours() - 1);
    return {
      start: start.getTime(),
      end: start.getTime() + hours * 60 * 60 * 1000,
      hours,
    };
  }

  /** The page to load in the tab when it has to be brought back on site. */
  get homeUrl() {
    return `${this.uri.prePath}/`;
  }

  /** The page that starts a new message or event, or null for none. */
  get composeUrl() {
    return null;
  }

  /**
   * @param {object} _item
   * @returns {string | null} The page that opens the item in the tab.
   */
  itemUrl(_item) {
    return null;
  }

  /**
   * Opens an item inside its tab, which is already selected and loading if
   * it was lazy. An item with its own `url`, like the compose page, opens
   * that.
   *
   * @param {object} item
   * @param {MozTabbrowserTab} tab
   */
  open(item, tab) {
    const url = item.url || this.itemUrl(item);
    if (url) {
      this.loadInTab(tab, url);
    }
  }

  loadInTab(tab, url) {
    tab.linkedBrowser.fixupAndLoadURIString(url, {
      triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
    });
  }

  /**
   * Fetches a page with the cookies of this integration's container.
   *
   * @param {string} url
   * @param {object} [options]
   * @param {number} [options.maxContentLength]
   * @param {number} [options.timeout]
   * @param {string} [options.body] - A request body, which makes it a POST.
   * @param {Record<string, string>} [options.headers]
   * @returns {Promise<{status: number|null, text: string, finalUrl: string}>}
   */
  fetch(
    url,
    { maxContentLength = 2 * 1024 * 1024, timeout = 15000, body, headers } = {}
  ) {
    return lazy.fetchWithContainer(url, {
      userContextId: this.userContextId,
      maxContentLength,
      timeout,
      body,
      headers,
    });
  }
}
