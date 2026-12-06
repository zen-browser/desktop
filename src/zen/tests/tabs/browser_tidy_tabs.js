/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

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

function trackTabsForCleanup(tabs) {
  registerCleanupFunction(() => {
    for (const tab of tabs) {
      if (tab.isConnected && !tab.closing) {
        BrowserTestUtils.removeTab(tab);
      }
    }
  });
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
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/a"),
    addTabTo(gBrowser, "https://example.com/b"),
    addTabTo(gBrowser, "https://example.org/x"),
    addTabTo(gBrowser, "https://example.org/y"),
    addTabTo(gBrowser, "https://example.org/y"),
    addTabTo(gBrowser, "https://mochi.test:8888/"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
        tab.linkedBrowser.currentURI.host.includes("mochi.test") &&
        !tab.hasAttribute("zen-tidy-group")
    ),
    "Singleton mochi.test stays ungrouped"
  );
});

add_task(async function test_tidy_subdomains_share_base_domain() {
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://www.example.com/three"),
    addTabTo(gBrowser, "https://foo.example.com/four"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(activeWorkspaceId());

  const remaining = livingTabs(tabs);
  Assert.deepEqual(
    sectionGroups(remaining),
    ["example.com", "example.org"],
    "www/foo.example.com collapse into example.com; example.org is the other section"
  );
  Assert.deepEqual(
    sectionHeaders(activeWorkspaceId()),
    ["Example"],
    "Headings show the pretty name Example for both reserved domains"
  );
});

add_task(async function test_tidy_keeps_fragment_duplicates_when_pref_off() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tidy.close-duplicates", false]],
  });

  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/path#readme"),
    addTabTo(gBrowser, "https://example.com/path#license"),
    addTabTo(gBrowser, "https://example.com/other"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(activeWorkspaceId());

  const remaining = livingTabs(tabs);
  Assert.equal(remaining.length, 5, "Fragment variants are kept");
  Assert.deepEqual(
    sectionGroups(remaining),
    ["example.com", "example.org"],
    "Sections are example.com and example.org"
  );

  await SpecialPowers.popPrefEnv();
});

add_task(async function test_tidy_closes_same_url_different_hash() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tidy.close-duplicates", true]],
  });

  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/path#a"),
    addTabTo(gBrowser, "https://example.com/path#b"),
    addTabTo(gBrowser, "https://example.com/other"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(activeWorkspaceId());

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

  await SpecialPowers.popPrefEnv();
});

add_task(async function test_tidy_ignores_about_and_needs_minimum_tabs() {
  const tabs = await Promise.all([
    addTabTo(gBrowser, "about:blank"),
    addTabTo(gBrowser, "about:about"),
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(activeWorkspaceId());

  Assert.deepEqual(
    sectionGroups(tabs),
    [],
    "No sections when only two http(s) tabs remain after ignoring about:"
  );
});

add_task(async function test_tidy_via_command_and_strip_order() {
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/z-last-domain"),
    addTabTo(gBrowser, "https://example.org/a"),
    addTabTo(gBrowser, "https://example.org/b"),
    addTabTo(gBrowser, "https://example.com/a"),
    addTabTo(gBrowser, "https://example.com/b"),
    addTabTo(gBrowser, "https://mochi.test:8888/singleton"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
});

add_task(async function test_new_tab_does_not_join_section() {
  // Frozen sections: opening/moving under a section does not adopt.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const remaining = livingTabs(tabs);
  Assert.deepEqual(
    sectionGroups(remaining),
    ["example.com", "example.org"],
    "Sections are example.com and example.org"
  );

  const siteTab = remaining.find(
    tab => tab.getAttribute("zen-tidy-group") === "example.com"
  );
  const newTab = await addTabTo(gBrowser, "https://example.com/new");
  trackTabsForCleanup([newTab]);
  newTab.setAttribute("zen-workspace-id", workspaceId);

  gBrowser.moveTabAfter(newTab, siteTab);
  await TestUtils.waitForTick();

  Assert.equal(
    newTab.getAttribute("zen-tidy-group") || "",
    "",
    "A new tab under a section stays ungrouped until the next Tidy"
  );
});

add_task(async function test_cross_domain_does_not_join_section() {
  // Frozen sections: dragging example.net into the example.com block must
  // never set zen-tidy-group=example.com; its own label stays until next Tidy.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.net/one"),
    addTabTo(gBrowser, "https://example.net/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
});

add_task(async function test_drag_first_tab_does_not_take_heading() {
  // Heading is a sibling strip element, not on the first tab.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.com/three"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
  Assert.equal(headerBefore.textContent, "Example", "Heading text is Example");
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
});

add_task(async function test_reorder_within_only_section_keeps_group() {
  // Frozen sections: reordering inside one contiguous run keeps membership.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.com/three"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const strip = tabsInStrip(workspaceId);
  const comTabs = strip.filter(
    tab => tab.getAttribute("zen-tidy-group") === "example.com"
  );
  Assert.equal(comTabs.length, 3, "One example.com section with three tabs");

  gBrowser.moveTabAfter(comTabs[0], comTabs[2]);
  await TestUtils.waitForTick();

  Assert.equal(
    comTabs[0].getAttribute("zen-tidy-group"),
    "example.com",
    "Tab moved to the end of the same run stays in the section"
  );
  Assert.equal(
    tabsInStrip(workspaceId).filter(
      tab => tab.getAttribute("zen-tidy-group") === "example.com"
    ).length,
    3,
    "All three tabs remain grouped"
  );
});

add_task(async function test_blank_uri_does_not_inherit_neighbor_section() {
  // Regression: split/new tabs often start with no http(s) URI. An empty site
  // must not match/inherit the neighbor tidy section.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const comTabs = tabsInStrip(workspaceId).filter(
    tab => tab.getAttribute("zen-tidy-group") === "example.com"
  );
  Assert.equal(comTabs.length, 2, "example.com section exists");

  const blankTab = await addTabTo(gBrowser, "about:blank");
  trackTabsForCleanup([blankTab]);
  blankTab.setAttribute("zen-workspace-id", workspaceId);

  gBrowser.moveTabAfter(blankTab, comTabs[0]);
  await TestUtils.waitForTick();

  Assert.equal(
    blankTab.getAttribute("zen-tidy-group") || "",
    "",
    "about:blank must not inherit example.com from neighbors"
  );

  const loaded = BrowserTestUtils.browserLoaded(
    blankTab.linkedBrowser,
    false,
    url => url.startsWith("https://example.net/")
  );
  BrowserTestUtils.startLoadingURIString(
    blankTab.linkedBrowser,
    "https://example.net/after-blank"
  );
  await loaded;
  await TestUtils.waitForTick();

  Assert.notEqual(
    blankTab.getAttribute("zen-tidy-group"),
    "example.com",
    "After navigating to example.net, tab still must not be example.com"
  );
});

add_task(async function test_next_tidy_clears_stale_label() {
  // No live repair: a wrong label sticks until the next Tidy pass.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.net/one"),
    addTabTo(gBrowser, "https://example.net/two"),
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
});

add_task(async function test_tidy_parks_trailing_split_above_sections() {
  // Regression: if the last strip item is a split, Tidy used to leave it under
  // the bottom section heading. Splits must be parked with singletons, above
  // tidy sections, with no section label.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
    addTabTo(gBrowser, "https://example.net/one"),
    addTabTo(gBrowser, "https://example.net/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  const netTabs = tabs.slice(4);
  const activated = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  gZenViewSplitter.splitTabs(netTabs, "vsep");
  await activated;
  await TestUtils.waitForTick();

  // Put the split at the end of the strip (the reported repro).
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
    "Trailing split is parked above tidy sections, not under the last group"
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
});

add_task(async function test_split_mixed_domains_keeps_labels_apart() {
  // Regression: putting example.net in a split next to example.com must not
  // glue it into the example.com tidy section.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.net/one"),
    addTabTo(gBrowser, "https://example.net/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
});

add_task(async function test_next_tidy_regroups_after_moves() {
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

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
});
