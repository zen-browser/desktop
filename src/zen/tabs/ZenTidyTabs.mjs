/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { nsZenDOMOperatedFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

const lazy = {};

XPCOMUtils.defineLazyPreferenceGetter(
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
const GROUP_KEY = "zenTidyGroup";
const HEADER_CLASS = "zen-tidy-section-header";

/**
 * Tidy: groups normal tabs by base domain with pretty section headings.
 *
 * Membership is `zen-tidy-group` on tabs. Headings are separate strip elements
 * (`.zen-tidy-section-header`), not tied to the first tab — so dragging that
 * tab does not take the label with it.
 *
 * Pipeline: candidates → optional close-duplicates → domain buckets
 * (sections A→Z, tabs within a section by URL) → reorder strip + labels +
 * headings. After that, drag freely; only the next Tidy regroups.
 */
class nsZenTidyTabs extends nsZenDOMOperatedFeature {
  #busy = false;

  init() {
    gZenWorkspaces.promiseInitialized.then(() => {
      this.#restoreGroups();
      this.#refreshHeaders();
      this.#watchTabs();
    });
  }

  /**
   * Runs one Tidy pass on a workspace.
   *
   * Flow: candidates → (optional) close duplicates → group by domain →
   * write labels / reorder strip → toast.
   */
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

      const groups = this.#groupByDomain(tabs);
      if (!groups.length) {
        gZenUIManager.showToast("zen-tidy-tabs-nothing-toast");
        return;
      }

      const moved = this.#applyGroupsToStrip(groups, workspaceId);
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

  /**
   * Tabs Tidy may regroup: normal http(s) tabs in this workspace, outside
   * folders / splits / glance.
   */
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
      if (siteTabs.length < MIN_TABS_PER_SECTION) {
        continue;
      }
      const label = String(site)
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .trim()
        .slice(0, MAX_LABEL_LENGTH);
      if (!label) {
        continue;
      }
      siteTabs.sort((a, b) =>
        this.#urlOf(a).localeCompare(this.#urlOf(b), undefined, {
          sensitivity: "base",
        })
      );
      groups.push({ label, tabs: siteTabs });
    }

    groups.sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
    );
    return groups.slice(0, MAX_SECTIONS);
  }

  /**
   * Turns domain buckets into strip layout.
   *
   * Flow: clear every strip label → set labels from groups → reorder
   * (ungrouped singletons, then sections) → park splits above sections →
   * refresh headings.
   */
  #applyGroupsToStrip(groups, workspaceId) {
    const tabs = this.#candidateTabs(workspaceId);
    const grouped = new Set(groups.flatMap(g => g.tabs));
    const order = [
      ...tabs.filter(t => !grouped.has(t)),
      ...groups.flatMap(g => g.tabs),
    ];

    for (const tab of this.#allTabsInStrip(workspaceId)) {
      this.#setGroup(tab, "");
    }
    for (const group of groups) {
      group.tabs.forEach(tab => this.#setGroup(tab, group.label));
    }

    const first = this.#unpinnedTabs(workspaceId).find(t => tabs.includes(t));
    if (first && order[0] !== first) {
      gBrowser.moveTabBefore(order[0], first);
    }
    for (let i = 1; i < order.length; i++) {
      if (order[i].previousElementSibling !== order[i - 1]) {
        gBrowser.moveTabAfter(order[i], order[i - 1]);
      }
    }
    this.#parkSplitGroups(workspaceId, order);

    this.#refreshHeaders();
    return grouped.size;
  }

  #parkSplitGroups(workspaceId, orderedTabs) {
    const container =
      gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
    if (!container) {
      return;
    }
    const splits = Array.from(
      container.querySelectorAll(":scope > tab-group[split-view-group]")
    );
    if (!splits.length) {
      return;
    }

    const firstGrouped = orderedTabs.find(tab => this.#groupOf(tab));
    if (!firstGrouped) {
      return;
    }

    for (const split of splits) {
      const pane = split.tabs?.[0];
      if (!pane || pane === firstGrouped) {
        continue;
      }
      gBrowser.moveTabBefore(pane, firstGrouped);
    }
  }

  #unpinnedTabs(workspaceId) {
    const container =
      gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
    return Array.from(
      container?.querySelectorAll(":scope > .tabbrowser-tab") ?? []
    );
  }

  #allTabsInStrip(workspaceId) {
    const container =
      gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
    if (!container) {
      return [];
    }
    const tabs = [];
    for (const child of container.children) {
      if (child.matches?.("tab-group[split-view-group]")) {
        const members = child.tabs?.length
          ? child.tabs
          : child.querySelectorAll(".tabbrowser-tab");
        for (const tab of members) {
          if (this.#isStripTab(tab) && !tab.pinned) {
            tabs.push(tab);
          }
        }
        continue;
      }
      if (this.#isStripTab(child) && !child.pinned) {
        tabs.push(child);
      }
    }
    return tabs;
  }

  #groupOf(tab) {
    return tab?.getAttribute(GROUP_ATTR) || "";
  }

  #isStripTab(tab) {
    return (
      tab?.classList?.contains("tabbrowser-tab") &&
      !tab.hasAttribute("zen-empty-tab")
    );
  }

  #prettyLabel(site) {
    const name = (site.split(".")[0] || site).toLowerCase();
    return name.charAt(0).toUpperCase() + name.slice(1);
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

  #tidyGroupOfStripItem(el) {
    if (el?.matches?.("tab-group[split-view-group]")) {
      const tabs = el.tabs?.length
        ? el.tabs
        : el.querySelectorAll(".tabbrowser-tab");
      const nonEmpty = [
        ...new Set([...tabs].map(tab => this.#groupOf(tab)).filter(Boolean)),
      ];
      return nonEmpty.length === 1 ? nonEmpty[0] : "";
    }
    if (!this.#isStripTab(el) || el.pinned) {
      return "";
    }
    return this.#groupOf(el);
  }

  #refreshHeaders() {
    for (const el of document.querySelectorAll(
      ".zen-workspace-normal-tabs-section"
    )) {
      for (const old of el.querySelectorAll(`:scope > .${HEADER_CLASS}`)) {
        old.remove();
      }
      // Clear legacy headings that lived on the first tab / split.
      for (const headed of el.querySelectorAll("[zen-tidy-header]")) {
        headed.removeAttribute("zen-tidy-header");
      }

      const items = [];
      for (const child of el.children) {
        if (
          !child.matches?.("tab-group[split-view-group]") &&
          !this.#isStripTab(child)
        ) {
          continue;
        }
        items.push({ child, group: this.#tidyGroupOfStripItem(child) });
      }

      let i = 0;
      while (i < items.length) {
        const { group } = items[i];
        if (!group) {
          i += 1;
          continue;
        }
        let j = i + 1;
        while (j < items.length && items[j].group === group) {
          j += 1;
        }
        if (j - i >= MIN_TABS_PER_SECTION) {
          const header = document.createXULElement("label");
          header.classList.add(HEADER_CLASS);
          header.textContent = this.#prettyLabel(group);
          header.setAttribute("crop", "end");
          el.insertBefore(header, items[i].child);
        }
        i = j;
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
    window.addEventListener("SSTabRestored", event => {
      this.#restoreGroup(event.target);
      this.#refreshHeaders();
    });
    window.addEventListener("ZenWorkspacesUIUpdate", () =>
      this.#refreshHeaders()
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
