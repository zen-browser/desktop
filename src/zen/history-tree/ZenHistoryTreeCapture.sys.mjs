// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { ZenUIComponent } from "resource:///modules/zen/ui/ZenUIComponent.sys.mjs";
import { registerAboutHistoryTree } from "resource:///modules/zen/historytree/AboutHistoryTree.sys.mjs";
import {
  EDGE_TYPES,
  ZenHistoryTreeStore,
} from "resource:///modules/zen/historytree/ZenHistoryTreeStore.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  SessionStore:
    "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "enabled",
  "zen.history-tree.enabled",
  true
);

const RECORDED_SCHEMES = new Set(["http", "https", "file"]);

// Tab numbers are only used to tell tabs apart inside one session.
let gNextTabId = 1;

/**
 * Per-window recorder for the history tree.
 *
 * Each tab remembers the node of the page it currently shows. A navigation
 * in the tab adds a child of that node. A page loaded in a tab that has no
 * node yet hangs off wherever the tab came from (the tab you were on when
 * you pressed Cmd+T, the tab that opened it, ...). Switching between two
 * tabs that both show a page adds a switch edge between their nodes.
 */
export class ZenHistoryTreeCapture extends ZenUIComponent {
  /** @type {WeakMap<MozTabbrowserTab, object>} */
  #tabs = new WeakMap();
  #ready = false;

  init() {
    // The page works in every window, private ones included; only recording
    // is skipped there.
    registerAboutHistoryTree();
    if (lazy.PrivateBrowsingUtils.isWindowPrivate(this.window)) {
      return;
    }
    ZenHistoryTreeStore.init();
    this.addEventListener("TabOpen");
    this.addEventListener("TabSelect");
    this.addEventListener("SSTabRestoring");
    this.listenBrowserTabsProgress();
    // Tabs that session restore creates at startup are not "new tabs".
    try {
      lazy.SessionStore.promiseAllWindowsRestored.then(() => {
        this.#ready = true;
      });
    } catch (e) {
      // Never let a missing module stop recording altogether.
      console.error("ZenHistoryTree: could not wait for session restore", e);
      this.#ready = true;
    }
  }

  #stateFor(tab) {
    let state = this.#tabs.get(tab);
    if (!state) {
      state = {
        tabId: gNextTabId++,
        node: null,
        url: null,
        pending: null,
        historyIndex: -1,
        historyCount: -1,
      };
      this.#tabs.set(tab, state);
    }
    return state;
  }

  #spaceOf(tab) {
    return (
      tab?.getAttribute("zen-workspace-id") ||
      this.window.gZenWorkspaces?.activeWorkspace ||
      ""
    );
  }

  get #isNewTabUrlbarOpen() {
    return !!this.window.gURLBar?.hasAttribute("zen-newtab");
  }

  /**
   * The node a tab "stands for" when we leave it: its page, or for a blank
   * new tab, the page we were on when it was opened.
   *
   * @param {object} state The tab's recorder state.
   * @returns {number|null} The node id, if any.
   */
  #originNodeOf(state) {
    return state?.node ?? state?.pending?.from ?? null;
  }

  // --- tab events -----------------------------------------------------------

  on_TabOpen(event) {
    if (!lazy.enabled || !this.#ready) {
      return;
    }
    const tab = event.target;
    const state = this.#stateFor(tab);
    const { gBrowser } = this.window;
    const opener = tab.openerTab;
    let type = EDGE_TYPES.NEW_TAB;
    let fromTab = gBrowser.selectedTab;
    if (tab.hasAttribute("zen-glance-tab")) {
      type = EDGE_TYPES.GLANCE;
    } else if (opener && !this.#isNewTabUrlbarOpen) {
      type = EDGE_TYPES.OPENED;
      fromTab = opener;
    }
    const fromState =
      fromTab && fromTab !== tab ? this.#tabs.get(fromTab) : null;
    state.pending = { type, from: this.#originNodeOf(fromState) };
  }

  on_SSTabRestoring(event) {
    const state = this.#stateFor(event.target);
    if (!state.node) {
      state.pending = { type: EDGE_TYPES.RESTORE, from: null };
    }
  }

  on_TabSelect(event) {
    if (!lazy.enabled) {
      return;
    }
    const tab = event.target;
    const previousTab = event.detail?.previousTab;
    if (!previousTab || previousTab === tab) {
      return;
    }
    const fromState = this.#tabs.get(previousTab);
    const from = this.#originNodeOf(fromState);
    if (!from) {
      return;
    }

    let type = EDGE_TYPES.SWITCH;
    if (previousTab.closing) {
      type = EDGE_TYPES.CLOSE_SWITCH;
    } else if (this.#spaceOf(previousTab) !== this.#spaceOf(tab)) {
      type = EDGE_TYPES.SPACE_SWITCH;
    } else if (
      this.#isNewTabUrlbarOpen ||
      (!fromState.node && fromState.pending?.type === EDGE_TYPES.NEW_TAB)
    ) {
      // Cmd+T, then picked another tab instead of going somewhere new.
      type = EDGE_TYPES.NEWTAB_SWITCH;
    }

    const state = this.#stateFor(tab);
    if (state.node) {
      ZenHistoryTreeStore.recordEdge({
        spaceId: this.#spaceOf(tab),
        from,
        to: state.node,
        type,
      });
    } else if (!state.pending || state.pending.type === EDGE_TYPES.RESTORE) {
      // The tab hasn't shown a page yet (a lazily restored tab, say): its
      // first page hangs off the tab we came from.
      state.pending = { type, from };
    }
  }

  // --- navigation -------------------------------------------------------------

  /**
   * @param {MozBrowser} aBrowser
   * @param {nsIWebProgress} aWebProgress
   * @param {nsIRequest} aRequest
   * @param {nsIURI} aLocation
   * @param {number} aFlags
   */
  onLocationChange(aBrowser, aWebProgress, aRequest, aLocation, aFlags) {
    if (!lazy.enabled || !aWebProgress?.isTopLevel || !aLocation) {
      return;
    }
    const wpl = Ci.nsIWebProgressListener;
    if (
      aFlags & wpl.LOCATION_CHANGE_ERROR_PAGE ||
      !RECORDED_SCHEMES.has(aLocation.scheme)
    ) {
      return;
    }
    const tab = this.window.gBrowser.getTabForBrowser(aBrowser);
    if (!tab) {
      return;
    }
    const state = this.#stateFor(tab);
    const url = aLocation.spec;
    const isReload = !!(aFlags & wpl.LOCATION_CHANGE_RELOAD);
    if (url === state.url && !isReload) {
      return;
    }

    const history = this.#sessionHistoryOf(aBrowser);
    let parent;
    let edgeType;
    if (state.node) {
      parent = state.node;
      if (isReload) {
        edgeType = EDGE_TYPES.RELOAD;
      } else if (aFlags & wpl.LOCATION_CHANGE_SAME_DOCUMENT) {
        edgeType = EDGE_TYPES.IN_PAGE;
      } else if (history && history.index < state.historyIndex) {
        edgeType = EDGE_TYPES.BACK;
      } else if (
        history &&
        history.index > state.historyIndex &&
        history.count === state.historyCount
      ) {
        edgeType = EDGE_TYPES.FORWARD;
      } else {
        // Places upgrades this to "typed" or "bookmark" when it knows better.
        edgeType = EDGE_TYPES.LINK;
      }
    } else {
      const spaceId = this.#spaceOf(tab);
      edgeType = state.pending?.type ?? EDGE_TYPES.RESTORE;
      parent =
        state.pending?.from ?? ZenHistoryTreeStore.getSessionRoot(spaceId);
    }

    state.node = ZenHistoryTreeStore.recordVisit({
      spaceId: this.#spaceOf(tab),
      tabId: state.tabId,
      url,
      parent,
      edgeType,
    });
    state.url = url;
    state.pending = null;
    if (history) {
      state.historyIndex = history.index;
      state.historyCount = history.count;
    }
  }

  #sessionHistoryOf(aBrowser) {
    try {
      const sessionHistory = aBrowser.browsingContext?.sessionHistory;
      if (!sessionHistory) {
        return null;
      }
      return { index: sessionHistory.index, count: sessionHistory.count };
    } catch {
      return null;
    }
  }
}
