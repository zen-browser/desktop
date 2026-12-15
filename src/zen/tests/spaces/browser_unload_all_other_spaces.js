/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_setup(async function () {});

// verify that with only one workspace, regular tabs should remain loaded
add_task(async function test_UnloadAllOtherWorkspace_oneWorkspace() {
  const workspace =
    await gZenWorkspaces.createAndSaveWorkspace("Test Workspace");
  const workspaceId = workspace.uuid;
  await gZenWorkspaces.changeWorkspace(workspace);

  const tabs = [];
  for (let i = 0; i < 3; i++) {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      window.gBrowser,
      `data:text/html,<title>Hi! I am regular tab ${i}</title>`,
      true,
      { skipAnimation: true }
    );
    tabs.push(tab);
  }

  for (const tab of tabs) {
    ok(!tab.hasAttribute("pending"), "Tab should not be pending before unload");
    ok(tab.linkedPanel, "Tab should have linked panel before unload");
  }

  await gZenWorkspaces.unloadAllOtherWorkspaces();

  for (const tab of tabs) {
    ok(!tab.hasAttribute("pending"), "Tab should not be pending after unload");
    ok(tab.linkedPanel, "Tab should have linked panel after unload");
  }

  await gZenWorkspaces.removeWorkspace(workspaceId);
});

// with multiple workspaces, only regular tabs in other workspaces should be unloaded
add_task(async function test_UnloadAllOtherWorkspace_multipleWorkspaces() {
  const inactiveWorkspace =
    await gZenWorkspaces.createAndSaveWorkspace("Inactive Workspace");
  const activeWorkspace =
    await gZenWorkspaces.createAndSaveWorkspace("Active Workspace");

  const inactiveWorkspaceId = inactiveWorkspace.uuid;
  const activeWorkspaceId = activeWorkspace.uuid;

  await gZenWorkspaces.changeWorkspace(inactiveWorkspace);
  const inactiveWorkspaceTabs = [];
  for (let i = 0; i < 2; i++) {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      `data:text/html,<title>Regular Tab ${i} in Inactive</title>`,
      true,
      { skipAnimation: true }
    );
    inactiveWorkspaceTabs.push(tab);
  }

  await gZenWorkspaces.changeWorkspace(activeWorkspace);
  const activeWorkspaceTabs = [];
  for (let i = 0; i < 2; i++) {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      `data:text/html,<title>Regular Tab ${i} in Active</title>`,
      true,
      { skipAnimation: true }
    );
    activeWorkspaceTabs.push(tab);
  }

  const discarded = BrowserTestUtils.waitForEvent(
    inactiveWorkspaceTabs.at(-1),
    "TabBrowserDiscarded"
  );
  const unloading = gZenWorkspaces.unloadAllOtherWorkspaces();
  // Switch back as soon as the remembered tab is discarded, before telemetry.
  await discarded;
  await gZenWorkspaces.changeWorkspace(inactiveWorkspace);
  await unloading;

  for (const tab of activeWorkspaceTabs) {
    ok(
      !tab.hasAttribute("pending"),
      "Tab in active workspace should not be unloaded"
    );
    ok(tab.linkedPanel, "Tab in active workspace should have linked panel");
  }

  for (const tab of inactiveWorkspaceTabs) {
    ok(
      tab.hasAttribute("pending"),
      "Tabs should stay unloaded when returning to the space"
    );
    ok(
      !tab.linkedPanel,
      "Returning to the space should not recreate a browser panel"
    );
  }

  // Unload the tabs directly so the space command has nothing left to
  // discard, but still needs to forget the selected tab.
  await gBrowser.explicitUnloadTabs(activeWorkspaceTabs);
  const rememberedTab = activeWorkspaceTabs.at(-1);
  ok(rememberedTab.hasAttribute("pending"), "The remembered tab is asleep");
  await gZenWorkspaces.unloadAllOtherWorkspaces();
  await gZenWorkspaces.changeWorkspace(activeWorkspace);
  ok(
    !rememberedTab.linkedPanel,
    "Returning should not wake a tab that was already unloaded"
  );

  await gZenWorkspaces.removeWorkspace(inactiveWorkspaceId);
  await gZenWorkspaces.removeWorkspace(activeWorkspaceId);
});

// essentials in any workspace are not unloaded
add_task(async function test_UnloadAllOtherWorkspace_essentials() {
  const activeWorkspace =
    await gZenWorkspaces.createAndSaveWorkspace("Active Workspace");
  const inactiveWorkspace =
    await gZenWorkspaces.createAndSaveWorkspace("Inactive Workspace");

  const activeWorkspaceId = activeWorkspace.uuid;
  const inactiveWorkspaceId = inactiveWorkspace.uuid;

  const activeWorkspaceTabs = [];
  for (let i = 0; i < 2; i++) {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      `data:text/html,<title>Essential Tab ${i} in Active</title>`,
      true,
      { skipAnimation: true }
    );
    tab.setAttribute("zen-workspace-id", activeWorkspaceId);
    tab.setAttribute("zen-essential", "true");
    activeWorkspaceTabs.push(tab);
  }

  const inactiveWorkspaceTabs = [];
  for (let i = 0; i < 2; i++) {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      `data:text/html,<title>Essential Tab ${i} in Inactive</title>`,
      true,
      { skipAnimation: true }
    );
    gZenPinnedTabManager.addToEssentials(tab);
    inactiveWorkspaceTabs.push(tab);
  }

  await gZenWorkspaces.unloadAllOtherWorkspaces();

  for (const tab of activeWorkspaceTabs) {
    ok(
      !tab.hasAttribute("pending"),
      "Essential Tab in active workspace should not be unloaded"
    );
    ok(
      tab.linkedPanel,
      "Essential Tab in active workspace should have linked panel"
    );
  }

  for (const tab of inactiveWorkspaceTabs) {
    ok(
      !tab.hasAttribute("pending"),
      "Essential Tab in inactive workspace should not be unloaded"
    );
    ok(
      tab.linkedPanel,
      "Essential Tab in inactive workspace should have linked panel"
    );
  }
  for (const tab of inactiveWorkspaceTabs) {
    gBrowser.removeTab(tab);
  }
  await gZenWorkspaces.removeWorkspace(inactiveWorkspaceId);
  await gZenWorkspaces.removeWorkspace(activeWorkspaceId);
});
