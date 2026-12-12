/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { sinon } = ChromeUtils.importESModule(
  "resource://testing-common/Sinon.sys.mjs"
);
const { openGlanceOnTab } = ChromeUtils.importESModule(
  "resource://testing-common/GlanceTestUtils.sys.mjs"
);
const { PromiseTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/PromiseTestUtils.sys.mjs"
);

PromiseTestUtils.allowMatchingRejectionsGlobally(/menu-bookmark-tab/);

let gOriginalSpace;
let gCreatedSpaces = [];

async function createSpace(name, containerTabId = 0) {
  const space = await gZenWorkspaces.createAndSaveWorkspace(
    name,
    undefined,
    true,
    containerTabId
  );
  gCreatedSpaces.push(space.uuid);
  return space;
}

function createFolderIn(space, label, options = {}) {
  const filler = BrowserTestUtils.addTab(gBrowser, "data:text/html,filler", {
    skipAnimation: true,
  });
  return gZenFolders.createFolder([filler], {
    renameFolder: false,
    label,
    workspaceId: space.uuid,
    ...options,
  });
}

async function openSelectedTab(options = {}) {
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,pin", {
    skipAnimation: true,
    ...options,
  });
  gBrowser.selectedTab = tab;
  return tab;
}

async function cleanUp(folders, tabs) {
  if (gZenWorkspaces.activeWorkspace !== gOriginalSpace) {
    await gZenWorkspaces.changeWorkspaceWithID(gOriginalSpace);
  }
  for (const tab of tabs) {
    BrowserTestUtils.removeTab(tab);
  }
  for (const folder of folders) {
    if (folder.isConnected) {
      await removeFolder(folder);
      await TestUtils.waitForCondition(
        () => !folder.isConnected,
        "The folder is removed"
      );
    }
  }
  for (const uuid of gCreatedSpaces) {
    await gZenWorkspaces.removeWorkspace(uuid);
  }
  gCreatedSpaces = [];
}

add_setup(async function () {
  gOriginalSpace = gZenWorkspaces.activeWorkspace;
});

add_task(async function test_Pin_Targets_Filter() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const other = await createSpace("Other");
  const work = await createSpace("Work", 1);
  const locked = await createSpace("Locked");
  const here = await createFolderIn(home, "Here");
  const live = await createFolderIn(home, "Live", { isLiveFolder: true });
  const there = await createFolderIn(other, "There");
  const workFolder = await createFolderIn(work, "Work Folder");
  const secret = await createFolderIn(locked, "Secret");
  const isSpaceLocked = sinon
    .stub(gZenWorkspaces, "isSpaceLocked")
    .callsFake(uuid => uuid === locked.uuid);

  const tab = await openSelectedTab();
  Assert.deepEqual(
    gZenFolders.getPinTargetsForTab(tab).map(folder => folder.label),
    ["Here", "There"],
    "Folders in unlocked spaces sharing the tab's container are targets"
  );

  const containerTab = await openSelectedTab({ userContextId: 1 });
  Assert.deepEqual(
    gZenFolders.getPinTargetsForTab(containerTab).map(folder => folder.label),
    ["Work Folder"],
    "A container tab only gets folders in spaces using its container"
  );

  const emptyTab = gZenWorkspaces._emptyTab;
  ok(emptyTab?.hasAttribute("zen-empty-tab"), "The window has an empty tab");
  Assert.deepEqual(
    gZenFolders.getPinTargetsForTab(emptyTab),
    [],
    "The empty tab has no targets"
  );

  isSpaceLocked.restore();
  await cleanUp([here, live, there, workFolder, secret], [tab, containerTab]);
});

add_task(async function test_Pin_Target_Label() {
  const work = await createSpace("Work");
  const client = await createFolderIn(work, "Client X");
  const research = await createFolderIn(work, "Research");
  client.tabs.at(-1).after(research);

  Assert.equal(
    gZenFolders.getPinTargetLabel(research),
    "Client X / Research (Work)",
    "A nested folder shows its path and space"
  );
  Assert.equal(
    gZenFolders.getPinTargetLabel(client),
    "Client X (Work)",
    "A top-level folder shows its name and space"
  );

  await cleanUp([client], []);
});

add_task(async function test_Pin_To_Folder_In_Other_Space() {
  const other = await createSpace("Other");
  const there = await createFolderIn(other, "There");
  const tab = await openSelectedTab();

  await gZenFolders.pinTabToFolder(tab, there);

  ok(tab.pinned, "The tab is pinned");
  Assert.equal(tab.group, there, "The tab is in the folder");
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    other.uuid,
    "The tab belongs to the folder's space"
  );
  Assert.equal(
    gZenWorkspaces.activeWorkspace,
    other.uuid,
    "The folder's space is active"
  );
  Assert.equal(gBrowser.selectedTab, tab, "The tab stays selected");

  await cleanUp([there], [tab]);
});

add_task(async function test_Moves_Between_Folders() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const other = await createSpace("Other");
  const here = await createFolderIn(home, "Here");
  const there = await createFolderIn(other, "There");
  const tab = await openSelectedTab();
  here.addTabs([tab]);

  ok(
    !gZenFolders.getPinTargetsForTab(tab).includes(here),
    "The tab's own folder is not a target"
  );

  await gZenFolders.pinTabToFolder(tab, there);

  Assert.equal(tab.group, there, "The tab moved to the new folder");
  ok(!here.tabs.includes(tab), "The old folder no longer holds the tab");

  await cleanUp([here, there], [tab]);
});

add_task(async function test_Collapsed_Target_Keeps_Tab_Visible() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const here = await createFolderIn(home, "Here");
  here.collapsed = true;
  const tab = await openSelectedTab();

  await gZenFolders.pinTabToFolder(tab, here);

  Assert.equal(tab.group, here, "The tab is in the collapsed folder");
  Assert.equal(gBrowser.selectedTab, tab, "The tab stays selected");
  await TestUtils.waitForCondition(
    () => tab.getBoundingClientRect().height > 0,
    "The tab stays visible in the collapsed folder"
  );

  await cleanUp([here], [tab]);
});

add_task(async function test_Collapsed_Parent_Keeps_Tab_Visible() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const client = await createFolderIn(home, "Client X");
  const research = await createFolderIn(home, "Research");
  client.tabs.at(-1).after(research);
  await new Promise(resolve => setTimeout(resolve, 0));
  const tab = await openSelectedTab();
  client.collapsed = true;
  await TestUtils.waitForCondition(
    () => !research.tabs[0].getBoundingClientRect().height,
    "The subfolder's tabs are hidden while the parent is collapsed"
  );

  await gZenFolders.pinTabToFolder(tab, research);

  Assert.equal(tab.group, research, "The tab is in the subfolder");
  Assert.equal(gBrowser.selectedTab, tab, "The tab stays selected");
  await TestUtils.waitForCondition(
    () => tab.getBoundingClientRect().height > 0,
    "The tab stays visible under the collapsed parent"
  );

  await cleanUp([client], [tab]);
});

add_task(async function test_Essential_To_Other_Space() {
  const other = await createSpace("Other");
  const there = await createFolderIn(other, "There");
  const tab = await openSelectedTab();
  gZenPinnedTabManager.addToEssentials(tab);
  ok(tab.hasAttribute("zen-essential"), "The tab starts as an Essential");

  await gZenFolders.pinTabToFolder(tab, there);

  ok(!tab.hasAttribute("zen-essential"), "The tab is no longer an Essential");
  Assert.equal(tab.group, there, "The tab is in the folder");
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    other.uuid,
    "The tab belongs to the folder's space"
  );
  Assert.equal(
    gZenWorkspaces.activeWorkspace,
    other.uuid,
    "The folder's space is active"
  );
  Assert.equal(gBrowser.selectedTab, tab, "The tab stays selected");

  await cleanUp([there], [tab]);
});

add_task(async function test_Glance_Pins_Its_Parent() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const here = await createFolderIn(home, "Here");
  const there = await createFolderIn(home, "There");
  const parent = await openSelectedTab();
  here.addTabs([parent]);

  await openGlanceOnTab(window, async glanceTab => {
    Assert.equal(gBrowser.selectedTab, glanceTab, "The glance is selected");
    ok(
      !gZenFolders.getPinTargetsForTab(glanceTab).includes(here),
      "The parent's folder is not a target"
    );

    await gZenFolders.pinTabToFolder(glanceTab, there);

    Assert.equal(parent.group, there, "The glance's parent is in the folder");
    ok(parent.contains(glanceTab), "The glance stays with its parent");
  });

  await cleanUp([here, there], [parent]);
});

add_task(async function test_Split_View_Moves_Together() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const here = await createFolderIn(home, "Here");
  const first = await openSelectedTab();
  const second = BrowserTestUtils.addTab(gBrowser, "data:text/html,second", {
    skipAnimation: true,
  });
  const activated = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  gZenViewSplitter.splitTabs([first, second], "vsep");
  await activated;
  gBrowser.selectedTab = first;

  await gZenFolders.pinTabToFolder(first, here);

  ok(first.pinned && second.pinned, "Both split tabs are pinned");
  Assert.equal(second.group, first.group, "The split stays together");
  Assert.equal(first.group.group, here, "The split is in the folder");

  gZenViewSplitter.unsplitCurrentView();
  await cleanUp([here], [first, second]);
});
