/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarProviderOpenTabs:
    "moz-src:///browser/components/urlbar/UrlbarProviderOpenTabs.sys.mjs",
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const TAB_URL = "http://mochi.test:8888/";
const OTHER_URL = "http://mochi.test:8888/?second";
const BARE_HOST = "mochi.test:8888";
const WORKSPACE_NAME = "Typed Host Work";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["privacy.userContext.enabled", true]],
  });
});

function switchTabRows() {
  const rows = [];
  for (let index = 0; index < UrlbarTestUtils.getResultCount(window); index++) {
    const row = UrlbarTestUtils.getRowAt(window, index);
    if (
      row.result.type == UrlbarShared.RESULT_TYPE.TAB_SWITCH &&
      row.result.payload.url == TAB_URL
    ) {
      rows.push(row);
    }
  }
  return rows;
}

async function typeInNewTab({ click }) {
  EventUtils.synthesizeKey("t", { accelKey: true });
  await TestUtils.waitForCondition(
    () => gURLBar.focused,
    "The URL bar is focused in the new tab"
  );
  const newTab = gBrowser.selectedTab;
  EventUtils.sendString(BARE_HOST, window);
  await UrlbarTestUtils.promiseSearchComplete(window);
  const rows = switchTabRows();
  if (click && rows.length) {
    EventUtils.synthesizeMouseAtCenter(rows[0], {}, window);
  } else {
    await UrlbarTestUtils.promisePopupClose(window, () =>
      EventUtils.synthesizeKey("KEY_Escape")
    );
  }
  await TestUtils.waitForTick();
  const selectedNewTab = gBrowser.selectedTab == newTab;
  BrowserTestUtils.removeTab(newTab);
  return { rows, selectedNewTab };
}

async function deleteWorkspaceThroughMenu(workspace) {
  const deleteButton = document.createXULElement("toolbarbutton");
  deleteButton.setAttribute("zen-workspace-id", workspace.uuid);
  gZenWorkspaces.updateWorkspaceActionsMenu({
    target: {
      id: "zenWorkspaceMoreActions",
      anchorNode: deleteButton,
      querySelectorAll: () => [],
    },
  });
  const { prompt } = Services;
  registerCleanupFunction(() => {
    Services.prompt = prompt;
  });
  Services.prompt = { confirm: () => true };
  await gZenWorkspaces.contextDeleteWorkspace();
  await TestUtils.waitForCondition(
    () => !gZenWorkspaces.getWorkspaces().some(w => w.uuid == workspace.uuid),
    "The workspace is removed through the context menu delete"
  );
}

add_task(async function test_split_view_workspace_deleted_first() {
  const [defaultWorkspace] = gZenWorkspaces.getWorkspaces();
  await gZenWorkspaces.createAndSaveWorkspace(
    "Split Setup Work",
    undefined,
    false
  );
  const workspace = gZenWorkspaces
    .getWorkspaces()
    .find(w => w.name == "Split Setup Work");
  await gZenWorkspaces.changeWorkspace(workspace);
  const tabs = [];
  for (const url of [TAB_URL, OTHER_URL]) {
    const tab = BrowserTestUtils.addTab(gBrowser, url, { skipAnimation: true });
    await BrowserTestUtils.browserLoaded(tab.linkedBrowser);
    tabs.push(tab);
  }
  gBrowser.addTabSplitView(tabs);
  await gZenWorkspaces.changeWorkspace(defaultWorkspace);
  await deleteWorkspaceThroughMenu(workspace);
});

add_task(async function test_typed_host_switch_tab_row_after_delete() {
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

  const { rows: rowsBeforeDelete } = await typeInNewTab({ click: false });
  Assert.equal(
    rowsBeforeDelete.length,
    1,
    "The switch to tab row exists while the pinned tab is open"
  );

  await deleteWorkspaceThroughMenu(workspace);
  Assert.ok(!tab.isConnected, "The deleted workspace's tab is closed");

  const { rows, selectedNewTab } = await typeInNewTab({ click: true });
  Assert.equal(
    rows.length,
    0,
    "No switch to tab row remains for the deleted workspace's tab"
  );
  if (rows.length) {
    Assert.ok(
      selectedNewTab,
      "Clicking the stale switch to tab row leaves the new tab selected"
    );
  }

  const counts = (
    await UrlbarProviderOpenTabs.getDatabaseRegisteredOpenTabsForTests()
  ).filter(entry => entry.url == TAB_URL);
  Assert.deepEqual(
    counts,
    [],
    "No open tab count remains for the deleted workspace's tab"
  );
});
