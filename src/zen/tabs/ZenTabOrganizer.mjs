// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenDOMOperatedFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

const MIN_GROUP_SIZE = 2;
const GROUP_SELECTOR = "tab-group:not([split-view-group])";

/**
 * Groups the open tabs of a space by site, using Firefox's tab groups. Folders
 * only hold pinned tabs, and organizing must not pin anything.
 */
class nsZenTabOrganizer extends nsZenDOMOperatedFeature {
  #undoState = null;

  init() {
    const tabs = document.getElementById("tabbrowser-tabs");
    tabs.addEventListener("contextmenu", event => {
      const group = event.target.closest(
        ".tab-group-label-container"
      )?.parentElement;
      if (group?.matches(GROUP_SELECTOR)) {
        event.preventDefault();
        event.stopPropagation();
        gBrowser.tabGroupMenu.openEditModal(group);
      }
    });
  }

  get #container() {
    return gZenWorkspaces.activeWorkspaceElement.tabsContainer;
  }

  /** Unpinned tabs of the active space that are in no group or split view. */
  get #looseTabs() {
    return [...this.#container.children].filter(
      node =>
        gBrowser.isTab(node) &&
        !node.pinned &&
        !node.closing &&
        !node.hasAttribute("zen-empty-tab") &&
        !node.hasAttribute("zen-glance-tab")
    );
  }

  get #groups() {
    return [...this.#container.children].filter(
      node => node.matches(GROUP_SELECTOR) && node.tabs.length
    );
  }

  /**
   * @param {MozTabbrowserTab} tab
   * @returns {string|null} The site a tab is on, null for anything that is not
   *   a web page.
   */
  #siteOf(tab) {
    const uri = tab.linkedBrowser.currentURI;
    if (!uri.schemeIs("http") && !uri.schemeIs("https")) {
      return null;
    }
    try {
      return Services.eTLD.getBaseDomain(uri);
    } catch {
      // IP addresses and hosts such as localhost have no base domain.
      return uri.host;
    }
  }

  /**
   * Moves every site with several loose tabs into a group. A site that has a
   * group already joins it, and tabs that are alone on their site stay loose.
   */
  organize() {
    const existing = new Map();
    for (const group of this.#groups) {
      const sites = new Set(group.tabs.map(tab => this.#siteOf(tab)));
      const [site] = sites;
      if (sites.size === 1 && site && !existing.has(site)) {
        existing.set(site, group);
      }
    }

    const bySite = Map.groupBy(this.#looseTabs, tab => this.#siteOf(tab));
    bySite.delete(null);
    const moves = [...bySite].filter(
      ([site, tabs]) => existing.has(site) || tabs.length >= MIN_GROUP_SIZE
    );
    if (!moves.length) {
      gZenUIManager.showToast("zen-organize-tabs-nothing-toast");
      return;
    }

    this.#undoState = {
      space: gZenWorkspaces.activeWorkspace,
      nodes: [...this.#container.children],
      moved: moves.flatMap(([, tabs]) => tabs),
    };
    // addTabGroup() draws its default id from the clock and a random number
    // below 100, which is not unique enough for groups made in one go.
    const now = Date.now();
    for (const [index, [site, tabs]] of moves.entries()) {
      if (existing.has(site)) {
        existing.get(site).addTabs(tabs);
      } else {
        gBrowser.addTabGroup(tabs, {
          id: `${now}-${index}`,
          label: site,
          insertBefore: this.#container.lastElementChild,
        });
      }
    }

    gZenUIManager.showToast("zen-organize-tabs-toast", {
      l10nArgs: {
        tabs: this.#undoState.moved.length,
        groups: moves.length,
      },
      button: {
        id: "zen-organize-tabs-undo",
        command: () => this.undo(),
      },
    });
  }

  /** Puts the tabs the last organize() moved back where they were. */
  undo() {
    const state = this.#undoState;
    this.#undoState = null;
    if (!state || state.space !== gZenWorkspaces.activeWorkspace) {
      return;
    }
    const container = this.#container;
    const moved = new Set(state.moved);
    let previous = null;
    for (const node of state.nodes) {
      if (moved.has(node) && node.isConnected && !node.pinned) {
        gBrowser.zenHandleTabMove(node, () =>
          previous ? previous.after(node) : container.prepend(node)
        );
      }
      if (node.parentElement === container) {
        previous = node;
      }
    }
  }
}

window.gZenTabOrganizer = new nsZenTabOrganizer();
