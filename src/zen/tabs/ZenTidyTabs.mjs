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
const WEB_URL_PREFIXES = ["http://", "https://"];

/**
 * Tidy is a one-shot “organize now” for normal tabs — not live folders.
 *
 * Think in two layers:
 * 1. Membership — which section a tab belongs to (`zen-tidy-group` on the tab,
 *    mirrored in SessionStore as `zenTidyGroup` so restart can restore it).
 * 2. Headings — pretty labels drawn as sibling strip nodes
 *    (`.zen-tidy-section-header`). They are not painted on the first tab, so
 *    dragging that tab does not take the section name with it.
 *
 * Between Tidys the user may drag freely. We do not adopt, eject, or rewrite
 * groups on TabMove/TabOpen. Stale labels are fine until the next Tidy.
 *
 * One pass (see {@link nsZenTidyTabs#tidy}):
 * candidates → optional close-duplicates → domain buckets (sections A→Z,
 * tabs within a section by URL) → reorder strip + labels + headings → toast.
 *
 * During a pass, `#workspaceId` and `#tabs` act like Python `self`: helpers
 * read that shared state instead of threading the same args everywhere. Both
 * are cleared in `finally` so nothing leaks outside the pass.
 */
class nsZenTidyTabs extends nsZenDOMOperatedFeature {
  #busy = false;
  #workspaceId = "";
  #tabs = [];

  init() {
    gZenWorkspaces.promiseInitialized.then(() => {
      this.#restoreGroups();
      this.#refreshHeaders();
      this.#watchTabs();
    });
  }

  /**
   * Run one organize pass on a workspace.
   *
   * Steps:
   * 1. `#loadTabs` — normal http(s) tabs in this space (not pinned / essential /
   *    empty / glance / folder / split).
   * 2. Optional `#closeDuplicates` — same URL without hash collapses; the
   *    selected tab is never closed; `#tabs` is reloaded if anything closed.
   * 3. Bail if fewer than MIN_TABS_TO_TIDY candidates or no domain section
   *    reaches MIN_TABS_PER_SECTION.
   * 4. `#groupByDomain` → `#applyGroupsToStrip` (clear labels, set membership,
   *    A→Z order, park splits above sections, refresh headings).
   * 5. Toast how many tabs / sections moved.
   *
   * @param {string} [workspaceId=gZenWorkspaces.activeWorkspace]
   */
  async tidy(workspaceId = gZenWorkspaces.activeWorkspace) {
    if (this.#busy) {
      return;
    }

    this.#busy = true;
    this.#workspaceId = workspaceId;
    this.#setButtonBusy(workspaceId, true);
    try {
      this.#loadTabs();
      if (lazy.closeDuplicates) {
        this.#closeDuplicates();
      }

      if (this.#tabs.length < MIN_TABS_TO_TIDY) {
        gZenUIManager.showToast("zen-tidy-tabs-nothing-toast");
        return;
      }

      const groups = this.#groupByDomain();
      if (!groups.length) {
        gZenUIManager.showToast("zen-tidy-tabs-nothing-toast");
        return;
      }

      const moved = this.#applyGroupsToStrip(groups);
      gZenUIManager.showToast("zen-tidy-tabs-toast", {
        l10nArgs: { tabs: moved, sections: groups.length },
      });
    } catch (e) {
      console.error("Zen Tidy failed.", e);
    } finally {
      this.#tabs = [];
      this.#workspaceId = "";
      this.#busy = false;
      this.#setButtonBusy(workspaceId, false);
    }
  }

  #loadTabs() {
    this.#tabs = Array.from(gZenWorkspaces.allStoredTabs).filter(
      tab =>
        tab.getAttribute("zen-workspace-id") === this.#workspaceId &&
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
    return WEB_URL_PREFIXES.some(prefix => spec.startsWith(prefix));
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

  #closeDuplicates() {
    const seen = new Map();
    const toClose = [];
    for (const tab of this.#tabs) {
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
      this.#loadTabs();
    }
  }

  #groupByDomain() {
    const bySite = new Map();
    for (const tab of this.#tabs) {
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

  /** Clear labels → set membership → reorder (singletons, then A→Z sections) → park splits → headings. */
  #applyGroupsToStrip(groups) {
    const grouped = new Set(groups.flatMap(g => g.tabs));
    const order = [
      ...this.#tabs.filter(t => !grouped.has(t)),
      ...groups.flatMap(g => g.tabs),
    ];

    for (const tab of this.#allTabsInStrip()) {
      this.#setGroup(tab, "");
    }
    for (const group of groups) {
      group.tabs.forEach(tab => this.#setGroup(tab, group.label));
    }

    const first = this.#unpinnedTabs().find(t => this.#tabs.includes(t));
    if (first && order[0] !== first) {
      gBrowser.moveTabBefore(order[0], first);
    }
    for (let i = 1; i < order.length; i++) {
      if (order[i].previousElementSibling !== order[i - 1]) {
        gBrowser.moveTabAfter(order[i], order[i - 1]);
      }
    }
    this.#parkSplitGroups(order);

    this.#refreshHeaders();
    return grouped.size;
  }

  #parkSplitGroups(orderedTabs) {
    const container =
      gZenWorkspaces.workspaceElement(this.#workspaceId)?.tabsContainer;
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

  #unpinnedTabs() {
    const container =
      gZenWorkspaces.workspaceElement(this.#workspaceId)?.tabsContainer;
    return Array.from(
      container?.querySelectorAll(":scope > .tabbrowser-tab") ?? []
    );
  }

  #allTabsInStrip() {
    const container =
      gZenWorkspaces.workspaceElement(this.#workspaceId)?.tabsContainer;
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
