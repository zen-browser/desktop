// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * Arc-style split panel for the URL bar that replaces a new tab (Cmd+T).
 *
 * Left column: a guess at what you'll switch to next. Open tabs of the
 * current space and pages you recently had open in that space are ranked
 * together by ZenTabPredictor (habits learned from your tab switches,
 * recency and how often you go there), filtered as you type. Set
 * `zen.urlbar.split-newtab.history-scope` to "all" to mix in every page
 * from history instead. Right column: while the box is empty, tabs playing
 * something in the background (audio, or video in the mini player) from any
 * space, then Essentials in sidebar order, then the space's pinned tabs with
 * the ones you're most likely to want first (ranked like the left column);
 * search engine autocomplete (Google by default) once you type.
 *
 * Keys, only while the panel is shown:
 *   Down/Up     move through the selected column. Up from the text box with
 *               text typed opens AI search.
 *   Right/Left  switch columns. With nothing selected, Right only acts when
 *               the box is empty, so the text cursor keeps working.
 *   Enter       opens the selected row. With nothing selected Firefox handles
 *               it as before (go to the URL or search).
 *
 * The panel only shows while the URL bar has `zen-newtab` and the pref
 * `zen.urlbar.split-newtab` is on. Turning the pref off restores the stock
 * results list.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  SessionStore: "resource:///modules/sessionstore/SessionStore.sys.mjs",
  SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
  SearchSuggestionController:
    "moz-src:///toolkit/components/search/SearchSuggestionController.sys.mjs",
  DWELL_MS: "resource:///modules/ZenTabPredictor.sys.mjs",
  pageKey: "resource:///modules/ZenTabPredictor.sys.mjs",
  queryHistory: "resource:///modules/ZenTabPredictor.sys.mjs",
  rankCandidates: "resource:///modules/ZenTabPredictor.sys.mjs",
  siteKey: "resource:///modules/ZenTabPredictor.sys.mjs",
  zenTabHabits: "resource:///modules/ZenTabPredictor.sys.mjs",
});

const HTML_NS = "http://www.w3.org/1999/xhtml";

const PREF_ENABLED = "zen.urlbar.split-newtab";
const PREF_MAX_ROWS = "zen.urlbar.split-newtab.max-rows";
const PREF_AI_URL = "zen.urlbar.split-newtab.ai-url";
const PREF_SUGGEST_ENGINE = "zen.urlbar.split-newtab.suggest-engine";
const PREF_HISTORY = "zen.urlbar.split-newtab.history";
const PREF_HISTORY_DAYS = "zen.urlbar.split-newtab.history-days";
const PREF_HISTORY_SCOPE = "zen.urlbar.split-newtab.history-scope";

const SUGGEST_DEBOUNCE_MS = 100;

const LEFT = "left";
const RIGHT = "right";

export class nsZenSplitNewTab {
  #root = null;
  #columns = {};
  #active = false;
  #query = null;

  /** @type {{ left: object[], right: object[] }} */
  #items = { left: [], right: [] };
  #column = null;
  #index = -1;

  #suggestController = null;
  #suggestTimer = null;
  #suggestSeq = 0;
  #historySeq = 0;

  /** The last http(s) page you stayed on, for learning habits. */
  #settledURL = null;
  #dwellTimer = null;

  constructor() {
    XPCOMUtils.defineLazyPreferenceGetter(this, "enabled", PREF_ENABLED, true);
    XPCOMUtils.defineLazyPreferenceGetter(this, "maxRows", PREF_MAX_ROWS, 8);
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "aiURL",
      PREF_AI_URL,
      "https://www.google.com/search?udm=50&q=%s"
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "suggestEngineName",
      PREF_SUGGEST_ENGINE,
      "Google"
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "historyEnabled",
      PREF_HISTORY,
      true
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "historyDays",
      PREF_HISTORY_DAYS,
      14
    );
    XPCOMUtils.defineLazyPreferenceGetter(
      this,
      "historyScope",
      PREF_HISTORY_SCOPE,
      "space"
    );
  }

  init() {
    this.#build();

    new MutationObserver(() => this.#sync()).observe(gURLBar, {
      attributeFilter: ["zen-newtab"],
    });

    gURLBar.inputField.addEventListener(
      "keydown",
      event => this.#onKeyDown(event),
      true
    );
    gURLBar.inputField.addEventListener("input", () => this.#refresh());
    gURLBar.controller.addListener({
      onQueryStarted: () => this.#refresh(),
      onViewOpen: () => this.#sync(),
    });

    this.#initHabits();
  }

  // Section: learning

  /**
   * Learns "after site A you usually go to site B" from tab switches. A
   * switch only counts once you've stayed on the new tab for a moment, so
   * flicking through tabs records only where you ended up.
   */
  #initHabits() {
    if (lazy.PrivateBrowsingUtils.isWindowPrivate(window)) {
      return;
    }
    lazy.zenTabHabits
      .load()
      .then(() => this.#seedSpaceVisits())
      .catch(e => {
        console.error("Zen split new tab: could not load tab habits", e);
      });
    this.#settledURL = this.#tabURL(gBrowser.selectedTab);
    gBrowser.tabContainer.addEventListener("TabSelect", event =>
      this.#onTabSelect(event.target)
    );
    gBrowser.tabContainer.addEventListener("TabAttrModified", event => {
      if (event.detail.changed.includes("label")) {
        const tab = event.target;
        lazy.zenTabHabits.setVisitTitle(
          this.#spaceIdOf(tab),
          this.#tabURL(tab),
          tab.label
        );
      }
    });
    gBrowser.addTabsProgressListener({
      onLocationChange: (browser, webProgress, request, uri, flags) => {
        if (
          !webProgress.isTopLevel ||
          flags & Ci.nsIWebProgressListener.LOCATION_CHANGE_ERROR_PAGE
        ) {
          return;
        }
        this.#recordVisit(gBrowser.getTabForBrowser(browser));
      },
    });
  }

  /**
   * The space a tab belongs to, for the per-space page log. Essentials and
   * Glance previews belong to none: Essentials are on the right already.
   *
   * @param {MozTabbrowserTab} tab
   * @returns {string|null}
   */
  #spaceIdOf(tab) {
    if (
      !tab ||
      tab.hasAttribute("zen-essential") ||
      tab.hasAttribute("zen-glance-tab") ||
      tab.hasAttribute("zen-empty-tab")
    ) {
      return null;
    }
    return tab.getAttribute("zen-workspace-id") || null;
  }

  #recordVisit(tab) {
    const spaceId = this.#spaceIdOf(tab);
    if (spaceId) {
      lazy.zenTabHabits.recordVisit(spaceId, this.#tabURL(tab), {
        title: tab.label,
      });
    }
  }

  /**
   * The per-space log starts empty, so the first time it's used copy in the
   * pages your open tabs already went through (their back history too).
   * Runs once per profile, after the session is restored.
   */
  async #seedSpaceVisits() {
    if (lazy.zenTabHabits.seeded) {
      return;
    }
    await lazy.SessionStore.promiseAllWindowsRestored;
    if (lazy.zenTabHabits.seeded) {
      return;
    }
    const now = Date.now();
    for (const win of Services.wm.getEnumerator("navigator:browser")) {
      if (
        lazy.PrivateBrowsingUtils.isWindowPrivate(win) ||
        !win.gZenWorkspaces
      ) {
        continue;
      }
      for (const tab of win.gZenWorkspaces.allStoredTabs) {
        const spaceId = this.#spaceIdOf(tab);
        if (!spaceId) {
          continue;
        }
        let entries = [];
        let current = 0;
        try {
          const state = JSON.parse(lazy.SessionStore.getTabState(tab));
          entries = state.entries || [];
          current = (state.index || entries.length) - 1;
        } catch {
          continue;
        }
        const lastUsed = tab.lastAccessed || now;
        entries.forEach((entry, i) => {
          lazy.zenTabHabits.recordVisit(spaceId, entry.url, {
            title: entry.title,
            // Pages further back in the tab count as a bit older.
            now: lastUsed - Math.abs(current - i) * 60 * 1000,
            ifMissing: true,
          });
        });
      }
    }
    lazy.zenTabHabits.markSeeded();
  }

  #onTabSelect(tab) {
    clearTimeout(this.#dwellTimer);
    this.#dwellTimer = setTimeout(() => {
      this.#dwellTimer = null;
      if (tab.closing || gBrowser.selectedTab !== tab) {
        return;
      }
      const url = this.#tabURL(tab);
      if (!lazy.siteKey(url)) {
        return;
      }
      if (this.#settledURL) {
        lazy.zenTabHabits.record(this.#settledURL, url);
      }
      this.#settledURL = url;
      this.#recordVisit(tab);
    }, lazy.DWELL_MS);
  }

  #tabURL(tab) {
    return tab?.linkedBrowser?.currentURI?.spec || "";
  }

  // Section: lifecycle

  #sync(retries = 5) {
    const shouldShow = this.enabled && gURLBar.hasAttribute("zen-newtab");
    if (shouldShow == this.#active) {
      return;
    }
    if (shouldShow && !this.#ensureAttached()) {
      // Firefox builds the results view lazily, so it may not exist yet the
      // first time the URL bar opens. Try again on the next frames.
      if (retries > 0) {
        requestAnimationFrame(() => this.#sync(retries - 1));
      } else {
        console.error("Zen split new tab: .urlbarView-results not found");
      }
      return;
    }
    this.#active = shouldShow;
    if (shouldShow) {
      gURLBar.setAttribute("zen-split-newtab", "true");
      this.#query = null;
      this.#refresh();
    } else {
      gURLBar.removeAttribute("zen-split-newtab");
      this.#stopSuggestions();
      this.#items = { left: [], right: [] };
      this.#query = null;
      this.#select(null, -1);
    }
  }

  /** Puts the panel inside Firefox's results view once that exists. */
  #ensureAttached() {
    if (this.#root.isConnected) {
      return true;
    }
    // Sits right after Firefox's results list inside the `.urlbarView`
    // popover, so it opens, closes and gets styled with it.
    const results = gURLBar.querySelector(".urlbarView-results");
    if (!results) {
      return false;
    }
    results.after(this.#root);
    return true;
  }

  get #currentQuery() {
    return (gURLBar.value || "").trim();
  }

  #refresh() {
    if (!this.#active) {
      return;
    }
    const query = this.#currentQuery;
    if (query === this.#query) {
      return;
    }
    this.#query = query;
    this.#select(null, -1);

    const historyRows = this.#spaceHistoryRows();
    this.#items.left = this.#suggestedItems(query, historyRows);
    if (!this.#spaceScoped) {
      this.#loadHistory(query);
    }
    if (query) {
      this.#items.right = [];
      this.#scheduleSuggestions(query);
    } else {
      this.#stopSuggestions();
      this.#items.right = this.#emptyQueryRightItems(historyRows);
    }
    this.#render();
  }

  /**
   * The right column while the box is empty.
   *
   * @param {object[]} historyRows Rows from spaceVisits() or queryHistory().
   */
  #emptyQueryRightItems(historyRows) {
    return [...this.#playingTabs(), ...this.#pinnedTabs(historyRows)].slice(
      0,
      this.maxRows
    );
  }

  // Section: data

  #isUsableTab(tab) {
    return (
      tab &&
      !tab.closing &&
      !tab.hasAttribute("zen-empty-tab") &&
      !tab.hasAttribute("zen-glance-tab") &&
      tab !== gBrowser.selectedTab
    );
  }

  #inCurrentSpace(tab) {
    if (!gZenWorkspaces.workspaceEnabled) {
      return true;
    }
    if (tab.hasAttribute("zen-essential")) {
      // Essentials for other containers sit in a hidden section.
      return !tab.closest("[hidden]");
    }
    return (
      tab.getAttribute("zen-workspace-id") === gZenWorkspaces.activeWorkspace
    );
  }

  #spaceTabs() {
    return gZenWorkspaces.allStoredTabs.filter(
      tab => this.#isUsableTab(tab) && this.#inCurrentSpace(tab)
    );
  }

  #tabItem(tab) {
    const url = this.#tabURL(tab);
    return {
      kind: "tab",
      tab,
      playing: this.#playingState(tab),
      title: tab.label || url,
      url,
      displayURL: this.#displayURL(url),
      icon: tab.getAttribute("image") || "",
    };
  }

  #displayURL(url) {
    return url.replace(/^https?:\/\/(www\.)?/, "");
  }

  #tokens(query) {
    return query.toLowerCase().split(/\s+/).filter(Boolean);
  }

  /** Whether the left column only offers pages from the current space. */
  get #spaceScoped() {
    return this.historyScope !== "all" && gZenWorkspaces.workspaceEnabled;
  }

  /**
   * Pages you had open in the current space, or [] when that's off. Comes
   * from memory, so the first render can use it straight away.
   */
  #spaceHistoryRows() {
    if (!this.historyEnabled || !this.#spaceScoped) {
      return [];
    }
    return lazy.zenTabHabits.spaceVisits(gZenWorkspaces.activeWorkspace, {
      days: this.historyDays,
    });
  }

  /**
   * The left column: open tabs of the space plus pages from history,
   * best guess first. With an empty box pinned tabs, Essentials and playing
   * tabs are left out (they're on the right); once you type every tab in the space can
   * match. Pages that are already open never show up twice.
   *
   * @param {string} query
   * @param {object[]} historyRows Rows from queryHistory().
   */
  #suggestedItems(query, historyRows) {
    const spaceTabs = this.#spaceTabs();
    const tabs = query
      ? spaceTabs
      : spaceTabs.filter(
          tab =>
            !tab.pinned &&
            !tab.hasAttribute("zen-essential") &&
            !this.#playingState(tab)
        );
    const candidates = tabs.map(tab => ({
      ...this.#tabItem(tab),
      isOpen: true,
      lastUsed: tab.lastAccessed || 0,
      frecency: 0,
    }));

    const openByPage = new Map(
      candidates.map(item => [lazy.pageKey(item.url), item])
    );
    const skip = new Set(
      [...spaceTabs, gBrowser.selectedTab].map(tab =>
        lazy.pageKey(this.#tabURL(tab))
      )
    );
    for (const row of historyRows) {
      const key = lazy.pageKey(row.url);
      const openItem = openByPage.get(key);
      if (openItem) {
        openItem.frecency = Math.max(openItem.frecency, row.frecency);
        continue;
      }
      if (skip.has(key)) {
        continue;
      }
      skip.add(key);
      candidates.push({
        kind: "history",
        title: row.title || this.#displayURL(row.url),
        url: row.url,
        displayURL: this.#displayURL(row.url),
        icon: `page-icon:${row.url}`,
        isOpen: false,
        lastUsed: row.lastUsed,
        frecency: row.frecency,
      });
    }

    return lazy
      .rankCandidates(candidates, {
        habit: lazy.zenTabHabits.habitFrom(this.#tabURL(gBrowser.selectedTab)),
        tokens: this.#tokens(query),
      })
      .slice(0, this.maxRows);
  }

  /**
   * Fetches history for the query, then re-ranks the left column. Open tabs
   * are shown right away so the panel never waits on the database.
   *
   * @param {string} query
   */
  async #loadHistory(query) {
    const seq = ++this.#historySeq;
    if (!this.historyEnabled) {
      return;
    }
    try {
      const historyRows = await lazy.queryHistory({
        tokens: this.#tokens(query),
        days: this.historyDays,
        limit: query ? 30 : 60,
      });
      if (seq !== this.#historySeq || !this.#active || query !== this.#query) {
        return;
      }
      // With text typed the right column holds search suggestions, which
      // history doesn't change.
      const selected =
        this.#column === LEFT || (this.#column === RIGHT && !query)
          ? this.#items[this.#column][this.#index]
          : null;
      this.#items.left = this.#suggestedItems(query, historyRows);
      if (!query) {
        this.#items.right = this.#emptyQueryRightItems(historyRows);
      }
      if (selected) {
        // Keep the row you already moved to, wherever it ended up. Two pinned
        // tabs can share a URL, so look for the same tab first.
        const items = this.#items[this.#column];
        let index = selected.tab
          ? items.findIndex(item => item.tab === selected.tab)
          : -1;
        if (index < 0) {
          index = items.findIndex(item => item.url === selected.url);
        }
        this.#index =
          index >= 0 ? index : Math.min(this.#index, items.length - 1);
        if (this.#index < 0) {
          this.#column = null;
        }
      }
      this.#render();
    } catch (e) {
      console.error("Zen split new tab: history lookup failed", e);
    }
  }

  /**
   * "pip" while the tab's video is in the mini player, "audio" while it
   * makes sound, otherwise null.
   *
   * @param {MozTabbrowserTab} tab
   * @returns {"pip"|"audio"|null}
   */
  #playingState(tab) {
    if (tab.hasAttribute("pictureinpicture")) {
      return "pip";
    }
    if (tab.hasAttribute("soundplaying")) {
      return "audio";
    }
    return null;
  }

  /**
   * Background tabs playing audio or a mini-player video, from every space,
   * so you can jump back to what's playing. Mini-player tabs come first.
   */
  #playingTabs() {
    return gZenWorkspaces.allStoredTabs
      .filter(tab => this.#isUsableTab(tab) && this.#playingState(tab))
      .sort(
        (a, b) =>
          (this.#playingState(b) === "pip") - (this.#playingState(a) === "pip")
      )
      .slice(0, this.maxRows)
      .map(tab => this.#tabItem(tab));
  }

  /**
   * Essentials first, in sidebar order, then the space's pinned tabs (also
   * those in folders), the ones you're most likely to want first. Pinned tabs
   * that score the same keep their sidebar order. Tabs already listed as
   * playing are left out.
   *
   * @param {object[]} historyRows Rows from spaceVisits() or queryHistory().
   */
  #pinnedTabs(historyRows) {
    const tabs = this.#spaceTabs().filter(tab => !this.#playingState(tab));
    const essentials = tabs.filter(tab => tab.hasAttribute("zen-essential"));
    const frecencyByPage = new Map(
      historyRows.map(row => [lazy.pageKey(row.url), row.frecency])
    );
    const pinned = tabs
      .filter(tab => tab.pinned && !tab.hasAttribute("zen-essential"))
      .map(tab => {
        const item = this.#tabItem(tab);
        return {
          ...item,
          isOpen: true,
          lastUsed: tab.lastAccessed || 0,
          frecency: frecencyByPage.get(lazy.pageKey(item.url)) || 0,
        };
      });
    const ranked = lazy.rankCandidates(pinned, {
      habit: lazy.zenTabHabits.habitFrom(this.#tabURL(gBrowser.selectedTab)),
    });
    return [...essentials.map(tab => this.#tabItem(tab)), ...ranked].slice(
      0,
      this.maxRows
    );
  }

  #scheduleSuggestions(query) {
    clearTimeout(this.#suggestTimer);
    const seq = ++this.#suggestSeq;
    this.#suggestTimer = setTimeout(
      () => this.#fetchSuggestions(query, seq),
      SUGGEST_DEBOUNCE_MS
    );
  }

  #stopSuggestions() {
    clearTimeout(this.#suggestTimer);
    this.#suggestTimer = null;
    this.#suggestSeq++;
    this.#suggestController?.stop();
  }

  async #suggestEngine() {
    await lazy.SearchService.init();
    const engine = lazy.SearchService.getEngineByName(this.suggestEngineName);
    return engine || lazy.SearchService.defaultEngine;
  }

  async #fetchSuggestions(query, seq) {
    if (!Services.prefs.getBoolPref("browser.search.suggest.enabled", true)) {
      return;
    }
    try {
      const engine = await this.#suggestEngine();
      if (!engine) {
        return;
      }
      this.#suggestController ??= new lazy.SearchSuggestionController();
      const results = await this.#suggestController.fetch({
        searchString: query,
        inPrivateBrowsing: lazy.PrivateBrowsingUtils.isWindowPrivate(window),
        engine,
        maxLocalResults: 0,
        maxRemoteResults: this.maxRows,
        dedupeRemoteAndLocal: false,
      });
      if (seq !== this.#suggestSeq || !this.#active) {
        return;
      }
      this.#items.right = (results?.remote || [])
        .map(entry => entry.value)
        .filter(Boolean)
        .slice(0, this.maxRows)
        .map(value => ({ kind: "suggestion", title: value, engine }));
      if (this.#column === RIGHT) {
        this.#index = Math.min(this.#index, this.#items.right.length - 1);
        if (this.#index < 0) {
          this.#column = null;
        }
      }
      this.#render();
    } catch (e) {
      console.error("Zen split new tab: suggestions failed", e);
    }
  }

  // Section: keys

  #onKeyDown(event) {
    if (!this.#active || event.isComposing) {
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    let handled = false;
    switch (event.key) {
      case "ArrowDown":
        handled = this.#moveDown();
        break;
      case "ArrowUp":
        handled = this.#moveUp();
        break;
      case "ArrowRight":
        handled = this.#moveRight();
        break;
      case "ArrowLeft":
        handled = this.#moveLeft();
        break;
      case "Enter":
        if (this.#column) {
          this.#activate(this.#items[this.#column][this.#index]);
          handled = true;
        }
        break;
    }
    if (handled) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }

  #moveDown() {
    if (!this.#column) {
      if (this.#items.left.length) {
        this.#select(LEFT, 0);
      } else if (this.#items.right.length) {
        this.#select(RIGHT, 0);
      }
      return true;
    }
    const count = this.#items[this.#column].length;
    this.#select(this.#column, Math.min(this.#index + 1, count - 1));
    return true;
  }

  #moveUp() {
    if (!this.#column) {
      if (this.#currentQuery) {
        this.#openAISearch(this.#currentQuery);
      }
      return true;
    }
    if (this.#index <= 0) {
      this.#select(null, -1);
    } else {
      this.#select(this.#column, this.#index - 1);
    }
    return true;
  }

  #moveRight() {
    if (this.#column === RIGHT) {
      return true;
    }
    if (!this.#column && this.#currentQuery) {
      // Let the caret move (and accept inline autofill) while typing.
      return false;
    }
    if (this.#items.right.length) {
      const index = this.#column ? this.#index : 0;
      this.#select(RIGHT, Math.min(index, this.#items.right.length - 1));
    }
    return true;
  }

  #moveLeft() {
    if (!this.#column) {
      return false;
    }
    if (this.#column === RIGHT && this.#items.left.length) {
      this.#select(LEFT, Math.min(this.#index, this.#items.left.length - 1));
    }
    return true;
  }

  // Section: actions

  #closeSession() {
    if (gURLBar._zenHandleUrlbarClose) {
      gURLBar._zenHandleUrlbarClose(true, true);
    }
  }

  #activate(item) {
    if (!item) {
      return;
    }
    if (item.kind === "tab") {
      if (item.tab.closing) {
        return;
      }
      this.#closeSession();
      gZenWorkspaces.switchTabIfNeeded(item.tab);
      return;
    }
    if (item.kind === "history") {
      // It may have been opened since the panel was drawn.
      const key = lazy.pageKey(item.url);
      const openTab = this.#spaceTabs().find(
        tab => lazy.pageKey(this.#tabURL(tab)) === key
      );
      if (openTab) {
        this.#closeSession();
        gZenWorkspaces.switchTabIfNeeded(openTab);
      } else {
        this.#openURL(item.url);
      }
      return;
    }
    if (item.kind === "suggestion") {
      const url = item.engine.getSubmission(item.title).uri.spec;
      this.#openURL(url);
    }
  }

  #openAISearch(query) {
    const template = this.aiURL;
    if (!template.includes("%s")) {
      console.error(`Zen split new tab: ${PREF_AI_URL} has no %s`);
      return;
    }
    this.#openURL(template.replace("%s", encodeURIComponent(query)));
  }

  #openURL(url) {
    this.#closeSession();
    window.openTrustedLinkIn(url, "tab");
  }

  // Section: view

  #el(tag, className) {
    const el = document.createElementNS(HTML_NS, tag);
    if (className) {
      el.className = className;
    }
    return el;
  }

  #build() {
    this.#root = this.#el("div");
    this.#root.id = "zen-split-newtab";

    for (const side of [LEFT, RIGHT]) {
      const column = this.#el("div", "zen-split-newtab-column");
      column.dataset.column = side;
      const heading = this.#el("div", "zen-split-newtab-heading");
      const list = this.#el("div", "zen-split-newtab-list");
      list.setAttribute("role", "listbox");
      column.append(heading, list);
      this.#root.append(column);
      this.#columns[side] = { heading, list };
    }

    // Keep focus in the text box when clicking a row.
    this.#root.addEventListener("mousedown", event => event.preventDefault());
    this.#root.addEventListener("click", event => {
      const row = event.target.closest(".zen-split-newtab-row");
      if (row) {
        this.#activate(this.#items[row.dataset.column][row.dataset.index]);
      }
    });
    this.#root.addEventListener("mousemove", event => {
      const row = event.target.closest(".zen-split-newtab-row");
      if (row) {
        this.#select(row.dataset.column, Number(row.dataset.index));
      }
    });

    this.#ensureAttached();
  }

  #headingFor(side) {
    if (side === LEFT) {
      return this.#query ? "Matching" : "Suggested";
    }
    if (this.#query) {
      return this.suggestEngineName;
    }
    return this.#items.right.some(item => item.playing)
      ? "Playing & pinned"
      : "Pinned";
  }

  #emptyTextFor(side) {
    if (side === LEFT) {
      return this.#query ? "No matching tabs" : "Nothing to suggest yet";
    }
    return this.#query ? "" : "No pinned tabs";
  }

  #render() {
    for (const side of [LEFT, RIGHT]) {
      const { heading, list } = this.#columns[side];
      heading.textContent = this.#headingFor(side);
      if (side === RIGHT && this.#query) {
        const hint = this.#el("span", "zen-split-newtab-hint");
        hint.textContent = "↑ AI Mode";
        heading.append(hint);
      }

      const rows = this.#items[side].map((item, index) => {
        const row = this.#el("div", "zen-split-newtab-row");
        row.setAttribute("role", "option");
        row.dataset.column = side;
        row.dataset.index = index;
        row.dataset.kind = item.kind;
        if (item.playing) {
          row.dataset.playing = item.playing;
          row.title =
            item.playing === "pip" ? "Playing in mini player" : "Playing";
        }

        const icon = this.#el("img", "zen-split-newtab-icon");
        if (item.icon) {
          icon.src = item.icon;
        }
        const title = this.#el("span", "zen-split-newtab-title");
        title.textContent = item.title;
        row.append(icon, title);
        if (item.displayURL) {
          const url = this.#el("span", "zen-split-newtab-url");
          url.textContent = item.displayURL;
          row.append(url);
        }
        return row;
      });

      if (!rows.length && this.#emptyTextFor(side)) {
        const empty = this.#el("div", "zen-split-newtab-empty");
        empty.textContent = this.#emptyTextFor(side);
        rows.push(empty);
      }
      list.replaceChildren(...rows);
    }
    this.#paintSelection();
  }

  #select(column, index) {
    this.#column = column;
    this.#index = column ? index : -1;
    this.#paintSelection();
  }

  #paintSelection() {
    if (!this.#root) {
      return;
    }
    for (const row of this.#root.querySelectorAll(".zen-split-newtab-row")) {
      const selected =
        row.dataset.column === this.#column &&
        Number(row.dataset.index) === this.#index;
      row.toggleAttribute("selected", selected);
      row.setAttribute("aria-selected", selected);
      if (selected) {
        row.scrollIntoView({ block: "nearest" });
      }
    }
    this.#root.toggleAttribute("has-selection", !!this.#column);
  }
}
