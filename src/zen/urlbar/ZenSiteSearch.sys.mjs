/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
});

const SEARCH_TERMS_PLACEHOLDER = "{searchTerms}";

/**
 * @typedef {object} ZenSite
 * @property {string} id - Stays the same when the dump is updated.
 * @property {string} name - Shown as is, in every language.
 * @property {string[]} domains - Hosts without a leading "www.".
 * @property {string[]} keywords - Typing one of them offers the search.
 * @property {string} searchUrl - Holds "{searchTerms}" where the query goes.
 * @property {string} color - "#rrggbb".
 */

/**
 * @typedef {object} ZenSearchEngineMatch
 * @property {string} engineName - An installed search engine.
 */

function isValidSite(site) {
  if (
    typeof site?.id != "string" ||
    typeof site.name != "string" ||
    typeof site.searchUrl != "string" ||
    !site.searchUrl.includes(SEARCH_TERMS_PLACEHOLDER) ||
    !/^#[0-9a-f]{6}$/i.test(site.color) ||
    !Array.isArray(site.domains) ||
    !Array.isArray(site.keywords)
  ) {
    return false;
  }
  return URL.parse(site.searchUrl)?.protocol == "https:";
}

function normalizeDomain(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

class nsZenSiteSearch {
  #byId = null;
  #byKeyword = new Map();
  #byDomain = new Map();

  #enginesWatched = false;
  #engineByKeyword = new Map();
  #engineByDomain = new Map();

  QueryInterface = ChromeUtils.generateQI([
    "nsIObserver",
    "nsISupportsWeakReference",
  ]);

  observe() {
    this.#refreshEngines();
  }

  #watchEngines() {
    if (this.#enginesWatched) {
      return;
    }
    this.#enginesWatched = true;
    Services.obs.addObserver(this, "browser-search-engine-modified", true);
    this.#refreshEngines();
  }

  async #refreshEngines() {
    const byKeyword = new Map();
    const byDomain = new Map();
    for (const engine of await lazy.SearchService.getVisibleEngines()) {
      if (engine.hideOneOffButton) {
        continue;
      }
      const match = { engineName: engine.name };
      for (const keyword of [engine.name, ...engine.aliases]) {
        byKeyword.set(keyword.toLowerCase(), match);
      }
      byDomain.set(normalizeDomain(engine.searchUrlDomain), match);
    }
    this.#engineByKeyword = byKeyword;
    this.#engineByDomain = byDomain;
  }

  #ensureLoaded() {
    if (this.#byId) {
      return;
    }
    this.#byId = new Map();
    let sites = [];
    try {
      sites = JSON.parse(
        Cu.readUTF8URI(
          Services.io.newURI(
            "resource:///modules/zen/urlbar/ZenSiteSearchDump.json"
          )
        )
      ).sites;
    } catch (e) {
      console.error("Could not read the site search dump:", e);
    }
    for (const site of sites) {
      if (!isValidSite(site) || this.#byId.has(site.id)) {
        continue;
      }
      this.#byId.set(site.id, site);
      for (const keyword of site.keywords) {
        this.#byKeyword.set(String(keyword).toLowerCase(), site);
      }
      for (const domain of site.domains) {
        this.#byDomain.set(normalizeDomain(String(domain)), site);
      }
    }
  }

  /**
   * @param {string} id
   * @returns {?ZenSite}
   */
  getById(id) {
    this.#ensureLoaded();
    return this.#byId.get(id) ?? null;
  }

  /**
   * Finds the site the URL bar is pointing at.
   *
   * @param {string} typed - What the user typed.
   * @param {string} value - What the URL bar shows.
   * @returns {?(ZenSite|ZenSearchEngineMatch)}
   */
  match(typed, value) {
    this.#ensureLoaded();
    this.#watchEngines();
    const keyword = typed.trim().toLowerCase();
    const domain = normalizeDomain(value);
    return (
      this.#byKeyword.get(keyword) ??
      this.#byDomain.get(domain) ??
      this.#engineByKeyword.get(keyword) ??
      this.#engineByDomain.get(domain) ??
      null
    );
  }

  /**
   * @param {ZenSite} site
   * @param {string} query
   * @returns {string} The results page for the query, or the site itself when
   *   there is no query.
   */
  urlFor(site, query) {
    query = query.trim();
    if (!query) {
      return new URL(site.searchUrl).origin + "/";
    }
    return site.searchUrl.replace(
      SEARCH_TERMS_PLACEHOLDER,
      encodeURIComponent(query)
    );
  }
}

export const ZenSiteSearch = new nsZenSiteSearch();
