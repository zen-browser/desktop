/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { gZenSpaceRoutingManager } = ChromeUtils.importESModule(
  "resource:///modules/zen/spacerouting/ZenSpaceRoutingManager.sys.mjs"
);

async function addMergeTab(workspaceId, url) {
  const tab = BrowserTestUtils.addTab(gBrowser, url, {
    skipAnimation: true,
  });
  tab.setAttribute("zen-workspace-id", workspaceId);
  gZenWorkspaces.moveTabToWorkspace(tab, workspaceId);
  return tab;
}

function clearSpaceMergeRoutes() {
  for (const route of gZenSpaceRoutingManager.getAllRoutes()) {
    gZenSpaceRoutingManager.removeRoute(route.id);
  }
  gZenSpaceRoutingManager.saveRoutes();
  gZenSpaceRoutingManager.setDefaultExternalRoute("little-window");
}

add_task(async function test_mergeSpacesMovesEverythingIntoActiveTarget() {
  await gZenWorkspaces.promiseInitialized;
  clearSpaceMergeRoutes();
  const target = await gZenWorkspaces.createAndSaveWorkspace("Merge Target");
  const targetTab = await addMergeTab(target.uuid, "data:text/html,target-tab");
  const source = await gZenWorkspaces.createAndSaveWorkspace("Merge Source");

  let bookmark;
  let route;
  try {
    const directPinned = await addMergeTab(
      source.uuid,
      "data:text/html,direct-pinned"
    );
    gBrowser.pinTab(directPinned);
    directPinned.setAttribute("zen-workspace-id", source.uuid);

    const folderTab = await addMergeTab(
      source.uuid,
      "data:text/html,folder-tab"
    );
    const outer = await gZenFolders.createFolder([folderTab], {
      renameFolder: false,
      label: "Outer",
      workspaceId: source.uuid,
    });
    const subTab = await addMergeTab(source.uuid, "data:text/html,sub-tab");
    const inner = await gZenFolders.createFolder([subTab], {
      renameFolder: false,
      label: "Inner",
      workspaceId: source.uuid,
    });
    outer.tabs[0].after(inner);

    const normalOne = await addMergeTab(
      source.uuid,
      "data:text/html,normal-one"
    );
    const normalTwo = await addMergeTab(
      source.uuid,
      "data:text/html,normal-two"
    );

    bookmark = await PlacesUtils.bookmarks.insert({
      parentGuid: PlacesUtils.bookmarks.unfiledGuid,
      title: "Merge bookmark",
      url: Services.io.newURI("https://example.com/merge-bookmark"),
    });
    const state = new PlacesUIUtils.BookmarkState({
      info: {
        itemGuid: bookmark.guid,
        parentGuid: bookmark.parentGuid,
        title: bookmark.title,
        uri: Services.io.newURI(bookmark.url.href),
      },
    });
    await state._workspacesChanged([source.uuid]);
    await state.save();

    route = gZenSpaceRoutingManager.createNewRoute();
    route.reference = "merge-route.example";
    route.openIn = source.uuid;
    route.matchType = "contains";
    gZenSpaceRoutingManager.updateRoute(route);
    gZenSpaceRoutingManager.saveRoutes();

    const preview = await gZenWorkspaces.previewSpaceMerge(
      source.uuid,
      target.uuid
    );
    Assert.ok(preview, "The source and target can be merged");
    Assert.equal(preview.sourceName, "Merge Source", "Source is reported");
    Assert.equal(preview.targetName, "Merge Target", "Target is reported");
    Assert.equal(preview.pinnedTabs, 3, "Pinned tabs are counted");
    Assert.equal(preview.normalTabs, 2, "Normal tabs are counted");
    Assert.equal(preview.folders, 2, "Folders are counted");
    Assert.equal(preview.topLevelFolders, 1, "Top-level folders are counted");
    Assert.equal(preview.subfolders, 1, "Subfolders are counted");
    Assert.equal(preview.bookmarks, 1, "Bookmarks are counted");
    Assert.equal(preview.routingRules, 1, "Routing rules are counted");

    const report = await gZenWorkspaces.mergeSpaces(source.uuid, target.uuid);
    Assert.ok(report, "The merge returns a report");
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(source.uuid),
      null,
      "The source space is removed"
    );
    Assert.ok(
      !document.getElementById(source.uuid),
      "The source space element is removed"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      target.uuid,
      "An active source switches to the target"
    );
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(target.uuid).name,
      "Merge Target",
      "The target keeps its metadata"
    );

    const targetElement = gZenWorkspaces.workspaceElement(target.uuid);
    Assert.equal(
      targetTab.getAttribute("zen-workspace-id"),
      target.uuid,
      "Existing target tabs stay in the target"
    );
    for (const tab of [directPinned, folderTab, subTab, normalOne, normalTwo]) {
      Assert.equal(
        tab.getAttribute("zen-workspace-id"),
        target.uuid,
        `Tab ${tab.id} belongs to the target`
      );
      Assert.ok(tab.isConnected, `Tab ${tab.id} stays open`);
    }
    Assert.equal(
      document.getElementById(outer.id)?.parentElement,
      targetElement.pinnedTabsContainer,
      "The top-level folder moved into the target pinned section"
    );
    Assert.equal(
      document.getElementById(outer.id)?.getAttribute("zen-workspace-id"),
      target.uuid,
      "The folder belongs to the target"
    );
    Assert.equal(
      document.getElementById(inner.id)?.group,
      document.getElementById(outer.id),
      "Nested folders keep their nesting"
    );
    Assert.equal(
      document.getElementById(inner.id)?.getAttribute("zen-workspace-id"),
      target.uuid,
      "Nested folders belong to the target"
    );
    Assert.less(
      targetTab.index,
      normalOne.index,
      "Moved normal tabs are appended after existing target tabs"
    );
    Assert.less(
      normalOne.index,
      normalTwo.index,
      "Moved normal tabs keep their order"
    );

    Assert.deepEqual(
      await ZenWorkspaceBookmarksStorage.getBookmarkWorkspaces(bookmark.guid),
      [target.uuid],
      "The bookmark association moved to the target"
    );
    Assert.equal(
      gZenSpaceRoutingManager.getRoute(route.id).openIn,
      target.uuid,
      "The routing rule was retargeted to the target"
    );
  } finally {
    if (route) {
      gZenSpaceRoutingManager.removeRoute(route.id);
    }
    clearSpaceMergeRoutes();
    if (bookmark) {
      await PlacesUtils.bookmarks.remove(bookmark);
    }
    if (gZenWorkspaces.getWorkspaceFromId(source.uuid)) {
      await gZenWorkspaces.removeWorkspace(source.uuid);
    }
    if (gZenWorkspaces.getWorkspaceFromId(target.uuid)) {
      await gZenWorkspaces.removeWorkspace(target.uuid);
    }
  }
});

add_task(async function test_mergeSpacesInactiveSourceKeepsActiveSpace() {
  await gZenWorkspaces.promiseInitialized;
  const target = await gZenWorkspaces.createAndSaveWorkspace("Inactive Target");
  const source = await gZenWorkspaces.createAndSaveWorkspace(
    "Inactive Source",
    undefined,
    true
  );
  try {
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      target.uuid,
      "The target is active before the merge"
    );
    const tab = await addMergeTab(source.uuid, "data:text/html,inactive");
    const preview = await gZenWorkspaces.previewSpaceMerge(
      source.uuid,
      target.uuid
    );
    Assert.equal(preview.normalTabs, 1, "The source tab is counted");
    await gZenWorkspaces.mergeSpaces(source.uuid, target.uuid);
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      target.uuid,
      "Merging an inactive source does not change the active space"
    );
    Assert.equal(
      tab.getAttribute("zen-workspace-id"),
      target.uuid,
      "The moved tab belongs to the target"
    );
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(source.uuid),
      null,
      "The inactive source space is removed"
    );
  } finally {
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});

add_task(async function test_mergeSpacesPreservesSplitView() {
  await gZenWorkspaces.promiseInitialized;
  const target = await gZenWorkspaces.createAndSaveWorkspace("Split Target");
  const source = await gZenWorkspaces.createAndSaveWorkspace("Split Source");
  try {
    const tabOne = await addMergeTab(source.uuid, "data:text/html,split-one");
    const tabTwo = await addMergeTab(source.uuid, "data:text/html,split-two");
    const activated = BrowserTestUtils.waitForEvent(
      window,
      "ZenViewSplitter:SplitViewActivated"
    );
    gZenViewSplitter.splitTabs([tabOne, tabTwo], "grid");
    await activated;
    await new Promise(resolve => setTimeout(resolve, 100));
    const group = tabOne.group;
    Assert.ok(
      group?.hasAttribute("split-view-group"),
      "The source tabs are in a split view"
    );
    const preview = await gZenWorkspaces.previewSpaceMerge(
      source.uuid,
      target.uuid
    );
    Assert.equal(preview.splitViews, 1, "The split view is counted");
    await gZenWorkspaces.mergeSpaces(source.uuid, target.uuid);
    Assert.ok(
      group.isConnected && group.hasAttribute("split-view-group"),
      "The split view survives the merge"
    );
    Assert.equal(
      group.getAttribute("zen-workspace-id"),
      target.uuid,
      "The split group belongs to the target"
    );
    Assert.equal(
      tabOne.getAttribute("zen-workspace-id"),
      target.uuid,
      "Split member one belongs to the target"
    );
    Assert.equal(
      tabTwo.getAttribute("zen-workspace-id"),
      target.uuid,
      "Split member two belongs to the target"
    );
  } finally {
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});

add_task(async function test_requestSpaceMergeConfirmsAndPopulatesMenu() {
  await gZenWorkspaces.promiseInitialized;
  const target = await gZenWorkspaces.createAndSaveWorkspace("Confirm Target");
  const source = await gZenWorkspaces.createAndSaveWorkspace("Confirm Source");
  try {
    const tab = await addMergeTab(source.uuid, "data:text/html,confirm-tab");
    const popup = document.getElementById("zenWorkspaceMoreActions");
    gZenWorkspaces.updateWorkspaceActionsMenu({ target: popup });
    const mergeMenu = document.getElementById("context_zenMergeWorkspace");
    const mergePopup = document.getElementById(
      "context_zenMergeWorkspacePopup"
    );
    Assert.ok(
      !mergeMenu.hidden,
      "The merge menu is shown when another space exists"
    );
    const targetItem = [...mergePopup.children].find(
      item => item.getAttribute("zen-workspace-id") === target.uuid
    );
    Assert.ok(targetItem, "The target space is listed in the merge submenu");
    Assert.equal(targetItem.label, "Confirm Target", "The target is labelled");
    Assert.ok(
      ![...mergePopup.children].some(
        item => item.getAttribute("zen-workspace-id") === source.uuid
      ),
      "The source space is not offered as a merge target"
    );

    const cancelRequest = gZenWorkspaces.requestSpaceMerge(
      source.uuid,
      target.uuid
    );
    await TestUtils.waitForCondition(
      () => document.querySelector("dialog.zen-merge-dialog")?.open,
      "The Zen merge dialog opens"
    );
    const dialog = document.querySelector("dialog.zen-merge-dialog");
    const title = dialog.querySelector(".zen-merge-dialog-title").textContent;
    const subtitle = dialog.querySelector(
      ".zen-merge-dialog-subtitle"
    ).textContent;
    Assert.ok(
      title.includes("Confirm Source") && title.includes("Confirm Target"),
      "The dialog title names source and target"
    );
    Assert.ok(
      subtitle.includes("Confirm Source") &&
        subtitle.includes("Confirm Target"),
      "The dialog subtitle substitutes both names"
    );
    Assert.ok(
      !subtitle.includes("{$source}") && !subtitle.includes("{$target}"),
      "No raw Fluent variables remain in the dialog"
    );
    Assert.equal(
      dialog.querySelectorAll(".zen-merge-dialog-stat").length,
      7,
      "All merge stats are shown"
    );
    dialog.querySelector(".zen-merge-dialog-cancel").click();
    Assert.equal(
      await cancelRequest,
      false,
      "Cancelling the dialog does not merge"
    );
    Assert.ok(
      gZenWorkspaces.getWorkspaceFromId(source.uuid),
      "Cancelling keeps the source space"
    );
    Assert.equal(
      tab.getAttribute("zen-workspace-id"),
      source.uuid,
      "Cancelling keeps the tab in the source"
    );

    const confirmRequest = gZenWorkspaces.requestSpaceMerge(
      source.uuid,
      target.uuid
    );
    await TestUtils.waitForCondition(
      () => document.querySelector("dialog.zen-merge-dialog")?.open,
      "The Zen merge dialog opens again"
    );
    document
      .querySelector("dialog.zen-merge-dialog")
      .querySelector(".zen-merge-dialog-confirm")
      .click();
    Assert.equal(await confirmRequest, true, "Confirming the dialog merges");
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(source.uuid),
      null,
      "Confirming removes the source space"
    );
    Assert.equal(
      tab.getAttribute("zen-workspace-id"),
      target.uuid,
      "Confirming moves the tab into the target"
    );
    gZenUIManager.hideToast("zen-workspaces-merge-toast");
  } finally {
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});

add_task(async function test_undoLastSpaceMergeRestoresState() {
  await gZenWorkspaces.promiseInitialized;
  clearSpaceMergeRoutes();
  const target = await gZenWorkspaces.createAndSaveWorkspace("Undo Target");
  const targetTab = await addMergeTab(
    target.uuid,
    "data:text/html,undo-target"
  );
  const source = await gZenWorkspaces.createAndSaveWorkspace("Undo Source");
  let bookmark;
  let route;
  try {
    const sourceTab = await addMergeTab(source.uuid, "data:text/html,undo-tab");
    bookmark = await PlacesUtils.bookmarks.insert({
      parentGuid: PlacesUtils.bookmarks.unfiledGuid,
      title: "Undo bookmark",
      url: Services.io.newURI("https://example.com/undo-bookmark"),
    });
    const state = new PlacesUIUtils.BookmarkState({
      info: {
        itemGuid: bookmark.guid,
        parentGuid: bookmark.parentGuid,
        title: bookmark.title,
        uri: Services.io.newURI(bookmark.url.href),
      },
    });
    await state._workspacesChanged([source.uuid]);
    await state.save();
    route = gZenSpaceRoutingManager.createNewRoute();
    route.reference = "undo-route.example";
    route.openIn = source.uuid;
    route.matchType = "contains";
    gZenSpaceRoutingManager.updateRoute(route);
    gZenSpaceRoutingManager.saveRoutes();

    const orderBefore = gZenWorkspaces.getWorkspaces().map(ws => ws.uuid);
    await gZenWorkspaces.mergeSpaces(source.uuid, target.uuid);
    Assert.ok(
      gZenWorkspaces.canUndoLastSpaceMerge(),
      "The merge can be undone"
    );
    Assert.equal(
      await gZenWorkspaces.undoLastSpaceMerge(),
      true,
      "Undoing the merge succeeds"
    );
    Assert.ok(
      gZenWorkspaces.canUndoLastSpaceMerge() === false,
      "The undo is consumed"
    );
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(source.uuid)?.name,
      "Undo Source",
      "The source space is restored with its metadata"
    );
    Assert.deepEqual(
      gZenWorkspaces.getWorkspaces().map(ws => ws.uuid),
      orderBefore,
      "The source returns to its original position"
    );
    Assert.equal(
      sourceTab.getAttribute("zen-workspace-id"),
      source.uuid,
      "The moved tab returns to the source"
    );
    Assert.equal(
      sourceTab.parentElement?.closest("zen-workspace")?.id,
      source.uuid,
      "The moved tab is in the source strip again"
    );
    Assert.equal(
      targetTab.getAttribute("zen-workspace-id"),
      target.uuid,
      "The target tab stays in the target"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      source.uuid,
      "The originally active source space becomes active again"
    );
    Assert.deepEqual(
      await ZenWorkspaceBookmarksStorage.getBookmarkWorkspaces(bookmark.guid),
      [source.uuid],
      "The bookmark association is restored"
    );
    Assert.equal(
      gZenSpaceRoutingManager.getRoute(route.id).openIn,
      source.uuid,
      "The routing rule is restored"
    );
    Assert.equal(
      await gZenWorkspaces.undoLastSpaceMerge(),
      false,
      "A second undo does nothing"
    );
  } finally {
    if (route) {
      gZenSpaceRoutingManager.removeRoute(route.id);
    }
    clearSpaceMergeRoutes();
    if (bookmark) {
      await PlacesUtils.bookmarks.remove(bookmark);
    }
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});

add_task(async function test_undoAbortsWhenMovedItemIsGone() {
  await gZenWorkspaces.promiseInitialized;
  const target =
    await gZenWorkspaces.createAndSaveWorkspace("Undo Fail Target");
  const source =
    await gZenWorkspaces.createAndSaveWorkspace("Undo Fail Source");
  try {
    const tab = await addMergeTab(source.uuid, "data:text/html,undo-fail");
    await gZenWorkspaces.mergeSpaces(source.uuid, target.uuid);
    gBrowser.removeTab(tab);
    Assert.equal(
      await gZenWorkspaces.undoLastSpaceMerge(),
      false,
      "Undo is refused after a moved tab was closed"
    );
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(source.uuid),
      null,
      "The source is not recreated after a failed undo"
    );
  } finally {
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});

add_task(async function test_mergeSpacesRejectsInvalidTargets() {
  await gZenWorkspaces.promiseInitialized;
  const space = await gZenWorkspaces.createAndSaveWorkspace("Same Space");
  try {
    Assert.equal(
      gZenWorkspaces.canMergeSpaces(space.uuid, space.uuid),
      false,
      "A space cannot merge into itself"
    );
    Assert.equal(
      await gZenWorkspaces.previewSpaceMerge(space.uuid, space.uuid),
      null,
      "Self merge has no preview"
    );
    Assert.equal(
      await gZenWorkspaces.mergeSpaces(space.uuid, space.uuid),
      null,
      "Self merge does nothing"
    );
    Assert.equal(
      await gZenWorkspaces.mergeSpaces(space.uuid, "missing-space"),
      null,
      "Merging into a missing space does nothing"
    );
  } finally {
    if (gZenWorkspaces.getWorkspaceFromId(space.uuid)) {
      await gZenWorkspaces.removeWorkspace(space.uuid);
    }
  }
});
