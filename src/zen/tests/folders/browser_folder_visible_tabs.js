/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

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
    set: [["zen.folders.collapse-on-tab-switch", true]],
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
