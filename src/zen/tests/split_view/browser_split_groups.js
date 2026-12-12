/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_Basic_Split_Groups() {
  await basicSplitNTabs(async tabs => {
    ok(
      tabs[0].group.hasAttribute("split-view-group"),
      "The first tab should be in a split group"
    );
    Assert.equal(
      tabs[0].group.tabs.length,
      2,
      "The first split group should contain two tabs"
    );
  });
});

add_task(async function test_Basic_Split_Groups_Pinning() {
  await basicSplitNTabs(async tabs => {
    const group = tabs[0].group;
    ok(
      group.hasAttribute("split-view-group"),
      "The first tab should be in a split group"
    );
    const pinEvent = BrowserTestUtils.waitForEvent(tabs[0], "TabPinned");
    gBrowser.pinTab(tabs[0]);
    await pinEvent;
    for (const tab of tabs) {
      ok(
        tab.pinned,
        "All tabs in the split group should be pinned after pinning the first tab"
      );
      Assert.strictEqual(
        tab.group,
        group,
        "All tabs in the split group should remain in the same group after pinning"
      );
    }
    ok(group.pinned, "The split group should be pinned after pinning a tab");
    const unpinEvent = BrowserTestUtils.waitForEvent(tabs[0], "TabUnpinned");
    gBrowser.unpinTab(tabs[0]);
    await unpinEvent;
    for (const tab of tabs) {
      ok(
        !tab.pinned,
        "All tabs in the split group should be unpinned after unpinning the first tab"
      );
      Assert.strictEqual(
        tab.group,
        group,
        "All tabs in the split group should remain in the same group after unpinning"
      );
    }
    ok(
      !group.pinned,
      "The split group should be unpinned after unpinning a tab"
    );
  });
});

add_task(async function test_Basic_Unsplit_Group_Removed() {
  let group;
  await basicSplitNTabs(async tabs => {
    group = tabs[0].group;
  });
  ok(group, "The split group should exist");
});

add_task(async function test_Splitting_With_An_Essential_Split_Duplicates_It() {
  await basicSplitNTabs(async splitTabs => {
    const group = splitTabs[0].group;
    gZenPinnedTabManager.addToEssentials(splitTabs[0]);
    ok(group.hasAttribute("zen-essential"), "The split group is essential");
    const essentialTabs = [...group.tabs];

    const plain = await addTabTo(gBrowser, "http://mochi.test:8888/?plain");
    gBrowser.selectedTab = essentialTabs[0];

    gZenViewSplitter.splitTabs([essentialTabs[0], plain]);

    Assert.deepEqual(
      [...group.tabs],
      essentialTabs,
      "The essential split keeps the tabs it had"
    );
    for (const tab of essentialTabs) {
      ok(tab.hasAttribute("zen-essential"), "And they are all still essential");
      Assert.strictEqual(tab.group, group, "In the same group");
    }
    ok(
      !plain.hasAttribute("zen-essential"),
      "The tab that was clicked is not swept into the essentials"
    );
    Assert.notStrictEqual(
      plain.group,
      group,
      "And it did not join the essential's group"
    );

    const copies = plain.group?.tabs.filter(tab => tab !== plain) ?? [];
    Assert.equal(copies.length, 1, "It is split with one tab");
    const copy = copies[0];
    Assert.notStrictEqual(
      copy,
      essentialTabs[0],
      "Which is a copy of the essential, not the essential itself"
    );
    ok(!copy.hasAttribute("zen-essential"), "The copy is not an essential");

    gZenPinnedTabManager.removeEssentials(group, true);
    for (const tab of [plain, copy]) {
      if (tab.isConnected) {
        await BrowserTestUtils.removeTab(tab);
      }
    }
  });
});

add_task(async function test_Essentials_Join_An_Essential_Split() {
  const essentials = [];
  for (let i = 0; i < 4; i++) {
    const tab = await addTabTo(gBrowser, `http://mochi.test:8888/?ess${i}`);
    gZenPinnedTabManager.addToEssentials(tab);
    essentials.push(tab);
  }
  const tabCount = gBrowser.tabs.length;
  gBrowser.selectedTab = essentials[0];

  for (const tab of essentials.slice(1)) {
    gZenViewSplitter.contextSplitTabs(tab);
  }

  const group = essentials[0].group;
  Assert.equal(gBrowser.tabs.length, tabCount, "No tab was duplicated");
  Assert.deepEqual(
    [...group.tabs],
    essentials,
    "Every essential joined the same split"
  );
  ok(
    group.parentNode.classList.contains("zen-essentials-container"),
    "The split stays in the essentials"
  );
  for (const tab of essentials) {
    ok(tab.hasAttribute("zen-essential"), "The tab is still an essential");
    ok(tab.pinned, "And still pinned");
  }

  gZenPinnedTabManager.removeEssentials(group, true);
  for (const tab of essentials) {
    await BrowserTestUtils.removeTab(tab);
  }
});

add_task(async function test_Split_Group_To_Essentials() {
  await basicSplitNTabs(async tabs => {
    const group = tabs[0].group;
    const initialEssentialItems = gBrowser._numZenEssentialItems;

    gZenPinnedTabManager.updatePinnedTabContextMenu(tabs[0]);
    const zenAddEssential = document.getElementById(
      "context_zen-add-essential"
    );
    ok(
      !zenAddEssential.hidden,
      "Add to essentials should be visible for a split view tab"
    );
    ok(
      gZenPinnedTabManager.canEssentialBeAdded(tabs[0]),
      "A split view tab should be allowed to be added to essentials"
    );

    const added = gZenPinnedTabManager.addToEssentials(tabs[0]);
    ok(added, "addToEssentials should succeed for a split view tab");
    ok(
      group.essential && group.hasAttribute("zen-essential"),
      "The split group should be marked as essential"
    );
    ok(group.pinned, "The split group should be pinned when essential");
    ok(
      group.parentNode.classList.contains("zen-essentials-container"),
      "The split group should be placed in the essentials container"
    );
    Assert.equal(
      gBrowser._numZenEssentialItems,
      initialEssentialItems + 1,
      "An essential split group should count as a single essential item"
    );
    ok(
      gBrowser.tabGroups.includes(group),
      "gBrowser.tabGroups should include essential split groups"
    );
    for (const tab of tabs) {
      ok(
        tab.hasAttribute("zen-essential"),
        "All tabs in the split group should have zen-essential"
      );
      ok(tab.pinned, "All tabs in the split group should be pinned");
      Assert.strictEqual(
        tab.group,
        group,
        "All tabs should remain in the same split group"
      );
    }

    gZenPinnedTabManager.updatePinnedTabContextMenu(tabs[0]);
    ok(
      zenAddEssential.hidden,
      "Add to essentials should be hidden when split group is already essential"
    );
    ok(
      !document.getElementById("context_zen-remove-essential").hidden,
      "Remove from essentials should be visible for an essential split group"
    );

    // Clicking anywhere on an inactive essential split tile should activate the first tab
    const otherTab = BrowserTestUtils.addTab(gBrowser, "about:blank");
    gBrowser.selectedTab = otherTab;
    EventUtils.synthesizeMouseAtCenter(tabs[1], { type: "mousedown" });
    Assert.strictEqual(
      gBrowser.selectedTab,
      tabs[0],
      "Clicking an inactive essential split tile should default to the first tab"
    );

    // Once active, clicking the essential split tile should not override the active pane
    gBrowser.selectedTab = tabs[1];
    EventUtils.synthesizeMouseAtCenter(tabs[0], { type: "mousedown" });
    Assert.strictEqual(
      gBrowser.selectedTab,
      tabs[1],
      "Clicking an already-active essential split tile should keep the active pane"
    );
    BrowserTestUtils.removeTab(otherTab);

    // Move back to pinned tabs (unpin = false)
    gZenPinnedTabManager.removeEssentials(tabs[0], false);
    ok(
      !group.essential && !group.hasAttribute("zen-essential"),
      "The split group should no longer be essential after removeEssentials"
    );
    ok(
      group.pinned,
      "The split group should stay pinned when removed with unpin = false"
    );
    Assert.strictEqual(
      group.parentNode,
      gZenWorkspaces.pinnedTabsContainer,
      "The split group should move to the pinned tabs container"
    );

    // Re-add from pinned state and remove with unpin = true
    gZenPinnedTabManager.addToEssentials(tabs[0]);
    ok(
      group.essential &&
        group.parentNode.classList.contains("zen-essentials-container"),
      "A pinned split group should be movable into essentials"
    );

    gZenPinnedTabManager.removeEssentials(tabs[0], true);
    ok(
      !group.essential && !group.pinned,
      "The split group should be unpinned when removed with unpin = true"
    );
    for (const tab of tabs) {
      ok(
        !tab.hasAttribute("zen-essential") && !tab.pinned,
        "All tabs should be neither essential nor pinned"
      );
    }
  });
});
