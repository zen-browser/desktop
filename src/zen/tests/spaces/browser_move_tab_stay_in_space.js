/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { openGlanceOnTab } = ChromeUtils.importESModule(
  "resource://testing-common/GlanceTestUtils.sys.mjs"
);

const STAY_PREF = "zen.workspaces.stay-when-moving-background-tabs";

let originSpace;
let targetSpace;

add_setup(async function () {
  originSpace = gZenWorkspaces.getActiveWorkspace();
  targetSpace = await gZenWorkspaces.createAndSaveWorkspace("Target Space");
  await gZenWorkspaces.changeWorkspace(originSpace);
  registerCleanupFunction(async () => {
    await gZenWorkspaces.changeWorkspace(originSpace);
    await gZenWorkspaces.removeWorkspace(targetSpace.uuid);
  });
});

/**
 * Runs a test case with the stay pref set, then removes the tabs and folders
 * it registered and returns to the origin space, even if the case fails.
 *
 * @param {boolean} stay
 * @param {(track: (...items: Element[]) => void) => Promise<void>} testCase
 */
async function withStayPref(stay, testCase) {
  await SpecialPowers.pushPrefEnv({ set: [[STAY_PREF, stay]] });
  const items = [];
  try {
    await testCase((...added) => items.push(...added));
  } finally {
    TabContextMenu.contextTab = null;
    gBrowser.clearMultiSelectedTabs();
    for (const item of items) {
      if (!item.isConnected) {
        continue;
      }
      if (gBrowser.isTabGroup(item)) {
        const removed = BrowserTestUtils.waitForEvent(item, "TabGroupRemoved");
        item.delete();
        await removed;
      } else {
        BrowserTestUtils.removeTab(item);
      }
    }
    await gZenWorkspaces.changeWorkspace(originSpace);
    await SpecialPowers.popPrefEnv();
  }
}

/**
 * Opens a background tab and a viewed tab in the origin space.
 *
 * @returns {Promise<{background: MozTabbrowserTab, viewed: MozTabbrowserTab}>}
 */
async function openTabsInOrigin(track) {
  await gZenWorkspaces.changeWorkspace(originSpace);
  const open = async title => {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      `data:text/html,<title>${title}</title>`,
      true,
      { skipAnimation: true }
    );
    track(tab);
    return tab;
  };
  const background = await open("Background");
  const viewed = await open("Viewed");
  Assert.equal(gBrowser.selectedTab, viewed, "The viewed tab is selected");
  return { background, viewed };
}

async function createFolder(track, tabs, label) {
  const folder = await gZenFolders.createFolder(tabs, {
    renameFolder: false,
    label,
  });
  track(folder);
  return folder;
}

/**
 * Runs what the tab context menu's "Move to space" items run, for a menu
 * opened on this tab.
 */
async function moveWithContextMenu(tab, spaceId) {
  TabContextMenu.contextTab = tab;
  await gZenWorkspaces.changeTabWorkspace(spaceId);
}

/** Moves a folder through the folder context menu's "Change space". */
async function moveFolderWithContextMenu(folder, spaceId) {
  const popup = document.getElementById("zenFolderActions");
  const label = folder.labelElement;
  await TestUtils.waitForCondition(() => {
    const rect = label.getBoundingClientRect();
    return (
      rect.width &&
      label.contains(
        document.elementFromPoint(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2
        )
      )
    );
  }, "The folder label is ready to be clicked");
  const shown = BrowserTestUtils.waitForEvent(popup, "popupshown");
  EventUtils.synthesizeMouseAtCenter(label, { type: "contextmenu" });
  await shown;
  const menu = document.getElementById("context_zenChangeFolderSpace");
  const spaces = menu.querySelector("menupopup");
  const submenuShown = BrowserTestUtils.waitForEvent(spaces, "popupshown");
  menu.openMenu(true);
  await submenuShown;
  const item = spaces.querySelector(`menuitem[zen-workspace-id="${spaceId}"]`);
  Assert.ok(item, "The folder menu offers the target space");
  const hidden = BrowserTestUtils.waitForEvent(popup, "popuphidden");
  spaces.activateItem(item);
  await hidden;
}

function pinnedSection(space) {
  return gZenWorkspaces.workspaceElement(space.uuid).pinnedTabsContainer;
}

function isFirstPinnedItem(element, space) {
  const first = [...pinnedSection(space).children].find(
    item => gBrowser.isTab(item) || gBrowser.isTabGroup(item)
  );
  return first === element;
}

function assertInSpaceContainer(tab, space, message) {
  const workspace = gZenWorkspaces.workspaceElement(space.uuid);
  Assert.ok(
    workspace.tabsContainer.contains(tab) ||
      workspace.pinnedTabsContainer.contains(tab),
    message
  );
}

function assertActiveSpaceTabIndices() {
  Assert.ok(
    gBrowser.tabs.every((tab, index) => tab._index === index),
    "The active space's tabs are indexed in order"
  );
}

add_task(async function test_background_tab_stays_when_pref_on() {
  await withStayPref(true, async track => {
    const { background, viewed } = await openTabsInOrigin(track);
    const rememberedInTarget =
      gZenWorkspaces.lastSelectedWorkspaceTabs[targetSpace.uuid];
    const moved = BrowserTestUtils.waitForEvent(background, "TabMove");

    await moveWithContextMenu(background, targetSpace.uuid);
    await moved;

    Assert.equal(
      background.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The background tab moved to the target space"
    );
    assertInSpaceContainer(
      background,
      targetSpace,
      "The background tab is in the target space's tab list"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      originSpace.uuid,
      "The origin space stays active"
    );
    Assert.equal(gBrowser.selectedTab, viewed, "The viewed tab stays selected");
    Assert.equal(
      gZenWorkspaces.lastSelectedWorkspaceTabs[targetSpace.uuid],
      rememberedInTarget,
      "The target space keeps the tab it remembered as last selected"
    );
    assertActiveSpaceTabIndices();
  });
});

add_task(async function test_viewed_tab_follows_when_pref_on() {
  await withStayPref(true, async track => {
    const { viewed } = await openTabsInOrigin(track);

    await moveWithContextMenu(viewed, targetSpace.uuid);

    Assert.equal(
      viewed.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The viewed tab moved to the target space"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      targetSpace.uuid,
      "Moving the viewed tab follows it to the target space"
    );
    Assert.equal(gBrowser.selectedTab, viewed, "The moved tab stays selected");
  });
});

add_task(async function test_background_tab_follows_when_pref_off() {
  await withStayPref(false, async track => {
    const { background } = await openTabsInOrigin(track);

    await moveWithContextMenu(background, targetSpace.uuid);

    Assert.equal(
      background.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The background tab moved to the target space"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      targetSpace.uuid,
      "By default, moving a tab follows it to the target space"
    );
    assertActiveSpaceTabIndices();
  });
});

add_task(async function test_split_view_partner_follows_when_pref_on() {
  await withStayPref(true, async track => {
    const { background, viewed } = await openTabsInOrigin(track);
    const activated = BrowserTestUtils.waitForEvent(
      window,
      "ZenViewSplitter:SplitViewActivated"
    );
    gZenViewSplitter.splitTabs([background, viewed], "grid");
    await activated;
    const selected = gBrowser.selectedTab;
    const partner = selected === background ? viewed : background;
    Assert.ok(
      [background, viewed].includes(selected),
      "One half of the split view is selected"
    );

    await moveWithContextMenu(partner, targetSpace.uuid);

    Assert.equal(
      selected.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The split view moved to the target space as a whole"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      targetSpace.uuid,
      "Moving the other half of the viewed split view follows it"
    );
  });
});

add_task(async function test_background_split_view_stays_when_pref_on() {
  await withStayPref(true, async track => {
    const { background, viewed } = await openTabsInOrigin(track);
    const other = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      "data:text/html,<title>Other</title>",
      true,
      { skipAnimation: true }
    );
    track(other);
    const activated = BrowserTestUtils.waitForEvent(
      window,
      "ZenViewSplitter:SplitViewActivated"
    );
    gZenViewSplitter.splitTabs([background, other], "grid");
    await activated;
    gBrowser.selectedTab = viewed;
    await TestUtils.waitForCondition(
      () => !gBrowser.tabpanels.hasAttribute("zen-split-view"),
      "The split view is no longer shown"
    );

    await moveWithContextMenu(background, targetSpace.uuid);

    Assert.equal(
      other.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The background split view moved to the target space as a whole"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      originSpace.uuid,
      "Moving a split view that isn't viewed stays"
    );
    Assert.equal(gBrowser.selectedTab, viewed, "The viewed tab stays selected");
  });
});

add_task(async function test_viewed_essential_does_not_count_when_pref_on() {
  await withStayPref(true, async track => {
    const { background, viewed } = await openTabsInOrigin(track);
    gZenPinnedTabManager.addToEssentials(viewed);
    gBrowser.selectedTab = viewed;
    gBrowser.addToMultiSelectedTabs(background);
    Assert.ok(
      gBrowser.selectedTabs.includes(viewed),
      "The viewed Essential is part of the multiselection"
    );

    await moveWithContextMenu(background, targetSpace.uuid);

    Assert.equal(
      background.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The background tab moved to the target space"
    );
    Assert.ok(
      viewed.hasAttribute("zen-essential") &&
        !gZenWorkspaces.workspaceElement(targetSpace.uuid).contains(viewed),
      "The Essential was not moved"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      originSpace.uuid,
      "An Essential staying behind does not make the move follow"
    );
    Assert.equal(gBrowser.selectedTab, viewed, "The Essential stays selected");
    Assert.ok(
      !background.multiselected && gBrowser.multiSelectedTabsCount == 0,
      "Staying clears the multiselection"
    );
  });
});

add_task(async function test_glance_counts_as_its_parent_when_pref_on() {
  await withStayPref(true, async track => {
    const { background, viewed } = await openTabsInOrigin(track);

    await openGlanceOnTab(window, async glanceTab => {
      Assert.equal(gBrowser.selectedTab, glanceTab, "The Glance is selected");
      Assert.ok(
        gZenWorkspaces.shouldFollowMovedTabs([viewed]),
        "Moving the tab the selected Glance belongs to follows"
      );
      Assert.ok(
        !gZenWorkspaces.shouldFollowMovedTabs([background]),
        "Moving only a background tab stays"
      );
    });
  });
});

add_task(async function test_background_folder_stays_when_pref_on() {
  await withStayPref(true, async track => {
    await gZenWorkspaces.changeWorkspace(targetSpace);
    const pinned = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      "data:text/html,<title>Pinned</title>",
      true,
      { skipAnimation: true }
    );
    track(pinned);
    gBrowser.pinTab(pinned);
    const { background, viewed } = await openTabsInOrigin(track);
    const folder = await createFolder(track, [background], "Background");
    gBrowser.selectedTab = viewed;
    gBrowser.addToMultiSelectedTabs(background);
    const moved = BrowserTestUtils.waitForEvent(background, "TabMove");
    const folderMoved = BrowserTestUtils.waitForEvent(folder, "TabGroupMoved");

    await moveFolderWithContextMenu(folder, targetSpace.uuid);
    await moved;
    await folderMoved;

    Assert.equal(
      folder.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The folder moved to the target space"
    );
    Assert.equal(
      background.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The folder's tab moved to the target space"
    );
    Assert.ok(
      isFirstPinnedItem(folder, targetSpace),
      "The folder is at the top of the target space's pinned tabs"
    );
    Assert.ok(
      folder.compareDocumentPosition(pinned) & Node.DOCUMENT_POSITION_FOLLOWING,
      "The folder is above the pinned tab the target space already had"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      originSpace.uuid,
      "The origin space stays active"
    );
    Assert.equal(gBrowser.selectedTab, viewed, "The viewed tab stays selected");
    Assert.ok(
      !background.multiselected && gBrowser.multiSelectedTabsCount == 0,
      "Staying clears the multiselection"
    );
    assertActiveSpaceTabIndices();

    await gZenWorkspaces.changeWorkspace(targetSpace);
    Assert.ok(
      gBrowser.tabs.includes(background),
      "The folder's tab is listed once the target space is shown"
    );
    await TestUtils.waitForCondition(
      () => gBrowser.tabs.every((tab, index) => tab._index === index),
      "The target space's tabs are indexed in order once it is shown"
    );
  });
});

add_task(async function test_background_subfolder_stays_when_pref_on() {
  await withStayPref(true, async track => {
    const { background, viewed } = await openTabsInOrigin(track);
    const parentTab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      "data:text/html,<title>Parent</title>",
      true,
      { skipAnimation: true }
    );
    track(parentTab);
    const subfolder = await createFolder(track, [background], "Subfolder");
    const parent = await createFolder(track, [parentTab], "Parent");
    parentTab.after(subfolder);
    await TestUtils.waitForTick();
    Assert.equal(subfolder.group, parent, "The subfolder is inside the parent");
    gBrowser.selectedTab = viewed;

    await moveFolderWithContextMenu(subfolder, targetSpace.uuid);

    Assert.ok(
      isFirstPinnedItem(subfolder, targetSpace),
      "The subfolder is at the top of the target space's pinned tabs"
    );
    Assert.ok(!parent.contains(subfolder), "The subfolder left its parent");
    Assert.equal(
      parentTab.getAttribute("zen-workspace-id"),
      originSpace.uuid,
      "The parent folder's own tab stays in the origin space"
    );
    Assert.equal(
      gZenWorkspaces.activeWorkspace,
      originSpace.uuid,
      "The origin space stays active"
    );
    assertActiveSpaceTabIndices();
  });
});

/**
 * Moves a folder through its menu and waits until following it has finished
 * placing the folder at the top of the target space's pinned tabs.
 */
async function moveFolderAndFollow(folder) {
  await moveFolderWithContextMenu(folder, targetSpace.uuid);
  await TestUtils.waitForCondition(
    () =>
      gZenWorkspaces.activeWorkspace === targetSpace.uuid &&
      !gZenWorkspaces._animatingChange &&
      isFirstPinnedItem(folder, targetSpace),
    "Moving the folder follows it to the target space"
  );
}

add_task(async function test_folder_with_viewed_tab_follows_when_pref_on() {
  await withStayPref(true, async track => {
    const { viewed } = await openTabsInOrigin(track);
    const folder = await createFolder(track, [viewed], "Viewed");
    gBrowser.selectedTab = viewed;

    await moveFolderAndFollow(folder);

    Assert.equal(
      viewed.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The viewed tab moved with its folder"
    );
  });
});

add_task(async function test_background_folder_follows_when_pref_off() {
  await withStayPref(false, async track => {
    const { background, viewed } = await openTabsInOrigin(track);
    const folder = await createFolder(track, [background], "Background");
    gBrowser.selectedTab = viewed;

    await moveFolderAndFollow(folder);

    Assert.equal(
      background.getAttribute("zen-workspace-id"),
      targetSpace.uuid,
      "The folder's tab moved with it"
    );
  });
});
