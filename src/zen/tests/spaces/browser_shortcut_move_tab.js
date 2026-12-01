/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_shortcut_move_tab_to_workspace() {
  const initialWorkspaceUUID = gZenWorkspaces.activeWorkspace;
  await gZenWorkspaces.createAndSaveWorkspace("Move Target Space");
  const workspaces = gZenWorkspaces.getWorkspaces();
  Assert.strictEqual(workspaces.length, 2, "Two workspaces should exist");
  const targetWorkspaceUUID = workspaces[1].uuid;

  // Switch back to the first workspace
  await gZenWorkspaces.shortcutSwitchTo(0);
  Assert.strictEqual(
    gZenWorkspaces.activeWorkspace,
    initialWorkspaceUUID,
    "Should be back on initial workspace"
  );

  // Open a tab in workspace 1 and move it to workspace 2 via shortcutMoveTabTo
  const tab1 = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "about:blank",
    true,
    true
  );
  await gZenWorkspaces.shortcutMoveTabTo(1);
  Assert.strictEqual(
    gZenWorkspaces.activeWorkspace,
    targetWorkspaceUUID,
    "Focus should move to target workspace"
  );
  Assert.strictEqual(
    tab1.getAttribute("zen-workspace-id"),
    targetWorkspaceUUID,
    "Tab should be in target workspace"
  );
  Assert.strictEqual(
    gBrowser.selectedTab,
    tab1,
    "Focus should move to the moved tab"
  );

  // Move multiselected tabs back to workspace 1
  const tab2 = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "about:blank",
    true,
    true
  );
  gBrowser.addToMultiSelectedTabs(tab1);
  gBrowser.addToMultiSelectedTabs(tab2);
  const expectedSelectedTab =
    gBrowser.selectedTabs[gBrowser.selectedTabs.length - 1];
  await gZenWorkspaces.shortcutMoveTabTo(0);
  Assert.strictEqual(
    gZenWorkspaces.activeWorkspace,
    initialWorkspaceUUID,
    "Focus should move back to initial workspace"
  );
  Assert.strictEqual(
    tab1.getAttribute("zen-workspace-id"),
    initialWorkspaceUUID,
    "First multiselected tab should be in initial workspace"
  );
  Assert.strictEqual(
    tab2.getAttribute("zen-workspace-id"),
    initialWorkspaceUUID,
    "Second multiselected tab should be in initial workspace"
  );
  Assert.strictEqual(
    gBrowser.selectedTab,
    expectedSelectedTab,
    "Focus should move to the last moved tab"
  );

  // Out-of-bounds index should be a no-op
  await gZenWorkspaces.shortcutMoveTabTo(9);
  Assert.strictEqual(
    gZenWorkspaces.activeWorkspace,
    initialWorkspaceUUID,
    "Out-of-bounds workspace index should not change workspace"
  );

  BrowserTestUtils.removeTab(tab1);
  BrowserTestUtils.removeTab(tab2);
  await gZenWorkspaces.removeWorkspace(targetWorkspaceUUID);
});
