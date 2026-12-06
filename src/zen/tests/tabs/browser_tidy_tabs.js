/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

requestLongerTimeout(2);

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.tidy.close-duplicates", true],
      ["zen.view.show-tidy-tabs-button", true],
    ],
  });
  await gZenWorkspaces.promiseInitialized;
});

function activeWorkspaceId() {
  return gZenWorkspaces.activeWorkspace;
}

function assignToActiveWorkspace(tabs) {
  const workspaceId = activeWorkspaceId();
  for (const tab of tabs) {
    tab.setAttribute("zen-workspace-id", workspaceId);
  }
  return workspaceId;
}

function livingTabs(tabs) {
  return tabs.filter(tab => tab.isConnected && !tab.closing);
}

function sectionGroups(tabs) {
  return [
    ...new Set(
      livingTabs(tabs)
        .map(tab => tab.getAttribute("zen-tidy-group"))
        .filter(Boolean)
    ),
  ].sort();
}

function sectionHeaders(workspaceId = activeWorkspaceId()) {
  const container =
    gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
  return [
    ...new Set(
      Array.from(
        container?.querySelectorAll(":scope > .zen-tidy-section-header") ?? []
      ).map(el => el.textContent)
    ),
  ].sort();
}

function tabsInStrip(workspaceId) {
  const container =
    gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
  return Array.from(
    container?.querySelectorAll(":scope > .tabbrowser-tab") ?? []
  ).filter(
    tab =>
      !tab.hasAttribute("zen-empty-tab") &&
      tab.getAttribute("zen-workspace-id") === workspaceId
  );
}

function clearTidyHeaders(workspaceId = activeWorkspaceId()) {
  const container =
    gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
  for (const header of container?.querySelectorAll(
    ":scope > .zen-tidy-section-header"
  ) ?? []) {
    header.remove();
  }
}

/**
 * Same idea as split_view's basicSplitNTabs / spaces' withWorkspaceOfTabs:
 * open tabs, run the body, always remove them in finally.
 */
async function withTidyTabs(urls, taskFn) {
  const tabs = await Promise.all(urls.map(url => addTabTo(gBrowser, url)));
  const workspaceId = assignToActiveWorkspace(tabs);
  try {
    await taskFn(tabs, workspaceId);
  } finally {
    for (const tab of tabs) {
      if (tab.isConnected && !tab.closing) {
        await BrowserTestUtils.removeTab(tab);
      }
    }
    clearTidyHeaders(workspaceId);
  }
}

add_task(async function test_tidy_button_exists() {
  const button = gZenWorkspaces.activeWorkspaceElement.querySelector(
    ".zen-workspace-tidy-tabs-button"
  );
  Assert.ok(button, "Tidy button is present next to Clear");
  Assert.equal(
    button.getAttribute("command"),
    "cmd_zenTidyTabs",
    "Tidy button uses cmd_zenTidyTabs"
  );
});

add_task(async function test_tidy_groups_by_domain_and_closes_duplicates() {
  await withTidyTabs(
    [
      "https://example.com/a",
      "https://example.com/b",
      "https://example.org/x",
      "https://example.org/y",
      "https://example.org/y",
      "https://example.net/singleton",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const remaining = livingTabs(tabs);
      Assert.equal(remaining.length, 5, "One exact-URL duplicate was closed");
      Assert.deepEqual(
        sectionGroups(remaining),
        ["example.com", "example.org"],
        "Sections are example.com and example.org"
      );
      const headerEls = gZenWorkspaces
        .workspaceElement(workspaceId)
        ?.tabsContainer?.querySelectorAll(":scope > .zen-tidy-section-header");
      Assert.equal(headerEls?.length, 2, "Each domain section gets a heading");
      Assert.ok(
        [...headerEls].every(el => el.textContent === "Example"),
        "Headings show the pretty name Example, not example.com"
      );
      Assert.ok(
        remaining.some(
          tab =>
            tab.linkedBrowser.currentURI.host === "example.net" &&
            !tab.hasAttribute("zen-tidy-group")
        ),
        "Singleton example.net stays ungrouped"
      );
    }
  );
});

add_task(async function test_tidy_subdomains_share_base_domain() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://www.example.com/three",
      "https://example.org/one",
      "https://example.org/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const remaining = livingTabs(tabs);
      Assert.deepEqual(
        sectionGroups(remaining),
        ["example.com", "example.org"],
        "www.example.com collapses into example.com"
      );
      Assert.equal(
        remaining.filter(
          tab => tab.getAttribute("zen-tidy-group") === "example.com"
        ).length,
        3,
        "example.com + www.example.com share one section"
      );
      Assert.deepEqual(
        sectionHeaders(workspaceId),
        ["Example"],
        "Headings show the pretty name Example"
      );
    }
  );
});

add_task(async function test_tidy_keeps_fragment_duplicates_when_pref_off() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tidy.close-duplicates", false]],
  });

  await withTidyTabs(
    [
      "https://example.com/path#readme",
      "https://example.com/path#license",
      "https://example.com/other",
      "https://example.org/one",
      "https://example.org/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      Assert.equal(livingTabs(tabs).length, 5, "Fragment variants are kept");
      Assert.deepEqual(
        sectionGroups(livingTabs(tabs)),
        ["example.com", "example.org"],
        "Sections are example.com and example.org"
      );
    }
  );

  await SpecialPowers.popPrefEnv();
});

add_task(async function test_tidy_closes_same_url_different_hash() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tidy.close-duplicates", true]],
  });

  await withTidyTabs(
    [
      "https://example.com/path#a",
      "https://example.com/path#b",
      "https://example.com/other",
      "https://example.org/one",
      "https://example.org/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const remaining = livingTabs(tabs);
      Assert.equal(remaining.length, 4, "One hash duplicate was closed");
      Assert.deepEqual(
        sectionGroups(remaining),
        ["example.com", "example.org"],
        "Sections are still example.com and example.org"
      );
      Assert.equal(
        remaining.filter(
          tab =>
            tab.linkedBrowser.currentURI.spec.split("#")[0] ===
            "https://example.com/path"
        ).length,
        1,
        "Same path with different hashes collapses to one tab"
      );
    }
  );

  await SpecialPowers.popPrefEnv();
});

add_task(async function test_tidy_ignores_about_and_needs_minimum_tabs() {
  // about:blank hangs addTabTo (browserLoaded ignores it) — use about:about.
  await withTidyTabs(
    ["about:about", "https://example.com/one", "https://example.com/two"],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      Assert.deepEqual(
        sectionGroups(tabs),
        [],
        "No sections when only two http(s) tabs remain after ignoring about:"
      );
    }
  );
});

add_task(async function test_tidy_via_command_and_strip_order() {
  await withTidyTabs(
    [
      "https://example.com/z-last-domain",
      "https://example.org/a",
      "https://example.org/b",
      "https://example.com/a",
      "https://example.com/b",
      "https://example.net/singleton",
    ],
    async (tabs, workspaceId) => {
      document.getElementById("cmd_zenTidyTabs").doCommand();
      await TestUtils.waitForCondition(
        () => sectionGroups(tabs).length >= 2,
        "command path finished applying groups"
      );

      Assert.deepEqual(
        sectionGroups(tabs),
        ["example.com", "example.org"],
        "Command tidy produced example.com and example.org"
      );

      const strip = tabsInStrip(workspaceId).filter(tab =>
        livingTabs(tabs).includes(tab)
      );
      const groups = strip.map(tab => tab.getAttribute("zen-tidy-group") || "");
      const firstGroupedIndex = groups.findIndex(Boolean);

      Assert.ok(
        groups.slice(0, firstGroupedIndex).every(g => !g),
        "Ungrouped tabs stay above the first section"
      );

      const seen = [];
      let previous = "";
      for (const group of groups) {
        if (!group) {
          Assert.equal(previous, "", "No ungrouped tab after sections start");
          continue;
        }
        if (group !== previous) {
          Assert.ok(!seen.includes(group), `Section ${group} is contiguous`);
          seen.push(group);
        }
        previous = group;
      }
      Assert.deepEqual(
        seen,
        ["example.com", "example.org"],
        "Sections appear A→Z on the strip"
      );
    }
  );
});

add_task(async function test_new_tab_does_not_join_section() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://example.org/one",
      "https://example.org/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      Assert.deepEqual(
        sectionGroups(livingTabs(tabs)),
        ["example.com", "example.org"],
        "Sections are example.com and example.org"
      );

      const siteTab = livingTabs(tabs).find(
        tab => tab.getAttribute("zen-tidy-group") === "example.com"
      );
      const newTab = await addTabTo(gBrowser, "https://example.com/new");
      newTab.setAttribute("zen-workspace-id", workspaceId);
      try {
        gBrowser.moveTabAfter(newTab, siteTab);
        await TestUtils.waitForTick();

        Assert.equal(
          newTab.getAttribute("zen-tidy-group") || "",
          "",
          "A new tab under a section stays ungrouped until the next Tidy"
        );
      } finally {
        if (newTab.isConnected && !newTab.closing) {
          await BrowserTestUtils.removeTab(newTab);
        }
      }
    }
  );
});

add_task(async function test_cross_domain_does_not_join_section() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://example.net/one",
      "https://example.net/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const strip = tabsInStrip(workspaceId);
      const netTab = strip.find(
        tab => tab.getAttribute("zen-tidy-group") === "example.net"
      );
      const comTabs = strip.filter(
        tab => tab.getAttribute("zen-tidy-group") === "example.com"
      );
      Assert.ok(netTab && comTabs.length >= 2, "Both sections exist");

      gBrowser.moveTabAfter(netTab, comTabs[0]);
      await TestUtils.waitForTick();

      Assert.notEqual(
        netTab.getAttribute("zen-tidy-group"),
        "example.com",
        "example.net must not inherit the example.com tidy section"
      );
      Assert.equal(
        netTab.getAttribute("zen-tidy-group"),
        "example.net",
        "Frozen label stays on the moved tab until the next Tidy"
      );
    }
  );
});

add_task(async function test_drag_first_tab_does_not_take_heading() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://example.com/three",
      "https://example.org/one",
      "https://example.org/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const container =
        gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
      const strip = tabsInStrip(workspaceId);
      const comTabs = strip.filter(
        tab => tab.getAttribute("zen-tidy-group") === "example.com"
      );
      const orgTabs = strip.filter(
        tab => tab.getAttribute("zen-tidy-group") === "example.org"
      );
      Assert.equal(comTabs.length, 3, "example.com section exists");

      const headerBefore = comTabs[0].previousElementSibling;
      Assert.ok(
        headerBefore?.classList?.contains("zen-tidy-section-header"),
        "Heading sits above the first example.com tab as its own element"
      );
      Assert.equal(
        headerBefore.textContent,
        "Example",
        "Heading text is Example"
      );
      Assert.ok(
        !comTabs[0].hasAttribute("zen-tidy-header"),
        "Heading is not an attribute on the tab"
      );

      gBrowser.moveTabAfter(comTabs[0], orgTabs[orgTabs.length - 1]);
      await TestUtils.waitForTick();

      Assert.ok(
        headerBefore.isConnected && headerBefore.parentElement === container,
        "Heading element stays in the strip after the first tab moves"
      );
      Assert.notEqual(
        comTabs[0].previousElementSibling,
        headerBefore,
        "Moved tab is no longer under that heading"
      );
    }
  );
});

add_task(async function test_next_tidy_clears_stale_label() {
  await withTidyTabs(
    [
      "https://example.net/one",
      "https://example.net/two",
      "https://example.com/one",
      "https://example.com/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const netTab = tabsInStrip(workspaceId).find(
        tab => tab.getAttribute("zen-tidy-group") === "example.net"
      );
      Assert.ok(netTab, "example.net section exists");

      netTab.setAttribute("zen-tidy-group", "example.com");
      SessionStore.setCustomTabValue(netTab, "zenTidyGroup", "example.com");

      await gZenTidyTabs.tidy(workspaceId);

      Assert.equal(
        netTab.getAttribute("zen-tidy-group"),
        "example.net",
        "Next Tidy rewrites labels from domains"
      );
    }
  );
});

add_task(async function test_tidy_parks_trailing_split_above_sections() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://example.org/one",
      "https://example.org/two",
      "https://example.net/one",
      "https://example.net/two",
    ],
    async (tabs, workspaceId) => {
      const netTabs = tabs.slice(4);
      const activated = BrowserTestUtils.waitForEvent(
        window,
        "ZenViewSplitter:SplitViewActivated"
      );
      gZenViewSplitter.splitTabs(netTabs, "vsep");
      await activated;
      await TestUtils.waitForTick();

      const container =
        gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
      const split = netTabs[0].group;
      Assert.ok(
        split?.hasAttribute("split-view-group"),
        "example.net tabs form a split-view group"
      );
      container.appendChild(split);
      await TestUtils.waitForTick();

      await gZenTidyTabs.tidy(workspaceId);

      const stripChildren = Array.from(container.children).filter(
        el =>
          el.matches?.("tab-group[split-view-group]") ||
          (el.classList?.contains("tabbrowser-tab") &&
            !el.hasAttribute("zen-empty-tab"))
      );
      const splitIndex = stripChildren.indexOf(split);
      const firstSectionIndex = stripChildren.findIndex(
        el =>
          el.classList?.contains("tabbrowser-tab") &&
          el.getAttribute("zen-tidy-group")
      );
      Assert.greaterOrEqual(splitIndex, 0, "Split is still in the strip");
      Assert.greaterOrEqual(firstSectionIndex, 0, "A tidy section exists");
      Assert.less(
        splitIndex,
        firstSectionIndex,
        "Trailing split is parked above tidy sections"
      );
      Assert.ok(
        ![...split.tabs].some(tab => tab.getAttribute("zen-tidy-group")),
        "Split panes carry no tidy section label after Tidy"
      );
      Assert.ok(
        !split.previousElementSibling?.classList?.contains(
          "zen-tidy-section-header"
        ),
        "Split itself does not sit under a tidy heading after Tidy"
      );

      if (gZenViewSplitter.splitViewActive) {
        gZenViewSplitter.toggleShortcut("unsplit");
        await TestUtils.waitForTick();
      }
    }
  );
});

add_task(async function test_split_mixed_domains_keeps_labels_apart() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://example.net/one",
      "https://example.net/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const strip = tabsInStrip(workspaceId);
      const comTab = strip.find(
        tab => tab.getAttribute("zen-tidy-group") === "example.com"
      );
      const netTab = strip.find(
        tab => tab.getAttribute("zen-tidy-group") === "example.net"
      );
      Assert.ok(comTab && netTab, "Both sections exist");

      const activated = BrowserTestUtils.waitForEvent(
        window,
        "ZenViewSplitter:SplitViewActivated"
      );
      gZenViewSplitter.splitTabs([netTab, comTab], "vsep");
      await activated;
      await TestUtils.waitForTick();

      Assert.ok(
        netTab.group?.hasAttribute("split-view-group"),
        "example.net tab is in a split-view group"
      );
      Assert.notEqual(
        netTab.getAttribute("zen-tidy-group"),
        "example.com",
        "Split must not assign example.com to the example.net pane"
      );

      if (gZenViewSplitter.splitViewActive) {
        gZenViewSplitter.toggleShortcut("unsplit");
        await TestUtils.waitForTick();
      }
    }
  );
});

add_task(async function test_next_tidy_regroups_after_moves() {
  await withTidyTabs(
    [
      "https://example.com/one",
      "https://example.com/two",
      "https://example.org/one",
      "https://example.org/two",
    ],
    async (tabs, workspaceId) => {
      await gZenTidyTabs.tidy(workspaceId);

      const strip = tabsInStrip(workspaceId);
      const comTabs = strip.filter(
        tab => tab.getAttribute("zen-tidy-group") === "example.com"
      );
      gBrowser.moveTabBefore(comTabs[0], strip[0]);
      await TestUtils.waitForTick();

      await gZenTidyTabs.tidy(workspaceId);

      const groups = tabsInStrip(workspaceId)
        .filter(tab => livingTabs(tabs).includes(tab))
        .map(tab => tab.getAttribute("zen-tidy-group") || "");
      const firstGrouped = groups.findIndex(Boolean);
      Assert.ok(
        groups.slice(0, firstGrouped).every(g => !g),
        "After Tidy, ungrouped tabs sit above sections again"
      );
      Assert.deepEqual(
        sectionGroups(livingTabs(tabs)),
        ["example.com", "example.org"],
        "Next Tidy rebuilds both domain sections"
      );
    }
  );
});
