/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { nsZenDOMOperatedFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

const lazy = {};

ChromeUtils.defineLazyPreferenceGetter(
  lazy,
  "closeDuplicates",
  "zen.tidy.close-duplicates",
  true
);

const MIN_TABS_TO_TIDY = 3;
const MIN_TABS_PER_SECTION = 2;
const MAX_SECTIONS = 10;
const MAX_LABEL_LENGTH = 28;
const GROUP_ATTR = "zen-tidy-group";
const HEADER_ATTR = "zen-tidy-header";
const GROUP_KEY = "zenTidyGroup";

/**
 * Offline Arc-style Tidy for Zen spaces.
 *
 * Sorts unpinned tabs into domain sections with lightweight headings.
 * Tabs stay unpinned and are never moved into folders. v1 is domain-only:
 * no local models and no keyword heuristics.
 */
class nsZenTidyTabs extends nsZenDOMOperatedFeature {
  #busy = false;
  #applying = false;

  init() {
    gZenWorkspaces.promiseInitialized.then(() => {
      this.#restoreGroups();
      this.#watchTabs();
      this.#refreshHeaders();
    });
  }

  async tidy(workspaceId = gZenWorkspaces.activeWorkspace) {
    if (this.#busy) {
      return;
    }

    this.#busy = true;
    this.#setButtonBusy(workspaceId, true);
    try {
      if (lazy.closeDuplicates) {
        this.#closeDuplicates(workspaceId);
      }

      const tabs = this.#candidateTabs(workspaceId);
      if (tabs.length < MIN_TABS_TO_TIDY) {
        gZenUIManager.showToast("zen-tidy-tabs-nothing-toast");
        return;
      }

      const groups = this.#sanitise(this.#groupByDomain(tabs), tabs);
      if (!groups.length) {
        gZenUIManager.showToast("zen-tidy-tabs-nothing-toast");
        return;
      }

      const moved = this.#apply(groups, workspaceId);
      gZenUIManager.showToast("zen-tidy-tabs-toast", {
        l10nArgs: { tabs: moved, sections: groups.length },
      });
    } catch (e) {
      console.error("Zen Tidy failed.", e);
    } finally {
      this.#busy = false;
      this.#setButtonBusy(workspaceId, false);
    }
  }

  #candidateTabs(workspaceId) {
    return Array.from(gZenWorkspaces.allStoredTabs).filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === workspaceId &&
        tab.visible &&
        !tab.pinned &&
        !tab.group &&
        !tab.hasAttribute("zen-essential") &&
        !tab.hasAttribute("zen-empty-tab") &&
        !tab.hasAttribute("zen-glance-tab") &&
        !tab.hasAttribute("glance-id") &&
        this.#isWebUrl(this.#urlOf(tab))
    );
  }

  #urlOf(tab) {
    return tab.linkedBrowser?.currentURI?.spec ?? "";
  }

  #isWebUrl(spec) {
    return spec.startsWith("http://") || spec.startsWith("https://");
  }

  #siteOf(tab) {
    try {
      return Services.eTLD.getBaseDomain(tab.linkedBrowser.currentURI);
    } catch {
      try {
        return new URL(this.#urlOf(tab)).hostname.replace(/^www\./, "");
      } catch {
        return "";
      }
    }
  }

  #closeDuplicates(workspaceId) {
    const seen = new Map();
    const toClose = [];
    for (const tab of this.#candidateTabs(workspaceId)) {
      const key = this.#urlOf(tab).split("#")[0];
      const existing = seen.get(key);
      if (!existing) {
        seen.set(key, tab);
      } else if (tab.selected) {
        toClose.push(existing);
        seen.set(key, tab);
      } else {
        toClose.push(tab);
      }
    }
    if (toClose.length) {
      gBrowser.removeTabs(toClose, { closeWindowWithLastTab: false });
    }
  }

  #groupByDomain(tabs) {
    const bySite = new Map();
    for (const tab of tabs) {
      const site = this.#siteOf(tab);
      if (!site) {
        continue;
      }
      if (!bySite.has(site)) {
        bySite.set(site, []);
      }
      bySite.get(site).push(tab);
    }

    const groups = [];
    for (const [site, siteTabs] of bySite) {
      if (siteTabs.length >= MIN_TABS_PER_SECTION) {
        groups.push({ label: this.#prettySite(site), tabs: siteTabs });
      }
    }
    return groups;
  }

  #prettySite(site) {
    // Keep the registrable domain so example.com and example.org stay distinct.
    return site;
  }

  #sanitise(groups, tabs) {
    const allowed = new Set(tabs);
    const used = new Set();
    const clean = [];
    for (const group of groups) {
      const members = [];
      for (const tab of group.tabs) {
        if (allowed.has(tab) && !used.has(tab) && !members.includes(tab)) {
          members.push(tab);
        }
      }
      const label = String(group.label)
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .trim()
        .slice(0, MAX_LABEL_LENGTH);
      if (members.length >= MIN_TABS_PER_SECTION && label) {
        members.forEach(t => used.add(t));
        clean.push({ label, tabs: members });
      }
      if (clean.length >= MAX_SECTIONS) {
        break;
      }
    }
    return clean;
  }

  #apply(groups, workspaceId) {
    const tabs = this.#candidateTabs(workspaceId);
    const grouped = new Set(groups.flatMap(g => g.tabs));
    const order = [
      ...tabs.filter(t => !grouped.has(t)),
      ...groups.flatMap(g => g.tabs),
    ];

    for (const tab of tabs) {
      this.#setGroup(tab, "");
    }
    for (const group of groups) {
      group.tabs.forEach(tab => this.#setGroup(tab, group.label));
    }

    this.#applying = true;
    try {
      const first = this.#unpinnedTabs(workspaceId).find(t => tabs.includes(t));
      if (first && order[0] !== first) {
        gBrowser.moveTabBefore(order[0], first);
      }
      for (let i = 1; i < order.length; i++) {
        if (order[i].previousElementSibling !== order[i - 1]) {
          gBrowser.moveTabAfter(order[i], order[i - 1]);
        }
      }
    } finally {
      this.#applying = false;
    }

    this.#refreshHeaders();
    return grouped.size;
  }

  #unpinnedTabs(workspaceId) {
    const container =
      gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
    return Array.from(
      container?.querySelectorAll(":scope > .tabbrowser-tab") ?? []
    );
  }

  #groupOf(tab) {
    return tab?.getAttribute(GROUP_ATTR) || "";
  }

  #setGroup(tab, label) {
    if (label) {
      tab.setAttribute(GROUP_ATTR, label);
    } else {
      tab.removeAttribute(GROUP_ATTR);
    }
    try {
      if (label) {
        SessionStore.setCustomTabValue(tab, GROUP_KEY, label);
      } else {
        SessionStore.deleteCustomTabValue(tab, GROUP_KEY);
      }
    } catch {}
  }

  #refreshHeaders() {
    for (const el of document.querySelectorAll(
      ".zen-workspace-normal-tabs-section"
    )) {
      let previous = "";
      for (const tab of el.querySelectorAll(":scope > .tabbrowser-tab")) {
        const group = tab.pinned ? "" : this.#groupOf(tab);
        if (group && group !== previous) {
          tab.setAttribute(HEADER_ATTR, group);
        } else {
          tab.removeAttribute(HEADER_ATTR);
        }
        previous = group;
      }
    }
  }

  #restoreGroups() {
    for (const tab of gBrowser.tabs) {
      this.#restoreGroup(tab);
    }
  }

  #restoreGroup(tab) {
    try {
      const label = SessionStore.getCustomTabValue(tab, GROUP_KEY);
      if (label) {
        tab.setAttribute(GROUP_ATTR, label);
      }
    } catch {}
  }

  #watchTabs() {
    const refresh = () => {
      if (!this.#applying) {
        this.#refreshHeaders();
      }
    };
    const adopt = event => {
      if (this.#applying) {
        return;
      }
      const tab = event.target;
      if (!tab.pinned) {
        const above = tab.previousElementSibling;
        this.#setGroup(
          tab,
          above?.classList.contains("tabbrowser-tab")
            ? this.#groupOf(above)
            : ""
        );
      }
      refresh();
    };

    window.addEventListener("TabOpen", adopt);
    window.addEventListener("TabMove", adopt);
    window.addEventListener("TabClose", () => setTimeout(refresh, 0));
    window.addEventListener("TabPinned", event => {
      this.#setGroup(event.target, "");
      refresh();
    });
    window.addEventListener("TabUnpinned", refresh);
    window.addEventListener("SSTabRestored", event => {
      this.#restoreGroup(event.target);
      refresh();
    });
    window.addEventListener("ZenWorkspacesUIUpdate", refresh);

    window.addEventListener(
      "mousedown",
      event => {
        const tab = event.target.closest?.(`.tabbrowser-tab[${HEADER_ATTR}]`);
        const stack = tab?.querySelector(".tab-stack");
        if (stack && event.clientY < stack.getBoundingClientRect().top) {
          event.stopPropagation();
          event.preventDefault();
        }
      },
      true
    );
  }

  #setButtonBusy(workspaceId, busy) {
    const button = gZenWorkspaces
      .workspaceElement(workspaceId)
      ?.querySelector(".zen-workspace-tidy-tabs-button");
    if (!button) {
      return;
    }
    button.toggleAttribute("tidying", busy);
  }
}

window.gZenTidyTabs = new nsZenTidyTabs();
