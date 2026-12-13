/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const COLLAPSE_ON_TAB_SWITCH_PREF = "zen.folders.collapse-on-tab-switch";

add_task(async function test_Not_Visible_Collapsed() {
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,tab1");
  const folder = await gZenFolders.createFolder([tab]);

  Assert.equal(
    folder.tabs.length,
    2,
    "Subfolder contains the tab and the empty tab created by Zen Folders"
  );
  ok(tab.visible, "Tab is visible in the folder");

  folder.collapsed = true;
  ok(!tab.visible, "Tab is not visible in the folder when collapsed");
  await removeFolder(folder);
});

add_task(async function test_Visible_Selected() {
  const originalTab = gBrowser.selectedTab;
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,tab1");
  const folder = await gZenFolders.createFolder([tab]);

  Assert.equal(
    folder.tabs.length,
    2,
    "Subfolder contains the tab and the empty tab created by Zen Folders"
  );
  ok(tab.visible, "Tab is visible in the folder");
  gBrowser.selectedTab = tab;
  folder.collapsed = true;
  ok(tab.visible, "Tab is visible in the folder when collapsed");
  ok(
    tab.hasAttribute("folder-active"),
    "Tab is marked as active in the folder when selected"
  );
  ok(
    tab.group.hasAttribute("has-active"),
    "Tab group is marked as active when the tab is selected"
  );
  Assert.deepEqual(
    tab.group.activeTabs,
    [tab],
    "Tab is included in the active tabs of the group when selected"
  );

  gBrowser.selectedTab = originalTab;
  await removeFolder(folder);
});

add_task(async function test_Visible_Not_Selected() {
  const originalTab = gBrowser.selectedTab;
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,tab1");
  const folder = await gZenFolders.createFolder([tab]);

  Assert.equal(
    folder.tabs.length,
    2,
    "Subfolder contains the tab and the empty tab created by Zen Folders"
  );
  ok(tab.visible, "Tab is visible in the folder");
  gBrowser.selectedTab = tab;
  folder.collapsed = true;
  gBrowser.selectedTab = originalTab;
  ok(tab.visible, "Tab is visible in the folder when collapsed");
  ok(
    tab.hasAttribute("folder-active"),
    "Tab is marked as active in the folder when selected"
  );
  ok(
    tab.group.hasAttribute("has-active"),
    "Tab group is marked as active when the tab is selected"
  );
  Assert.deepEqual(
    tab.group.activeTabs,
    [tab],
    "Tab is included in the active tabs of the group when selected"
  );

  await removeFolder(folder);
});

add_task(async function test_Hide_Tabs_When_Leaving_Collapsed_Folder() {
  await SpecialPowers.pushPrefEnv({
    set: [[COLLAPSE_ON_TAB_SWITCH_PREF, true]],
  });
  const outsideTab = gBrowser.selectedTab;
  const childTab = BrowserTestUtils.addTab(gBrowser, "data:text/html,child");
  const parentTab = BrowserTestUtils.addTab(gBrowser, "data:text/html,parent");
  const child = await gZenFolders.createFolder([childTab], {
    renameFolder: false,
  });
  const parent = await gZenFolders.createFolder([parentTab], {
    renameFolder: false,
  });
  parentTab.after(child);
  // Let createFolder finish applying the initial collapsed state.
  await TestUtils.waitForTick();

  try {
    gBrowser.selectedTab = childTab;
    child.collapsed = true;
    ok(childTab.visible, "The selected tab stays visible on collapse");

    gBrowser.selectedTab = parentTab;
    await TestUtils.waitForCondition(
      () => child.groupContainer.hasAttribute("hidden"),
      "Leaving the subfolder fully hides its tabs"
    );
    ok(!childTab.visible, "The previous tab is hidden");
    ok(childTab.linkedPanel, "Hiding the tab does not unload it");
    ok(!parent.collapsed, "The expanded parent stays expanded");
    ok(parentTab.visible, "The selected tab in the parent remains visible");

    parent.collapsed = true;
    ok(
      parentTab.visible,
      "The selected tab in the collapsed parent stays visible"
    );
    gBrowser.selectedTab = outsideTab;
    await TestUtils.waitForCondition(
      () => parent.groupContainer.hasAttribute("hidden"),
      "Leaving the parent folder fully hides its tabs"
    );
    ok(!parentTab.visible, "The previously visible tab is hidden");
  } finally {
    gBrowser.selectedTab = outsideTab;
    await removeFolder(child);
    await removeFolder(parent);
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_Leaving_Folder_Preserves_Multiselection() {
  await SpecialPowers.pushPrefEnv({
    set: [[COLLAPSE_ON_TAB_SWITCH_PREF, true]],
  });
  const outside = gBrowser.selectedTab;
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,inside");
  const folder = await gZenFolders.createFolder([tab], { renameFolder: false });
  await TestUtils.waitForTick();

  try {
    gBrowser.selectedTab = tab;
    folder.collapsed = true;
    gBrowser.addToMultiSelectedTabs(tab);
    gBrowser.addToMultiSelectedTabs(outside);
    // Focusing a multiselected tab in the tab strip preserves the selection.
    gBrowser.lockClearMultiSelectionOnce();
    gBrowser.selectedTab = outside;
    await TestUtils.waitForTick();

    ok(gBrowser.selectedTabs.includes(tab), "The folder tab remains selected");
    ok(
      folder.activeTabs.includes(tab),
      "The folder keeps the selected tab visible"
    );
    ok(!folder.groupContainer.hidden, "Multiselected tabs stay on screen");
  } finally {
    gBrowser.unlockClearMultiSelection();
    gBrowser.clearMultiSelectedTabs();
    await removeFolder(folder);
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_Leaving_Child_Updates_Collapsed_Parent() {
  await SpecialPowers.pushPrefEnv({
    set: [[COLLAPSE_ON_TAB_SWITCH_PREF, true]],
  });
  const outside = gBrowser.selectedTab;
  const childTab = BrowserTestUtils.addTab(gBrowser, "data:text/html,child");
  const parentTab = BrowserTestUtils.addTab(gBrowser, "data:text/html,parent");
  const hiddenTab = BrowserTestUtils.addTab(gBrowser, "data:text/html,hidden");
  const child = await gZenFolders.createFolder([childTab], {
    renameFolder: false,
  });
  const parent = await gZenFolders.createFolder([parentTab, hiddenTab], {
    renameFolder: false,
  });
  parentTab.after(child);
  await TestUtils.waitForTick();

  try {
    gBrowser.selectedTab = childTab;
    child.collapsed = true;
    parent.collapsed = true;
    ok(
      parent.activeTabs.includes(childTab),
      "Parent records the visible child tab"
    );
    gBrowser.selectedTab = parentTab;
    await TestUtils.waitForCondition(
      () => child.groupContainer.hidden,
      "The child folder hides its contents"
    );

    ok(parent.collapsed, "The parent stays collapsed");
    ok(
      !childTab.hasAttribute("folder-active"),
      "The hidden tab is no longer active"
    );
    Assert.deepEqual(
      parent.activeTabs,
      [parentTab],
      "The parent lists only visible tabs so search can find the hidden child tab"
    );
  } finally {
    gBrowser.selectedTab = outside;
    await removeFolder(child);
    await removeFolder(parent);
    await SpecialPowers.popPrefEnv();
  }
});

add_task(
  async function test_Leaving_Folder_Restores_Nested_Split_Indentation() {
    await SpecialPowers.pushPrefEnv({
      set: [
        [COLLAPSE_ON_TAB_SWITCH_PREF, true],
        ["zen.view.sidebar-expanded", true],
      ],
    });
    const outside = gBrowser.selectedTab;
    const first = await addTabTo(gBrowser, "data:text/html,first");
    const second = await addTabTo(gBrowser, "data:text/html,second");
    const outerTab = await addTabTo(gBrowser, "data:text/html,outer");
    const child = await gZenFolders.createFolder([first, second], {
      renameFolder: false,
    });
    const outer = await gZenFolders.createFolder([outerTab], {
      renameFolder: false,
    });
    outerTab.after(child);
    await TestUtils.waitForTick();

    try {
      await BrowserTestUtils.switchTab(gBrowser, first);
      const splitActivated = BrowserTestUtils.waitForEvent(
        window,
        "ZenViewSplitter:SplitViewActivated"
      );
      gZenViewSplitter.splitTabs([first, second], "vsep");
      await splitActivated;
      const split = first.group;
      const originalMargin = getComputedStyle(split).marginInlineStart;
      Assert.greater(
        parseFloat(originalMargin),
        0,
        "The split is indented before collapsing the outer folder"
      );
      outer.collapsed = true;
      Assert.equal(
        split.style.getPropertyValue("--zen-folder-indent"),
        "0px",
        "The collapsed outer folder temporarily reduces the split indent"
      );
      await BrowserTestUtils.switchTab(gBrowser, outside);
      await TestUtils.waitForCondition(
        () => outer.groupContainer.hidden,
        "Switching away hides the split"
      );
      outer.collapsed = false;
      await TestUtils.waitForCondition(
        () => getComputedStyle(split).marginInlineStart === originalMargin,
        "Reopening the outer folder restores the split's original indentation"
      );
      Assert.equal(
        split.style.getPropertyValue("--zen-folder-indent"),
        "",
        "The temporary split indent is cleared"
      );
    } finally {
      gBrowser.selectedTab = outside;
      await removeFolder(child);
      await removeFolder(outer);
      await SpecialPowers.popPrefEnv();
    }
  }
);
