/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

requestLongerTimeout(2);

/**
 * Moved tabs and folders must end up in the same place, in the same order, in
 * every synced window. When several items move at once, each one is synced
 * after all of them have moved, so an item's neighbour can be another moved
 * item whose copy in the other windows hasn't been moved yet.
 */

let spaceA;
let spaceB;

add_setup(async function () {
  await gZenWorkspaces.promiseInitialized;
  spaceA = gZenWorkspaces.getActiveWorkspace();
  spaceB = await gZenWorkspaces.createAndSaveWorkspace("space B");
  await gZenWorkspaces.changeWorkspace(spaceA);
  registerCleanupFunction(async () => {
    await gZenWorkspaces.changeWorkspace(spaceA);
    await gZenWorkspaces.removeWorkspace(spaceB.uuid);
  });
});

/**
 * The ids of the tabs and folders directly in an element, keeping only items
 * that also exist in `otherWin`. Split views are left out: moving one to
 * another space isn't synced to other windows yet.
 */
function idsIn(element, otherWin) {
  return [...(element?.children ?? [])]
    .filter(
      item =>
        item.id &&
        !item.hasAttribute("zen-empty-tab") &&
        !item.hasAttribute("split-view-group") &&
        (gBrowser.isTab(item) || gBrowser.isTabGroup(item)) &&
        gZenWindowSync.getItemFromWindow(otherWin, item.id)
    )
    .map(item => item.id);
}

/**
 * The element matching `element` (a space section, Essentials section or
 * folder) in `win`.
 */
function sameElementIn(win, element) {
  if (element.classList.contains("zen-essentials-container")) {
    return win.document.querySelector(
      `.zen-essentials-container[container="${element.getAttribute("container")}"]`
    );
  }
  const group = element.closest("tab-group, zen-folder");
  if (group) {
    const copy = gZenWindowSync.getItemFromWindow(win, group.id);
    return element === group
      ? copy
      : copy?.querySelector(":scope > .tab-group-container");
  }
  const copy = win.gZenWorkspaces.workspaceElement(
    element.closest("zen-workspace").id
  );
  return element.classList.contains("zen-workspace-pinned-tabs-section")
    ? copy?.pinnedTabsContainer
    : copy?.tabsContainer;
}

/**
 * Checks that the moved items are in the given elements here, and waits until
 * every other window lists the same items in the same order there.
 */
async function assertSameEverywhere(wins, elements, items, what) {
  for (const item of items) {
    Assert.ok(
      elements.some(element => element.contains(item)),
      `${what}: ${item.id} is where it was moved`
    );
  }
  for (const element of elements) {
    for (const win of wins) {
      await TestUtils.waitForCondition(
        () =>
          JSON.stringify(idsIn(sameElementIn(win, element), window)) ===
          JSON.stringify(idsIn(element, win)),
        `${what}: another window has the same items in the same order`
      );
    }
  }
}

/**
 * Waits until new tabs here are mirrored into `wins`. A tab opened right
 * after another window opens isn't always mirrored, so this opens probe tabs,
 * one at a time, until one is.
 */
async function waitUntilSyncing(wins) {
  await TestUtils.waitForCondition(async () => {
    const probe = BrowserTestUtils.addTab(gBrowser, "about:blank", {
      skipAnimation: true,
    });
    try {
      return await TestUtils.waitForCondition(
        () => wins.every(w => gZenWindowSync.getItemFromWindow(w, probe.id)),
        "probe is mirrored",
        100,
        5
      ).then(
        () => true,
        () => false
      );
    } finally {
      BrowserTestUtils.removeTab(probe);
    }
  }, "window sync handles new tabs");
}

async function withWindows(count, action) {
  const wins = [];
  const tabs = [];
  const folders = [];
  try {
    for (let i = 0; i < count; i++) {
      const win = await BrowserTestUtils.openNewBrowserWindow();
      await win.gZenWorkspaces.promiseInitialized;
      wins.push(win);
    }
    await gZenWorkspaces.changeWorkspace(spaceA);
    await waitUntilSyncing(wins);
    const addTab = async ({ pinned = false } = {}) => {
      const tab = BrowserTestUtils.addTab(
        gBrowser,
        `data:text/html,${tabs.length}`,
        { skipAnimation: true }
      );
      tabs.push(tab);
      if (pinned) {
        gBrowser.pinTab(tab);
      }
      await TestUtils.waitForCondition(
        () =>
          wins.every(
            w =>
              gZenWindowSync.getItemFromWindow(w, tab.id)?.pinned === tab.pinned
          ),
        "the tab is mirrored"
      );
      return tab;
    };
    const addFolder = async (folderTabs, label) => {
      const folder = await gZenFolders.createFolder(folderTabs, {
        renameFolder: false,
        label,
      });
      folders.push(folder);
      await TestUtils.waitForCondition(
        () => wins.every(w => gZenWindowSync.getItemFromWindow(w, folder.id)),
        "the folder is mirrored"
      );
      return folder;
    };
    await action({ wins, addTab, addFolder });
  } finally {
    gBrowser.clearMultiSelectedTabs();
    await gZenWorkspaces.changeWorkspace(spaceA);
    for (const folder of folders) {
      if (folder.isConnected) {
        await folder.delete();
      }
    }
    for (const tab of tabs) {
      if (tab.isConnected) {
        BrowserTestUtils.removeTab(tab);
      }
    }
    for (const win of wins) {
      await BrowserTestUtils.closeWindow(win);
    }
  }
}

const space = id => gZenWorkspaces.workspaceElement(id);

async function testBatches(newTabsAtTop) {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.show-newtab-button-top", newTabsAtTop]],
  });
  try {
    await withWindows(1, async ({ wins, addTab }) => {
      const what = `new tabs at top: ${newTabsAtTop}`;
      const sections = pinned =>
        [spaceB, spaceA].map(s =>
          pinned
            ? space(s.uuid).pinnedTabsContainer
            : space(s.uuid).tabsContainer
        );

      // Several tabs into a space that already has tabs.
      await gZenWorkspaces.changeWorkspace(spaceB);
      await addTab();
      await addTab();
      await gZenWorkspaces.changeWorkspace(spaceA);
      let batch = [];
      for (let i = 0; i < 4; i++) {
        batch.push(await addTab());
      }
      gZenWorkspaces.moveTabsToWorkspace([...batch], spaceB.uuid);
      await assertSameEverywhere(
        wins,
        sections(false),
        batch,
        `${what}, normal tabs`
      );

      // Several pinned tabs.
      batch = [];
      for (let i = 0; i < 3; i++) {
        batch.push(await addTab({ pinned: true }));
      }
      gZenWorkspaces.moveTabsToWorkspace([...batch], spaceB.uuid);
      await assertSameEverywhere(
        wins,
        sections(true),
        batch,
        `${what}, pinned tabs`
      );

      // A batch with a split view in it.
      const before = await addTab();
      const left = await addTab();
      const right = await addTab();
      const after = await addTab();
      const activated = BrowserTestUtils.waitForEvent(
        window,
        "ZenViewSplitter:SplitViewActivated"
      );
      gZenViewSplitter.splitTabs([left, right], "grid");
      await activated;
      gBrowser.selectedTab = after;
      await TestUtils.waitForCondition(
        () =>
          wins.every(w =>
            gZenWindowSync
              .getItemFromWindow(w, left.id)
              ?.group?.hasAttribute("split-view-group")
          ),
        "the split view is mirrored"
      );
      gZenWorkspaces.moveTabsToWorkspace([before, left, after], spaceB.uuid);
      Assert.ok(
        space(spaceB.uuid).contains(right),
        "The split view moved whole"
      );
      await assertSameEverywhere(
        wins,
        sections(false),
        [before, after],
        `${what}, a batch with a split view`
      );
      todo(
        wins.every(w =>
          gZenWindowSync
            .getItemFromWindow(w, left.id)
            ?.closest("zen-workspace")
            ?.isSameNode(w.gZenWorkspaces.workspaceElement(spaceB.uuid))
        ),
        "The split view moves to space B in the other window"
      );
    });
  } finally {
    await SpecialPowers.popPrefEnv();
  }
}

add_task(async function test_batches_new_tabs_at_top() {
  await testBatches(true);
});

add_task(async function test_batches_new_tabs_at_bottom() {
  await testBatches(false);
});

add_task(async function test_single_reorders() {
  await withWindows(1, async ({ wins, addTab, addFolder }) => {
    const normal = [];
    for (let i = 0; i < 4; i++) {
      normal.push(await addTab());
    }
    gBrowser.moveTabBefore(normal[3], normal[0]);
    await assertSameEverywhere(
      wins,
      [space(spaceA.uuid).tabsContainer],
      [normal[3]],
      "normal tabs, to the front"
    );
    gBrowser.moveTabAfter(normal[0], normal[2]);
    await assertSameEverywhere(
      wins,
      [space(spaceA.uuid).tabsContainer],
      [normal[0]],
      "normal tabs, further down"
    );

    const pinned = [];
    for (let i = 0; i < 3; i++) {
      pinned.push(await addTab({ pinned: true }));
    }
    gBrowser.moveTabBefore(pinned[2], pinned[0]);
    await assertSameEverywhere(
      wins,
      [space(spaceA.uuid).pinnedTabsContainer],
      [pinned[2]],
      "pinned tabs"
    );

    const essentials = [];
    for (let i = 0; i < 3; i++) {
      const tab = await addTab();
      gZenPinnedTabManager.addToEssentials(tab);
      essentials.push(tab);
    }
    await TestUtils.waitForCondition(
      () =>
        essentials.every(tab =>
          gZenWindowSync
            .getItemFromWindow(wins[0], tab.id)
            ?.hasAttribute("zen-essential")
        ),
      "the Essentials are mirrored"
    );
    gBrowser.moveTabBefore(essentials[2], essentials[0]);
    await assertSameEverywhere(
      wins,
      [essentials[0].closest(".zen-essentials-container")],
      [essentials[2]],
      "Essentials"
    );

    const inFolder = [await addTab(), await addTab(), await addTab()];
    const folder = await addFolder(inFolder, "reorder");
    gBrowser.moveTabAfter(inFolder[0], inFolder[2]);
    await assertSameEverywhere(
      wins,
      [folder.querySelector(":scope > .tab-group-container")],
      [inFolder[0]],
      "inside a folder"
    );
  });
});

add_task(async function test_folder_with_subfolder_changes_space() {
  await withWindows(1, async ({ wins, addTab, addFolder }) => {
    // Give space B a pinned tab, so the folder isn't the only thing there.
    await gZenWorkspaces.changeWorkspace(spaceB);
    await addTab({ pinned: true });
    await gZenWorkspaces.changeWorkspace(spaceA);

    const inner = await addTab();
    const parentTab = await addTab();
    const trailing = await addTab();
    const subfolder = await addFolder([inner], "sub");
    const parent = await addFolder([parentTab, trailing], "parent");
    gBrowser.zenHandleTabMove(subfolder, () => parentTab.after(subfolder));
    Assert.equal(subfolder.group, parent, "The subfolder is inside the parent");
    Assert.equal(
      subfolder.nextElementSibling,
      trailing,
      "A tab follows the subfolder"
    );
    await TestUtils.waitForCondition(
      () =>
        gZenWindowSync.getItemFromWindow(wins[0], subfolder.id)?.group?.id ===
        parent.id,
      "the subfolder is mirrored inside the parent"
    );

    // The folder goes to the top of the space once the space is shown.
    gZenFolders.changeFolderToSpace(parent, spaceB.uuid);
    await TestUtils.waitForCondition(
      () =>
        gZenWorkspaces.activeWorkspace === spaceB.uuid &&
        idsIn(space(spaceB.uuid).pinnedTabsContainer, wins[0])[0] === parent.id,
      "the folder moved to the top of space B"
    );
    await assertSameEverywhere(
      wins,
      [
        space(spaceB.uuid).pinnedTabsContainer,
        parent.querySelector(":scope > .tab-group-container"),
      ],
      [parent, subfolder, trailing],
      "a folder with a subfolder"
    );
  });
});

add_task(async function test_three_windows() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.show-newtab-button-top", true]],
  });
  try {
    await withWindows(2, async ({ wins, addTab }) => {
      const batch = [];
      for (let i = 0; i < 6; i++) {
        batch.push(await addTab());
      }
      gZenWorkspaces.moveTabsToWorkspace([...batch], spaceB.uuid);
      await assertSameEverywhere(
        wins,
        [space(spaceB.uuid).tabsContainer, space(spaceA.uuid).tabsContainer],
        batch,
        "three windows"
      );
    });
  } finally {
    await SpecialPowers.popPrefEnv();
  }
});
