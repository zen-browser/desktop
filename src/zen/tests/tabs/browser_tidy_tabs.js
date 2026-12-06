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

add_task(async function test_tidy_github_family_shares_base_domain() {
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop/pull/17065"),
    addTabTo(
      gBrowser,
      "https://gist.github.com/lucisonline/429d3207d38528e92e7ebf6be3736463"
    ),
    addTabTo(gBrowser, "https://www.github.com/mozilla/gecko-dev"),
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(activeWorkspaceId());

  const remaining = livingTabs(tabs);
  Assert.deepEqual(
    sectionGroups(remaining),
    ["example.com", "github.com"],
    "gist/www collapse into github.com; example.com is the other section"
  );
  Assert.deepEqual(
    sectionHeaders(activeWorkspaceId()),
    ["Example", "Github"],
    "Headings are pretty names: Example and Github"
  );
});

add_task(async function test_tidy_keeps_fragment_duplicates_when_pref_off() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tidy.close-duplicates", false]],
  });

  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop#readme"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop#license"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop/issues"),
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
    ["example.org", "github.com"],
    "Sections are example.org and github.com"
  );

  await SpecialPowers.popPrefEnv();
});

add_task(async function test_tidy_closes_same_url_different_hash() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tidy.close-duplicates", true]],
  });

  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop#a"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop#b"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop/pulls"),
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
    ["example.org", "github.com"],
    "Sections are still example.org and github.com"
  );
  Assert.equal(
    remaining.filter(
      tab =>
        tab.linkedBrowser.currentURI.spec.split("#")[0] ===
        "https://github.com/zen-browser/desktop"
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
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop/actions"),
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
    addTabTo(gBrowser, "https://github.com/a"),
    addTabTo(gBrowser, "https://github.com/b"),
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
    ["example.com", "github.com"],
    "Command tidy produced example.com and github.com"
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
    ["example.com", "github.com"],
    "Sections appear A→Z on the strip"
  );
});

add_task(async function test_new_tab_does_not_join_section() {
  // Frozen sections: opening/moving under a section does not adopt.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const remaining = livingTabs(tabs);
  Assert.deepEqual(
    sectionGroups(remaining),
    ["example.org", "github.com"],
    "Sections are example.org and github.com"
  );

  const githubTab = remaining.find(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  const newTab = await addTabTo(gBrowser, "https://github.com/adopt-me");
  trackTabsForCleanup([newTab]);
  newTab.setAttribute("zen-workspace-id", workspaceId);

  gBrowser.moveTabAfter(newTab, githubTab);
  await TestUtils.waitForTick();

  Assert.equal(
    newTab.getAttribute("zen-tidy-group") || "",
    "",
    "A new tab under a section stays ungrouped until the next Tidy"
  );
});

add_task(async function test_cross_domain_does_not_join_section() {
  // Frozen sections: dragging YouTube into the Github block must never set
  // zen-tidy-group=github.com; its own label stays until the next Tidy.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://youtube.com/one"),
    addTabTo(gBrowser, "https://youtube.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const strip = tabsInStrip(workspaceId);
  const youtubeTab = strip.find(
    tab => tab.getAttribute("zen-tidy-group") === "youtube.com"
  );
  const githubTabs = strip.filter(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  Assert.ok(youtubeTab && githubTabs.length >= 2, "Both sections exist");

  gBrowser.moveTabAfter(youtubeTab, githubTabs[0]);
  await TestUtils.waitForTick();

  Assert.notEqual(
    youtubeTab.getAttribute("zen-tidy-group"),
    "github.com",
    "YouTube must not inherit the Github tidy section"
  );
  Assert.equal(
    youtubeTab.getAttribute("zen-tidy-group"),
    "youtube.com",
    "Frozen label stays on the moved tab until the next Tidy"
  );
});

add_task(async function test_drag_first_tab_does_not_take_heading() {
  // Heading is a sibling strip element, not on the first tab.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://github.com/three"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const container =
    gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
  const strip = tabsInStrip(workspaceId);
  const githubTabs = strip.filter(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  const exampleTabs = strip.filter(
    tab => tab.getAttribute("zen-tidy-group") === "example.org"
  );
  Assert.equal(githubTabs.length, 3, "Github section exists");

  const headerBefore = githubTabs[0].previousElementSibling;
  Assert.ok(
    headerBefore?.classList?.contains("zen-tidy-section-header"),
    "Heading sits above the first github tab as its own element"
  );
  Assert.equal(headerBefore.textContent, "Github", "Heading text is Github");
  Assert.ok(
    !githubTabs[0].hasAttribute("zen-tidy-header"),
    "Heading is not an attribute on the tab"
  );

  gBrowser.moveTabAfter(githubTabs[0], exampleTabs[exampleTabs.length - 1]);
  await TestUtils.waitForTick();

  Assert.ok(
    headerBefore.isConnected && headerBefore.parentElement === container,
    "Heading element stays in the strip after the first tab moves"
  );
  Assert.notEqual(
    githubTabs[0].previousElementSibling,
    headerBefore,
    "Moved tab is no longer under that heading"
  );
});

add_task(async function test_reorder_within_only_section_keeps_group() {
  // Frozen sections: reordering inside one contiguous run keeps membership.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://github.com/three"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const strip = tabsInStrip(workspaceId);
  const githubTabs = strip.filter(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  Assert.equal(githubTabs.length, 3, "One github section with three tabs");

  gBrowser.moveTabAfter(githubTabs[0], githubTabs[2]);
  await TestUtils.waitForTick();

  Assert.equal(
    githubTabs[0].getAttribute("zen-tidy-group"),
    "github.com",
    "Header moved to the end of the same run stays in the section"
  );
  Assert.equal(
    tabsInStrip(workspaceId).filter(
      tab => tab.getAttribute("zen-tidy-group") === "github.com"
    ).length,
    3,
    "All three tabs remain grouped"
  );
});

add_task(async function test_blank_uri_does_not_inherit_github_section() {
  // Regression: split/new tabs often start with no http(s) URI. An empty site
  // must not match/inherit the neighbor tidy section (YouTube→Github bug).
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const githubTabs = tabsInStrip(workspaceId).filter(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  Assert.equal(githubTabs.length, 2, "Github section exists");

  const blankTab = await addTabTo(gBrowser, "about:blank");
  trackTabsForCleanup([blankTab]);
  blankTab.setAttribute("zen-workspace-id", workspaceId);

  gBrowser.moveTabAfter(blankTab, githubTabs[0]);
  await TestUtils.waitForTick();

  Assert.equal(
    blankTab.getAttribute("zen-tidy-group") || "",
    "",
    "about:blank must not inherit github.com from neighbors"
  );

  const loaded = BrowserTestUtils.browserLoaded(
    blankTab.linkedBrowser,
    false,
    url => url.startsWith("https://youtube.com/")
  );
  BrowserTestUtils.startLoadingURIString(
    blankTab.linkedBrowser,
    "https://youtube.com/watch?v=regression"
  );
  await loaded;
  await TestUtils.waitForTick();

  Assert.notEqual(
    blankTab.getAttribute("zen-tidy-group"),
    "github.com",
    "After navigating to YouTube, tab still must not be github.com"
  );
});

add_task(async function test_next_tidy_clears_stale_label() {
  // No live repair: a wrong label sticks until the next Tidy pass.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://youtube.com/one"),
    addTabTo(gBrowser, "https://youtube.com/two"),
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const youtubeTab = tabsInStrip(workspaceId).find(
    tab => tab.getAttribute("zen-tidy-group") === "youtube.com"
  );
  Assert.ok(youtubeTab, "YouTube section exists");

  youtubeTab.setAttribute("zen-tidy-group", "github.com");
  SessionStore.setCustomTabValue(youtubeTab, "zenTidyGroup", "github.com");

  await gZenTidyTabs.tidy(workspaceId);

  Assert.equal(
    youtubeTab.getAttribute("zen-tidy-group"),
    "youtube.com",
    "Next Tidy rewrites labels from domains"
  );
});

add_task(async function test_tidy_parks_trailing_split_above_sections() {
  // Regression: if the last strip item is a split, Tidy used to leave it under
  // the bottom section heading ("vai pro grupo de baixo"). Splits must be
  // parked with singletons, above tidy sections, with no section label.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
    addTabTo(gBrowser, "https://youtube.com/one"),
    addTabTo(gBrowser, "https://youtube.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  const youtubeTabs = tabs.slice(4);
  const activated = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  gZenViewSplitter.splitTabs(youtubeTabs, "vsep");
  await activated;
  await TestUtils.waitForTick();

  // Put the split at the end of the strip (the reported repro).
  const container =
    gZenWorkspaces.workspaceElement(workspaceId)?.tabsContainer;
  const split = youtubeTabs[0].group;
  Assert.ok(
    split?.hasAttribute("split-view-group"),
    "YouTube tabs form a split-view group"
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

add_task(async function test_split_youtube_with_github_keeps_domains_apart() {
  // Regression: putting YouTube in a split next to Github must not glue it
  // into the github.com tidy section.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://youtube.com/one"),
    addTabTo(gBrowser, "https://youtube.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const strip = tabsInStrip(workspaceId);
  const githubTab = strip.find(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  const youtubeTab = strip.find(
    tab => tab.getAttribute("zen-tidy-group") === "youtube.com"
  );
  Assert.ok(githubTab && youtubeTab, "Both sections exist");

  const activated = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  gZenViewSplitter.splitTabs([youtubeTab, githubTab], "vsep");
  await activated;
  await TestUtils.waitForTick();

  Assert.ok(
    youtubeTab.group?.hasAttribute("split-view-group"),
    "YouTube tab is in a split-view group"
  );
  Assert.notEqual(
    youtubeTab.getAttribute("zen-tidy-group"),
    "github.com",
    "Split must not assign github.com to the YouTube pane"
  );

  if (gZenViewSplitter.splitViewActive) {
    gZenViewSplitter.toggleShortcut("unsplit");
    await TestUtils.waitForTick();
  }
});

add_task(async function test_next_tidy_regroups_after_moves() {
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/one"),
    addTabTo(gBrowser, "https://github.com/two"),
    addTabTo(gBrowser, "https://example.org/one"),
    addTabTo(gBrowser, "https://example.org/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const strip = tabsInStrip(workspaceId);
  const githubTabs = strip.filter(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  gBrowser.moveTabBefore(githubTabs[0], strip[0]);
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
    ["example.org", "github.com"],
    "Next Tidy rebuilds both domain sections"
  );
});
