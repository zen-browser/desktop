/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const TAB_URL = "http://mochi.test:8888/";
const WORKSPACE_NAME = "Secondary Actions Work";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.urlbar.secondaryActions.switchToTab", true]],
  });
});

async function searchSwitchTabRow() {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value: TAB_URL,
  });
  for (let index = 0; index < UrlbarTestUtils.getResultCount(window); index++) {
    const element = UrlbarTestUtils.getRowAt(window, index);
    if (
      element.result.type == UrlbarShared.RESULT_TYPE.TAB_SWITCH &&
      element.result.payload.url == TAB_URL
    ) {
      return { index, element };
    }
  }
  return null;
}

async function setupPinnedTabInOtherWorkspace() {
  const [defaultWorkspace] = gZenWorkspaces.getWorkspaces();
  await gZenWorkspaces.createAndSaveWorkspace(WORKSPACE_NAME, undefined, false);
  const workspace = gZenWorkspaces
    .getWorkspaces()
    .find(w => w.name == WORKSPACE_NAME);
  ok(workspace, "The workspace exists");

  await gZenWorkspaces.changeWorkspace(workspace);
  const tab = BrowserTestUtils.addTab(gBrowser, TAB_URL, {
    skipAnimation: true,
  });
  await BrowserTestUtils.browserLoaded(tab.linkedBrowser);
  gBrowser.pinTab(tab);
  await gZenWorkspaces.changeWorkspace(defaultWorkspace);
  return { defaultWorkspace, workspace, tab };
}

function tabsWithUrlInWorkspace(workspace) {
  return gBrowser.tabs.filter(
    tab =>
      tab.getAttribute("zen-workspace-id") == workspace.uuid &&
      tab.linkedBrowser.currentURI.spec == TAB_URL
  );
}

async function cleanUp({ workspace, defaultWorkspace }) {
  await gZenWorkspaces.changeWorkspace(defaultWorkspace);
  await gZenWorkspaces.removeWorkspace(workspace.uuid);
}

add_task(async function test_enter_on_row_opens_new_tab_in_active_workspace() {
  const { defaultWorkspace, workspace, tab } =
    await setupPinnedTabInOtherWorkspace();

  const row = await searchSwitchTabRow();
  ok(row, "A switch to tab row exists for the pinned tab");
  const actionButton = row.element.querySelector(".urlbarView-action-btn");
  ok(actionButton, "The row has a second action button");
  Assert.ok(
    actionButton.textContent.includes(WORKSPACE_NAME),
    "The second action names the workspace of the pinned tab"
  );

  const tabCount = gBrowser.tabs.length;
  UrlbarTestUtils.setSelectedRowIndex(window, row.index);
  await UrlbarTestUtils.promisePopupClose(window, () =>
    EventUtils.synthesizeKey("KEY_Enter")
  );
  await TestUtils.waitForCondition(
    () => tabsWithUrlInWorkspace(defaultWorkspace).length == 1,
    "Enter opens the URL in the active workspace"
  );
  Assert.equal(
    gBrowser.tabs.length,
    tabCount + 1,
    "Enter opens the URL in a new tab rather than the selected tab"
  );
  Assert.equal(
    gZenWorkspaces.activeWorkspace,
    defaultWorkspace.uuid,
    "The active workspace does not change"
  );
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    workspace.uuid,
    "The pinned tab stays in its workspace"
  );
  Assert.ok(tab.pinned, "The pinned tab stays pinned");

  BrowserTestUtils.removeTab(tabsWithUrlInWorkspace(defaultWorkspace)[0]);
  await cleanUp({ workspace, defaultWorkspace });
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_tab_to_second_action_switches_workspace() {
  const { defaultWorkspace, workspace, tab } =
    await setupPinnedTabInOtherWorkspace();

  const row = await searchSwitchTabRow();
  ok(row, "A switch to tab row exists for the pinned tab");

  UrlbarTestUtils.setSelectedRowIndex(window, row.index);
  EventUtils.synthesizeKey("KEY_Tab");
  const selected = UrlbarTestUtils.getSelectedElement(window);
  Assert.ok(
    selected.classList.contains("urlbarView-action-btn"),
    "Tab moves the selection to the second action"
  );
  Assert.ok(
    selected.textContent.includes(WORKSPACE_NAME),
    "The selected second action names the workspace of the pinned tab"
  );

  await UrlbarTestUtils.promisePopupClose(window, () =>
    EventUtils.synthesizeKey("KEY_Enter")
  );
  await TestUtils.waitForCondition(
    () => gZenWorkspaces.activeWorkspace == workspace.uuid,
    "The second action switches to the pinned tab's workspace"
  );
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    workspace.uuid,
    "The pinned tab stays in its workspace"
  );
  Assert.equal(
    tabsWithUrlInWorkspace(defaultWorkspace).length,
    0,
    "No new tab opens in the workspace that was active"
  );

  await cleanUp({ workspace, defaultWorkspace });
  BrowserTestUtils.removeTab(tab);
});
