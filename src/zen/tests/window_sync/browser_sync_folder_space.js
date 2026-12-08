/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_MirroredFolderKeepsItsOwnSpace() {
  await gZenWorkspaces.promiseInitialized;
  const spaceA = await gZenWorkspaces.createAndSaveWorkspace("space A");
  const spaceB = await gZenWorkspaces.createAndSaveWorkspace("space B");

  try {
    await withNewSyncedWindow(async win => {
      await gZenWorkspaces.changeWorkspace(spaceB);
      await win.gZenWorkspaces.changeWorkspace(spaceA);
      Assert.equal(
        win.gZenWorkspaces.activeWorkspace,
        spaceA.uuid,
        "The other window shows a different space"
      );

      const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,folder");
      const folder = await gZenFolders.createFolder([tab], {
        renameFolder: false,
        label: "mirrored",
      });
      Assert.equal(
        folder.getAttribute("zen-workspace-id"),
        spaceB.uuid,
        "The folder is created in the space its window shows"
      );

      await TestUtils.waitForCondition(
        () => gZenWindowSync.getItemFromWindow(win, folder.id),
        "the folder is mirrored into the other window"
      );
      const mirror = gZenWindowSync.getItemFromWindow(win, folder.id);

      Assert.equal(
        mirror.getAttribute("zen-workspace-id"),
        spaceB.uuid,
        "The copy keeps the space the folder was created in"
      );
      Assert.notEqual(
        mirror.getAttribute("zen-workspace-id"),
        win.gZenWorkspaces.activeWorkspace,
        "and not the space the mirroring window happened to show"
      );

      const stored = win.gZenFolders
        .storeDataForSessionStore()
        .find(f => f.id === folder.id);
      Assert.equal(
        stored?.workspaceId,
        spaceB.uuid,
        "The other window would store the right space for it"
      );

      await folder.delete();
    });
  } finally {
    await gZenWorkspaces.removeWorkspace(spaceA.uuid);
    await gZenWorkspaces.removeWorkspace(spaceB.uuid);
  }
});

add_task(async function test_MirroredFolderKeepsTheLiveFlag() {
  await gZenWorkspaces.promiseInitialized;

  await withNewSyncedWindow(async win => {
    const folder = await gZenFolders.createFolder([], {
      renameFolder: false,
      label: "live",
      isLiveFolder: true,
    });
    Assert.ok(folder.isLiveFolder, "The folder is a live folder");

    await TestUtils.waitForCondition(
      () => gZenWindowSync.getItemFromWindow(win, folder.id),
      "the live folder is mirrored into the other window"
    );
    const mirror = gZenWindowSync.getItemFromWindow(win, folder.id);
    Assert.ok(mirror.isLiveFolder, "The copy is a live folder too");

    await folder.delete();
  });
});

add_task(async function test_FolderMovedWithoutSwitchingMovesInOtherWindows() {
  await gZenWorkspaces.promiseInitialized;
  await SpecialPowers.pushPrefEnv({
    set: [["zen.workspaces.stay-when-moving-background-tabs", true]],
  });
  const spaceA = await gZenWorkspaces.createAndSaveWorkspace("space A");
  const spaceB = await gZenWorkspaces.createAndSaveWorkspace("space B");

  try {
    await withNewSyncedWindow(async win => {
      const tabs = [];
      let folder;
      try {
        // Set everything up from this window, as sync drops events from one
        // window while it handles another's. The other window gets the pinned
        // tab through sync, which can place it ahead of its space's hidden
        // start marker, and moves the folder from there.
        await win.gZenWorkspaces.changeWorkspace(spaceA);
        await gZenWorkspaces.changeWorkspace(spaceB);
        const pinned = await BrowserTestUtils.openNewForegroundTab(
          gBrowser,
          "data:text/html,pinned",
          true,
          { skipAnimation: true }
        );
        tabs.push(pinned);
        gBrowser.pinTab(pinned);
        await gZenWorkspaces.changeWorkspace(spaceA);
        const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,folder");
        tabs.push(tab);
        folder = await gZenFolders.createFolder([tab], {
          renameFolder: false,
          label: "moved",
        });
        await TestUtils.waitForCondition(
          () =>
            gZenWindowSync
              .getItemFromWindow(win, pinned.id)
              ?.getAttribute("pinned") === "true" &&
            gZenWindowSync.getItemFromWindow(win, folder.id) &&
            gZenWindowSync.getItemFromWindow(win, tab.id),
          "the pinned tab and the folder are mirrored into the other window"
        );
        const mirror = gZenWindowSync.getItemFromWindow(win, folder.id);

        Assert.ok(
          !win.gZenWorkspaces.shouldFollowMovedTabs(mirror.tabs),
          "Moving a folder without the viewed tab stays"
        );
        win.gZenFolders.changeFolderToSpace(mirror, spaceB.uuid, {
          stay: true,
        });
        Assert.equal(
          win.gZenWorkspaces.activeWorkspace,
          spaceA.uuid,
          "The window that moved the folder stays in its space"
        );

        await TestUtils.waitForCondition(
          () =>
            folder.getAttribute("zen-workspace-id") === spaceB.uuid &&
            gZenWorkspaces
              .workspaceElement(spaceB.uuid)
              .pinnedTabsContainer.contains(folder),
          "the folder moves to the new space in this window"
        );
        Assert.equal(
          tab.getAttribute("zen-workspace-id"),
          spaceB.uuid,
          "Its tab is in the new space"
        );
        const stored = gZenFolders
          .storeDataForSessionStore()
          .find(f => f.id === folder.id);
        Assert.equal(
          stored?.workspaceId,
          spaceB.uuid,
          "This window would store the new space for it"
        );

        const above = (item, other) =>
          item.compareDocumentPosition(other) &
          Node.DOCUMENT_POSITION_FOLLOWING;
        Assert.ok(
          above(mirror, gZenWindowSync.getItemFromWindow(win, pinned.id)),
          "The folder is above the space's pinned tab where it was moved"
        );
        await TestUtils.waitForCondition(
          () => above(folder, pinned),
          "the folder is above the space's pinned tab in this window"
        );
      } finally {
        await folder?.delete();
        for (const tab of tabs) {
          if (tab.isConnected) {
            BrowserTestUtils.removeTab(tab);
          }
        }
      }
    });
  } finally {
    await gZenWorkspaces.removeWorkspace(spaceA.uuid);
    await gZenWorkspaces.removeWorkspace(spaceB.uuid);
    await SpecialPowers.popPrefEnv();
  }
});
