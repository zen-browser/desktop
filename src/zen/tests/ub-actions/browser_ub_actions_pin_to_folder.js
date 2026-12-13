/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});
const { PromiseTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/PromiseTestUtils.sys.mjs"
);

PromiseTestUtils.allowMatchingRejectionsGlobally(/menu-bookmark-tab/);

let gHome;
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

function createFolderIn(space, label) {
  const filler = BrowserTestUtils.addTab(gBrowser, "data:text/html,filler", {
    skipAnimation: true,
  });
  return gZenFolders.createFolder([filler], {
    renameFolder: false,
    label,
    workspaceId: space.uuid,
  });
}

async function removeFolder(folder) {
  await folder.delete();
  await TestUtils.waitForCondition(
    () => !folder.isConnected,
    "The folder is removed"
  );
}

function openSelectedTab(options = {}) {
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,pin", {
    skipAnimation: true,
    ...options,
  });
  gBrowser.selectedTab = tab;
  return tab;
}

async function search(value) {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value,
  });
  const rows = [];
  const count = UrlbarTestUtils.getResultCount(window);
  for (let i = 0; i < count; i++) {
    const details = await UrlbarTestUtils.getDetailsOfResultAt(window, i);
    rows.push({ index: i, result: details.result });
  }
  return rows;
}

function folderRows(rows) {
  return rows.filter(row => row.result.payload.folderId);
}

async function cleanUp(folders, tabs) {
  await UrlbarTestUtils.promisePopupClose(window);
  if (gZenWorkspaces.activeWorkspace !== gHome.uuid) {
    await gZenWorkspaces.changeWorkspaceWithID(gHome.uuid);
  }
  for (const tab of tabs) {
    BrowserTestUtils.removeTab(tab);
  }
  for (const folder of folders) {
    if (folder.isConnected) {
      await removeFolder(folder);
    }
  }
  for (const uuid of gCreatedSpaces) {
    await gZenWorkspaces.removeWorkspace(uuid);
  }
  gCreatedSpaces = [];
}

add_setup(async function () {
  gHome = gZenWorkspaces.getActiveWorkspace();
});

add_task(async function test_Pin_To_Folder_Entry_Matches() {
  const research = await createFolderIn(gHome, "Research");
  const tab = openSelectedTab();
  const expectedName = `Research (${gHome.name})`;

  for (const query of ["pin res", "research"]) {
    const rows = folderRows(await search(query));
    Assert.equal(rows.length, 1, `"${query}" finds the folder entry`);
    const { result } = rows[0];
    Assert.equal(result.providerName, "ZenUrlbarProviderSpaces");
    ok(!result.heuristic, "A folder entry is never the default result");
    Assert.equal(result.payload.title, "Pin to Folder");
    Assert.equal(result.payload.prettyName, expectedName);
    Assert.equal(result.payload.folderId, research.id);
  }

  await cleanUp([research], [tab]);
});

add_task(async function test_Same_Name_Distinct_Labels() {
  const work = await createSpace("Work");
  const homeResearch = await createFolderIn(gHome, "Research");
  const workResearch = await createFolderIn(work, "Research");
  const tab = openSelectedTab();

  const names = folderRows(await search("pin research"))
    .map(row => row.result.payload.prettyName)
    .sort();
  Assert.deepEqual(
    names,
    [`Research (${gHome.name})`, "Research (Work)"].sort(),
    "Folders with the same name are told apart by their space"
  );

  await cleanUp([homeResearch, workResearch], [tab]);
});

add_task(async function test_Container_Tab_Only_Gets_Matching_Spaces() {
  const work = await createSpace("Work", 1);
  const homeResearch = await createFolderIn(gHome, "Research");
  const workResearch = await createFolderIn(work, "Research");

  const tab = openSelectedTab();
  Assert.deepEqual(
    folderRows(await search("pin research")).map(
      row => row.result.payload.folderId
    ),
    [homeResearch.id],
    "A tab without a container isn't offered the container space's folder"
  );

  const containerTab = openSelectedTab({ userContextId: 1 });
  Assert.deepEqual(
    folderRows(await search("pin research")).map(
      row => row.result.payload.folderId
    ),
    [workResearch.id],
    "A container tab is only offered folders in spaces using its container"
  );

  await cleanUp([homeResearch, workResearch], [tab, containerTab]);
});

add_task(async function test_Pin_To_Folder_Engagement() {
  const work = await createSpace("Work");
  const research = await createFolderIn(work, "Research");
  const tab = openSelectedTab();

  const row = folderRows(await search("pin research")).find(
    ({ result }) => result.payload.prettyName === "Research (Work)"
  );
  ok(row, "The Work folder has an entry");
  UrlbarTestUtils.setSelectedRowIndex(window, row.index);
  await UrlbarTestUtils.promisePopupClose(window, () =>
    EventUtils.synthesizeKey("KEY_Enter")
  );
  await TestUtils.waitForCondition(
    () => gZenWorkspaces.activeWorkspace === work.uuid,
    "The folder's space becomes active"
  );

  ok(tab.pinned, "The tab is pinned");
  Assert.equal(tab.group, research, "The tab is in the folder");
  Assert.equal(gBrowser.selectedTab, tab, "The tab stays selected");

  await cleanUp([research], [tab]);
});

add_task(async function test_No_Entry_On_Empty_Tab() {
  const research = await createFolderIn(gHome, "Research");
  const tab = openSelectedTab();
  gBrowser.selectedTab = gZenWorkspaces._emptyTab;

  Assert.deepEqual(
    folderRows(await search("pin research")),
    [],
    "The empty tab gets no folder entries"
  );

  await cleanUp([research], [tab]);
});

add_task(async function test_Space_Entries_Unchanged() {
  const work = await createSpace("Work");

  const row = (await search("work")).find(
    ({ result }) => result.payload.workspaceId === work.uuid
  );
  ok(row, "Typing the space name still finds its Focus on entry");
  Assert.equal(row.result.payload.prettyName, "Work");

  await cleanUp([], []);
});
