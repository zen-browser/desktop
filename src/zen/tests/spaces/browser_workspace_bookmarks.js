/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

/* eslint-disable mozilla/no-arbitrary-setTimeout */

"use strict";

const TEST_URL = "about:buildconfig";
const TEST_URI = Services.io.newURI(TEST_URL);

function getToolbarNodeForItemGuid(aItemTitle) {
  var children = document.getElementById("PlacesToolbarItems").children;
  for (let child of children) {
    if (aItemTitle == child._placesNode.title) {
      return child;
    }
  }
  return null;
}

function isToolbarVisible(aToolbar) {
  let hidingAttribute =
    aToolbar.getAttribute("type") == "menubar" ? "autohide" : "collapsed";
  let hidingValue = aToolbar.getAttribute(hidingAttribute)?.toLowerCase();
  // Check for both collapsed="true" and collapsed="collapsed"
  return hidingValue !== "true" && hidingValue !== hidingAttribute;
}

function promiseSetToolbarVisibility(aToolbar, aVisible) {
  if (isToolbarVisible(aToolbar) != aVisible) {
    let visibilityChanged = TestUtils.waitForCondition(
      () => aToolbar.collapsed != aVisible
    );
    setToolbarVisibility(aToolbar, aVisible, undefined, false);
    return visibilityChanged;
  }
  return Promise.resolve();
}

async function changeWorkspaceForBookmark(aBookmark, aWorkspace) {
  const toolbarNode = getToolbarNodeForItemGuid(aBookmark.title);
  ok(toolbarNode, "Toolbar node should be found");
  await withBookmarksDialog(
    false,
    async function openPropertiesDialog() {
      let placesContext = document.getElementById("placesContext");
      let promisePopup = BrowserTestUtils.waitForEvent(
        placesContext,
        "popupshown"
      );
      EventUtils.synthesizeMouseAtCenter(toolbarNode, {
        button: 2,
        type: "contextmenu",
      });
      await promisePopup;

      let properties = document.getElementById(
        "placesContext_show_bookmark:info"
      );
      placesContext.activateItem(properties, {});
    },
    async function test(dialogWin) {
      // Ensure the dialog has initialized.
      await TestUtils.waitForCondition(() => dialogWin.document.title);

      let openWorkspaceSelectorButton = dialogWin.document.getElementById(
        "editBMPanel_workspacesSelectorExpander"
      );

      // Open the workspace selector.
      openWorkspaceSelectorButton.click();

      await setTimeout(() => {}, 100);
      const checkbox = dialogWin.document.querySelector(
        `input[value="${aWorkspace.uuid}"]`
      );

      // Check the checkbox for the workspace.
      checkbox.click();
      await setTimeout(() => {}, 100);

      // Confirm and close the dialog.
      EventUtils.synthesizeKey("VK_RETURN", {}, dialogWin);
      await setTimeout(() => {}, 100);
    }
  );
}

async function withBookmarksShowing(aCallback) {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.hide-window-controls", false]],
  });
  await setTimeout(() => {}, 1000);
  await aCallback();
  await SpecialPowers.popPrefEnv();
}

add_setup(async function () {
  let toolbar = document.getElementById("PersonalToolbar");
  let wasCollapsed = toolbar.collapsed;

  // Uncollapse the personal toolbar if needed.
  if (wasCollapsed) {
    await promiseSetToolbarVisibility(toolbar, true);
  }

  registerCleanupFunction(async () => {
    // Collapse the personal toolbar if needed.
    if (wasCollapsed) {
      await promiseSetToolbarVisibility(toolbar, false);
    }
    await PlacesUtils.bookmarks.eraseEverything();
  });
});

add_task(async function test_move_after_hidden_bookmark() {
  await gZenWorkspaces.promiseInitialized;
  const bookmarks = PlacesUtils.bookmarks;
  const other = await gZenWorkspaces.createAndSaveWorkspace(
    "Other Space",
    undefined,
    true
  );
  const state = new PlacesUIUtils.BookmarkState({ info: {} });
  const insert = (parentGuid, title) =>
    bookmarks.insert({ parentGuid, title, url: TEST_URI });
  const order = element =>
    Array.from(
      element.children,
      child => child._placesNode?.bookmarkGuid
    ).filter(Boolean);
  const toolbar = document.getElementById("PlacesToolbarItems");
  const placesToolbar = document.getElementById("PlacesToolbar");
  await TestUtils.waitForCondition(() => placesToolbar._placesView);
  const view = placesToolbar._placesView;
  let popup;
  try {
    const folder = await bookmarks.insert({
      parentGuid: bookmarks.toolbarGuid,
      type: bookmarks.TYPE_FOLDER,
      title: "Move test",
    });
    for (const parentGuid of [bookmarks.toolbarGuid, folder.guid]) {
      const hidden = await insert(parentGuid, "Other Space only");
      const target = await insert(parentGuid, "Target");
      const moved = await insert(parentGuid, "Moved");
      await state.updateBookmarkWorkspaces(hidden.guid, [other.uuid]);
      await TestUtils.waitForCondition(() =>
        gZenWorkspaces.isBookmarkInAnotherWorkspace({
          bookmarkGuid: hidden.guid,
        })
      );
      await view.promiseRebuilt();

      let container = toolbar;
      if (parentGuid == folder.guid) {
        const button = getToolbarNodeForItemGuid(folder.title);
        popup = button.menupopup;
        const shown = BrowserTestUtils.waitForEvent(popup, "popupshown");
        button.open = true;
        await shown;
        container = popup;
      } else {
        const item = getToolbarNodeForItemGuid(target.title);
        const rect = item.getBoundingClientRect();
        const drop = view._getDropPoint({
          target: item,
          clientX: view.isRTL ? rect.right - 1 : rect.left + 1,
        });
        is(
          await drop.ip.getIndex(),
          target.index,
          "Drop uses the Places index"
        );
      }
      const initial = order(container);
      ok(
        !initial.includes(hidden.guid),
        "The other Space's bookmark is hidden"
      );
      Assert.deepEqual(
        initial.slice(-2),
        [target.guid, moved.guid],
        "The target precedes the bookmark to move"
      );
      await bookmarks.update({
        guid: moved.guid,
        parentGuid,
        index: target.index,
      });
      Assert.deepEqual(
        order(container).slice(-2),
        [moved.guid, target.guid],
        "Move precedes the target"
      );
      if (container == toolbar) {
        const before = order(toolbar);
        await bookmarks.update({ guid: hidden.guid, parentGuid, index: 0 });
        Assert.deepEqual(
          order(toolbar),
          before,
          "Moving a hidden bookmark to the front keeps it hidden"
        );
      }
    }
  } finally {
    popup?.hidePopup();
    await gZenWorkspaces.removeWorkspace(other.uuid);
  }
});

add_task(async function test_workspace_bookmark() {
  ok(true, "todo");
  /* eslint-disable no-unreachable */
  return;
  await withBookmarksShowing(async () => {
    await gZenWorkspaces.createAndSaveWorkspace("Test Workspace 2");
    const workspaces = gZenWorkspaces.getWorkspaces();
    Assert.strictEqual(workspaces.length, 2, "Two workspaces should exist.");
    const firstWorkspace = workspaces[0];
    const secondWorkspace = workspaces[1];
    Assert.notStrictEqual(
      firstWorkspace.uuid,
      secondWorkspace.uuid,
      "The new workspace should be different from the current one."
    );

    await gZenWorkspaces.changeWorkspaceWithID(firstWorkspace.uuid);
    const bookmark1 = await PlacesUtils.bookmarks.insert({
      parentGuid: PlacesUtils.bookmarks.toolbarGuid,
      title: "workspace1",
      url: TEST_URI,
    });

    await changeWorkspaceForBookmark(bookmark1, firstWorkspace);

    await new Promise(resolve => setTimeout(resolve, 100));
    const bookmark2 = await PlacesUtils.bookmarks.insert({
      parentGuid: PlacesUtils.bookmarks.toolbarGuid,
      title: "workspace2",
      url: TEST_URI,
    });

    await changeWorkspaceForBookmark(bookmark2, secondWorkspace);

    await gZenWorkspaces.changeWorkspace(secondWorkspace);
    await new Promise(resolve => setTimeout(resolve, 100));
    const toolbarNode1 = getToolbarNodeForItemGuid(bookmark1.title);
    const toolbarNode2 = getToolbarNodeForItemGuid(bookmark2.title);
    ok(!toolbarNode1, "Bookmark1 should not be in the toolbar");
    ok(toolbarNode2, "Bookmark2 should be in the toolbar");

    await gZenWorkspaces.changeWorkspace(firstWorkspace);
    await new Promise(resolve => setTimeout(resolve, 100));
    const toolbarNode3 = getToolbarNodeForItemGuid(bookmark1.title);
    const toolbarNode4 = getToolbarNodeForItemGuid(bookmark2.title);
    ok(toolbarNode3, "Bookmark1 should be in the toolbar");
    ok(!toolbarNode4, "Bookmark2 should not be in the toolbar");

    await PlacesUtils.bookmarks.remove(bookmark1);
    await PlacesUtils.bookmarks.remove(bookmark2);

    await gZenWorkspaces.removeWorkspace(secondWorkspace.uuid);
    Assert.equal(
      gZenWorkspaces.getWorkspaces().workspaces.length,
      1,
      "Only one workspace should remain after removing the second one."
    );
  });
});
