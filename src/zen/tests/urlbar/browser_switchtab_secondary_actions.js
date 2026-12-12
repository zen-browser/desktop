/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const TAB_URL = "http://mochi.test:8888/";
const WORKSPACE_NAME = "Secondary Actions Work";
const START_URL = "http://mochi.test:8888/?start";
const SEARCH_TEXT = "mochitest index";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.urlbar.secondaryActions.switchToTab", true]],
  });
});

async function searchSwitchTabRow() {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value: SEARCH_TEXT,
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

function selectRowWithArrowKeys(index) {
  for (
    let presses = 0;
    UrlbarTestUtils.getSelectedRowIndex(window) != index && presses < 20;
    presses++
  ) {
    EventUtils.synthesizeKey("KEY_ArrowDown");
  }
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

add_task(async function test_default_action_opens_new_tab() {
  const { defaultWorkspace, workspace, tab } =
    await setupPinnedTabInOtherWorkspace();
  const startTab = BrowserTestUtils.addTab(gBrowser, START_URL, {
    skipAnimation: true,
  });
  await BrowserTestUtils.browserLoaded(startTab.linkedBrowser);
  gBrowser.selectedTab = startTab;

  const row = await searchSwitchTabRow();
  ok(row, "A switch to tab row exists for the pinned tab");
  const actionButton = row.element.querySelector(
    ".urlbarView-actions-container .urlbarView-action-btn"
  );
  ok(actionButton, "The row has a second action button");
  await TestUtils.waitForCondition(
    () => actionButton.textContent.trim() != "",
    "The second action is labelled"
  );
  Assert.ok(
    actionButton.textContent.includes(WORKSPACE_NAME),
    "The second action names the workspace of the pinned tab"
  );

  const tabCount = gBrowser.tabs.length;
  await UrlbarTestUtils.promisePopupClose(window, () =>
    EventUtils.synthesizeMouseAtCenter(row.element, {}, window)
  );
  await TestUtils.waitForCondition(
    () => tabsWithUrlInWorkspace(defaultWorkspace).length == 1,
    "Picking the row opens the URL in the active workspace"
  );
  Assert.equal(
    gBrowser.tabs.length,
    tabCount + 1,
    "The default action opens the URL in a new tab rather than the selected tab"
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

  for (const openTab of new Set([
    startTab,
    ...tabsWithUrlInWorkspace(defaultWorkspace),
  ])) {
    BrowserTestUtils.removeTab(openTab);
  }
  await cleanUp({ workspace, defaultWorkspace });
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_tab_to_second_action_switches_workspace() {
  const { defaultWorkspace, workspace, tab } =
    await setupPinnedTabInOtherWorkspace();

  const row = await searchSwitchTabRow();
  ok(row, "A switch to tab row exists for the pinned tab");

  selectRowWithArrowKeys(row.index);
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
