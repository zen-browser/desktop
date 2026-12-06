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

function sectionHeaders(tabs) {
  return [
    ...new Set(
      livingTabs(tabs)
        .filter(tab => tab.hasAttribute("zen-tidy-header"))
        .map(tab => tab.getAttribute("zen-tidy-header"))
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
  Assert.equal(
    remaining.filter(tab => tab.hasAttribute("zen-tidy-header")).length,
    2,
    "Each domain section gets a heading"
  );
  Assert.ok(
    remaining
      .filter(tab => tab.hasAttribute("zen-tidy-header"))
      .every(tab => tab.getAttribute("zen-tidy-header") === "Example"),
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
    sectionHeaders(remaining),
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

  const seen = new Set();
  let previous = "";
  for (const group of groups) {
    if (!group) {
      Assert.equal(previous, "", "No ungrouped tab after sections start");
      continue;
    }
    if (group !== previous) {
      Assert.ok(!seen.has(group), `Section ${group} is contiguous`);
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
  Assert.deepEqual(
    sectionGroups(remaining),
    ["example.org", "github.com"],
    "Sections are example.org and github.com"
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
