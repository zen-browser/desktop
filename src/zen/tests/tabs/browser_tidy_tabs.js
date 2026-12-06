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
  Assert.equal(
    remaining.length,
    5,
    "One exact-URL duplicate was closed before grouping"
  );

  const exampleCom = remaining.filter(tab =>
    tab.linkedBrowser.currentURI.host.includes("example.com")
  );
  const exampleOrg = remaining.filter(tab =>
    tab.linkedBrowser.currentURI.host.includes("example.org")
  );

  Assert.ok(
    exampleCom.every(
      tab => tab.getAttribute("zen-tidy-group") === "example.com"
    ),
    "example.com tabs share a domain section"
  );
  Assert.ok(
    exampleOrg.every(
      tab => tab.getAttribute("zen-tidy-group") === "example.org"
    ),
    "example.org tabs share a separate domain section"
  );

  const lonely = remaining.find(tab =>
    tab.linkedBrowser.currentURI.host.includes("mochi.test")
  );
  Assert.ok(
    lonely && !lonely.hasAttribute("zen-tidy-group"),
    "A single-tab domain stays ungrouped above the sections"
  );

  Assert.greaterOrEqual(
    remaining.filter(tab => tab.hasAttribute("zen-tidy-header")).length,
    2,
    "Each multi-tab domain gets a heading on its first tab"
  );
});

add_task(async function test_tidy_github_family_shares_base_domain() {
  // gist/www collapse into github.com; example.com is a second real section.
  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop"),
    addTabTo(gBrowser, "https://github.com/zen-browser/desktop/pull/17065"),
    addTabTo(gBrowser, "https://gist.github.com/lucisonline/429d3207d38528e92e7ebf6be3736463"),
    addTabTo(gBrowser, "https://www.github.com/mozilla/gecko-dev"),
    addTabTo(gBrowser, "https://example.com/one"),
    addTabTo(gBrowser, "https://example.com/two"),
  ]);
  trackTabsForCleanup(tabs);
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const remaining = livingTabs(tabs);
  const githubTabs = remaining.filter(tab =>
    /(?:^|\.)github\.com$/i.test(tab.linkedBrowser.currentURI.host)
  );
  const exampleTabs = remaining.filter(tab =>
    tab.linkedBrowser.currentURI.host.includes("example.com")
  );

  Assert.equal(githubTabs.length, 4, "All GitHub-family tabs survived tidy");
  Assert.equal(exampleTabs.length, 2, "Both example.com tabs survived tidy");
  Assert.ok(
    githubTabs.every(tab => tab.getAttribute("zen-tidy-group") === "github.com"),
    "github.com / www / gist share one github.com section"
  );
  Assert.ok(
    exampleTabs.every(
      tab => tab.getAttribute("zen-tidy-group") === "example.com"
    ),
    "example.com is a second domain section"
  );

  const sectionLabels = new Set(
    remaining
      .filter(tab => tab.hasAttribute("zen-tidy-header"))
      .map(tab => tab.getAttribute("zen-tidy-header"))
  );
  Assert.deepEqual(
    [...sectionLabels].sort(),
    ["example.com", "github.com"],
    "Exactly two section headings: github.com and example.com"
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
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  Assert.equal(
    livingTabs(tabs).length,
    5,
    "With close-duplicates off, fragment variants are kept"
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
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  const remaining = livingTabs(tabs);
  const desktopHashes = remaining.filter(
    tab =>
      tab.linkedBrowser.currentURI.spec.split("#")[0] ===
      "https://github.com/zen-browser/desktop"
  );
  Assert.equal(
    desktopHashes.length,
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
  const workspaceId = assignToActiveWorkspace(tabs);

  await gZenTidyTabs.tidy(workspaceId);

  // Only 2 http(s) candidates → below MIN_TABS_TO_TIDY (3), so no grouping.
  Assert.ok(
    livingTabs(tabs).every(tab => !tab.hasAttribute("zen-tidy-group")),
    "about: tabs are ignored and two GitHub tabs are not enough to tidy"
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
  // tidy() is async; give the command path a turn to finish.
  await TestUtils.waitForCondition(
    () =>
      livingTabs(tabs).some(tab => tab.hasAttribute("zen-tidy-group")),
    "command path finished applying groups"
  );

  const strip = tabsInStrip(workspaceId).filter(tab => livingTabs(tabs).includes(tab));
  const groups = strip.map(tab => tab.getAttribute("zen-tidy-group") || "");

  const firstGroupedIndex = groups.findIndex(Boolean);
  Assert.greaterOrEqual(firstGroupedIndex, 0, "At least one grouped tab exists");
  Assert.ok(
    groups.slice(0, firstGroupedIndex).every(g => !g),
    "Ungrouped tabs stay above the first section"
  );

  // Within the strip, each section is a contiguous run.
  const seen = new Set();
  let previous = "";
  for (const group of groups) {
    if (!group) {
      Assert.equal(
        previous,
        "",
        "No ungrouped tab appears after sections have started"
      );
      continue;
    }
    if (group !== previous) {
      Assert.ok(
        !seen.has(group),
        `Section ${group} is contiguous (not split apart)`
      );
      seen.add(group);
    }
    previous = group;
  }
});

add_task(async function test_new_tab_adopts_section_above() {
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
  const groups = [
    ...new Set(remaining.map(tab => tab.getAttribute("zen-tidy-group"))),
  ].sort();
  Assert.deepEqual(
    groups,
    ["example.org", "github.com"],
    "Tidy produced exactly the example.org and github.com sections"
  );

  const githubTab = remaining.find(
    tab => tab.getAttribute("zen-tidy-group") === "github.com"
  );
  const newTab = await addTabTo(gBrowser, "https://example.com/adopt-me");
  trackTabsForCleanup([newTab]);
  newTab.setAttribute("zen-workspace-id", workspaceId);

  gBrowser.moveTabAfter(newTab, githubTab);
  await TestUtils.waitForTick();

  Assert.equal(
    newTab.getAttribute("zen-tidy-group"),
    "github.com",
    "A tab moved under a section joins that section"
  );
});
