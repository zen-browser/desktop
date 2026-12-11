/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  ZenLiveFoldersManager:
    "resource:///modules/zen/ZenLiveFoldersManager.sys.mjs",
  nsZenLiveFolderProvider: "resource:///modules/zen/ZenLiveFolder.sys.mjs",
});

function getLiveFolderItemTabs(folder) {
  return folder.tabs.filter(tab => tab.hasAttribute("zen-live-folder-item-id"));
}

async function createTestLiveFolder(label = "Test Live Folder") {
  await ZenLiveFoldersManager.stateRestored.promise;
  const folder = gZenFolders.createFolder([], {
    label,
    isLiveFolder: true,
    collapsed: false,
    renameFolder: false,
  });

  const liveFolder = new nsZenLiveFolderProvider({
    id: folder.id,
    manager: ZenLiveFoldersManager,
    state: {
      interval: 60 * 60 * 1000,
      lastFetched: Date.now(),
      options: {},
    },
  });
  liveFolder.serialize = () => ({ state: { ...liveFolder.state } });
  liveFolder.constructor.type = "test";
  ZenLiveFoldersManager.liveFolders.set(folder.id, liveFolder);

  return { folder, liveFolder };
}

async function fetchAndWaitForItems(liveFolder, folder, items, expectedCount) {
  ZenLiveFoldersManager.onLiveFolderFetch(liveFolder, items);
  await TestUtils.waitForCondition(
    () => getLiveFolderItemTabs(folder).length === expectedCount,
    `Expected ${expectedCount} live folder item tab(s)`
  );
}

add_task(async function test_empty_fetch_does_not_dismiss_items() {
  const { folder, liveFolder } = await createTestLiveFolder("Empty Fetch Test");
  const items = [
    { id: "org/repo#1", title: "PR 1", url: "https://example.com/1" },
    { id: "org/repo#2", title: "PR 2", url: "https://example.com/2" },
  ];

  try {
    await fetchAndWaitForItems(liveFolder, folder, items, 2);

    // Simulate a transient empty fetch that removes all current tabs.
    await fetchAndWaitForItems(liveFolder, folder, [], 0);

    Assert.ok(
      !ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#1`),
      "Programmatically removed item 1 should not be marked as dismissed"
    );
    Assert.ok(
      !ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#2`),
      "Programmatically removed item 2 should not be marked as dismissed"
    );

    // Subsequent fetch returning the same items must restore them.
    await fetchAndWaitForItems(liveFolder, folder, items, 2);
    const restoredIds = getLiveFolderItemTabs(folder).map(t =>
      t.getAttribute("zen-live-folder-item-id")
    );
    Assert.deepEqual(
      restoredIds.sort(),
      [`${folder.id}:org/repo#1`, `${folder.id}:org/repo#2`],
      "All items should be restored after a subsequent non-empty fetch"
    );
  } finally {
    ZenLiveFoldersManager.deleteFolder(folder.id, true);
  }
});

add_task(async function test_partial_fetch_does_not_dismiss_removed_items() {
  const { folder, liveFolder } =
    await createTestLiveFolder("Partial Fetch Test");
  const item1 = {
    id: "org/repo#10",
    title: "PR 10",
    url: "https://example.com/10",
  };
  const item2 = {
    id: "org/repo#20",
    title: "PR 20",
    url: "https://example.com/20",
  };

  try {
    await fetchAndWaitForItems(liveFolder, folder, [item1, item2], 2);

    // Filter out item2 on refresh.
    await fetchAndWaitForItems(liveFolder, folder, [item1], 1);

    Assert.ok(
      !ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#20`),
      "Outdated item removed by refresh should not be marked as dismissed"
    );

    // When item2 returns in a later fetch, it should be added back.
    await fetchAndWaitForItems(liveFolder, folder, [item1, item2], 2);
  } finally {
    ZenLiveFoldersManager.deleteFolder(folder.id, true);
  }
});

add_task(async function test_user_closing_tab_still_dismisses_item() {
  const { folder, liveFolder } =
    await createTestLiveFolder("User Dismiss Test");
  const items = [
    { id: "org/repo#30", title: "PR 30", url: "https://example.com/30" },
    { id: "org/repo#31", title: "PR 31", url: "https://example.com/31" },
  ];

  try {
    await fetchAndWaitForItems(liveFolder, folder, items, 2);

    const tabToClose = getLiveFolderItemTabs(folder).find(
      t =>
        t.getAttribute("zen-live-folder-item-id") === `${folder.id}:org/repo#30`
    );
    Assert.ok(tabToClose, "Found tab to manually close");

    gBrowser.removeTab(tabToClose, { animate: false });

    await TestUtils.waitForCondition(
      () =>
        ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#30`),
      "Manually closed live folder tab should be recorded as dismissed"
    );

    // Refreshing with both items should keep the dismissed item hidden.
    await fetchAndWaitForItems(liveFolder, folder, items, 1);
    const remainingIds = getLiveFolderItemTabs(folder).map(t =>
      t.getAttribute("zen-live-folder-item-id")
    );
    Assert.deepEqual(
      remainingIds,
      [`${folder.id}:org/repo#31`],
      "Manually dismissed item should stay hidden on refresh"
    );
  } finally {
    ZenLiveFoldersManager.deleteFolder(folder.id, true);
  }
});

add_task(async function test_empty_fetch_preserves_manual_dismissals_only() {
  const { folder, liveFolder } =
    await createTestLiveFolder("Mixed Dismiss Test");
  const items = [
    { id: "org/repo#35", title: "PR 35", url: "https://example.com/35" },
    { id: "org/repo#36", title: "PR 36", url: "https://example.com/36" },
  ];

  try {
    await fetchAndWaitForItems(liveFolder, folder, items, 2);

    // User manually closes PR 35.
    const tab35 = getLiveFolderItemTabs(folder).find(
      t =>
        t.getAttribute("zen-live-folder-item-id") === `${folder.id}:org/repo#35`
    );
    gBrowser.removeTab(tab35, { animate: false });
    await TestUtils.waitForCondition(
      () =>
        ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#35`),
      "Manually closed PR 35 should be dismissed"
    );

    // Transient empty fetch removes remaining active tab PR 36.
    await fetchAndWaitForItems(liveFolder, folder, [], 0);

    Assert.ok(
      ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#35`),
      "Manual dismissal of PR 35 should be preserved across empty fetch"
    );
    Assert.ok(
      !ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#36`),
      "Active PR 36 removed by empty fetch should not be dismissed"
    );

    // Subsequent fetch restores PR 36 while keeping PR 35 dismissed.
    await fetchAndWaitForItems(liveFolder, folder, items, 1);
    const restoredIds = getLiveFolderItemTabs(folder).map(t =>
      t.getAttribute("zen-live-folder-item-id")
    );
    Assert.deepEqual(
      restoredIds,
      [`${folder.id}:org/repo#36`],
      "Only active PR 36 should be restored; manually dismissed PR 35 stays hidden"
    );
  } finally {
    ZenLiveFoldersManager.deleteFolder(folder.id, true);
  }
});

add_task(async function test_adopted_or_closing_window_does_not_dismiss() {
  const { folder, liveFolder } = await createTestLiveFolder(
    "Adopted Tab Close Test"
  );
  const items = [
    { id: "org/repo#37", title: "PR 37", url: "https://example.com/37" },
  ];

  try {
    await fetchAndWaitForItems(liveFolder, folder, items, 1);
    const tab = getLiveFolderItemTabs(folder)[0];

    // Simulated TabClose during tab adoption into another window.
    ZenLiveFoldersManager.handleEvent({
      type: "TabClose",
      target: tab,
      detail: { adoptedBy: {} },
    });
    Assert.ok(
      !ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#37`),
      "TabClose with adoptedBy should not dismiss live folder item"
    );

    // Simulated TabClose while window is closing.
    window._zenClosingWindow = true;
    try {
      ZenLiveFoldersManager.handleEvent({
        type: "TabClose",
        target: tab,
        detail: {},
      });
    } finally {
      delete window._zenClosingWindow;
    }
    Assert.ok(
      !ZenLiveFoldersManager.dismissedItems.has(`${folder.id}:org/repo#37`),
      "TabClose during window close should not dismiss live folder item"
    );
  } finally {
    ZenLiveFoldersManager.deleteFolder(folder.id, true);
  }
});

add_task(async function test_delete_folder_leaves_no_dismissed_entries() {
  const { folder, liveFolder } =
    await createTestLiveFolder("Delete Folder Test");
  const items = [
    { id: "org/repo#40", title: "PR 40", url: "https://example.com/40" },
  ];

  await fetchAndWaitForItems(liveFolder, folder, items, 1);
  const folderId = folder.id;

  ZenLiveFoldersManager.deleteFolder(folderId, true);
  await TestUtils.waitForTick();

  const staleEntries = Array.from(ZenLiveFoldersManager.dismissedItems).filter(
    id => id.startsWith(`${folderId}:`)
  );
  Assert.deepEqual(
    staleEntries,
    [],
    "Deleting a live folder should not leave dismissed items behind"
  );
});
