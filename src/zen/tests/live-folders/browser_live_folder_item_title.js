/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  ZenLiveFoldersManager:
    "resource:///modules/zen/ZenLiveFoldersManager.sys.mjs",
});

const ITEM_URL = "https://example.com/live-folder-item";

// The manager only reads the id and state of a live folder when applying
// fetched items, so a plain object is enough to drive it directly.
async function createTestLiveFolder() {
  const folder = await gZenFolders.createFolder([], {
    label: "Live folder test",
    isLiveFolder: true,
  });
  return {
    folder,
    liveFolder: { id: folder.id, state: {}, requestSave() {} },
  };
}

// Folders hold a hidden placeholder tab, so only count the item tabs.
function getItemTabs(folder) {
  return folder.tabs.filter(t => t.hasAttribute("zen-live-folder-item-id"));
}

async function fetchItems(liveFolder, folder, items) {
  ZenLiveFoldersManager.onLiveFolderFetch(liveFolder, items);
  await TestUtils.waitForCondition(
    () => getItemTabs(folder).length === items.length,
    "the folder to contain the fetched items"
  );
}

async function getItemTab(liveFolder, folder) {
  const tab = getItemTabs(folder).find(
    t => t.getAttribute("zen-live-folder-item-id") === `${liveFolder.id}:1`
  );
  await TestUtils.waitForCondition(
    () => tab._zenPinnedInitialState?.entry,
    "the item's pinned state to be stored"
  );
  return tab;
}

async function cleanup(liveFolder, folder) {
  ZenLiveFoldersManager.onLiveFolderFetch(liveFolder, []);
  await TestUtils.waitForCondition(
    () => !getItemTabs(folder).length,
    "the folder to be emptied"
  );
  const removed = BrowserTestUtils.waitForEvent(folder, "TabGroupRemoved");
  folder.delete();
  await removed;
}

add_task(async function test_RenamedItemUpdatesUnloadedTab() {
  const { folder, liveFolder } = await createTestLiveFolder();
  try {
    await fetchItems(liveFolder, folder, [
      { id: "1", title: "Old title", url: ITEM_URL },
    ]);
    const tab = await getItemTab(liveFolder, folder);
    Assert.equal(tab.label, "Old title", "The tab starts with the old title");

    await fetchItems(liveFolder, folder, [
      { id: "1", title: "New title", url: ITEM_URL },
    ]);

    Assert.equal(
      tab._zenPinnedInitialState.entry.title,
      "New title",
      "The stored pinned entry gets the new title"
    );
    Assert.equal(
      tab._zenPinnedInitialState.entry.url,
      ITEM_URL,
      "The stored pinned entry keeps its URL"
    );
    await TestUtils.waitForCondition(
      () => tab.label === "New title",
      "the unloaded tab's label to show the new title"
    );
  } finally {
    await cleanup(liveFolder, folder);
  }
});

add_task(async function test_RenamedItemSurvivesClosingLoadedTab() {
  const { folder, liveFolder } = await createTestLiveFolder();
  const previousTab = gBrowser.selectedTab;
  try {
    await fetchItems(liveFolder, folder, [
      { id: "1", title: "Old title", url: ITEM_URL },
    ]);
    const tab = await getItemTab(liveFolder, folder);

    // Load the item, as the user opening it would.
    gBrowser.selectedTab = tab;
    await BrowserTestUtils.browserLoaded(tab.linkedBrowser);

    await fetchItems(liveFolder, folder, [
      { id: "1", title: "New title", url: ITEM_URL },
    ]);
    Assert.equal(
      tab._zenPinnedInitialState.entry.title,
      "New title",
      "The stored pinned entry gets the new title while the tab is loaded"
    );

    // Closing a pinned tab resets it to its stored entry.
    gBrowser.selectedTab = previousTab;
    gZenPinnedTabManager.resetPinnedTab(tab);

    await TestUtils.waitForCondition(
      () => tab.label === "New title",
      "the closed tab's label to show the new title, not the original one"
    );
  } finally {
    gBrowser.selectedTab = previousTab;
    await cleanup(liveFolder, folder);
  }
});
