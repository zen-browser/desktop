/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const TAB_URL = "http://mochi.test:8888/";
const WORKSPACE_NAME = "Indicator Work";
const CONTAINER_NAME = "Indicator Container";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["privacy.userContext.enabled", true]],
  });
});

// Text a user can see in the row. Hidden elements (display: none) are skipped,
// so a container chiclet that CSS hides does not count as an indicator.
function visibleText(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let text = "";
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.checkVisibility()) {
      text += node.textContent;
    }
  }
  return text;
}

// Returns the switch-to-tab rows for TAB_URL, with their row index.
async function searchSwitchTabRows() {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value: TAB_URL,
  });
  const rows = [];
  for (let index = 0; index < UrlbarTestUtils.getResultCount(window); index++) {
    const element = UrlbarTestUtils.getRowAt(window, index);
    const result = element.result;
    if (
      result.type == UrlbarShared.RESULT_TYPE.TAB_SWITCH &&
      result.payload.url == TAB_URL
    ) {
      rows.push({ index, element });
    }
  }
  return rows;
}

add_task(async function test_switchtab_row_shows_other_workspace() {
  const [defaultWorkspace] = gZenWorkspaces.getWorkspaces();

  const identity = ContextualIdentityService.create(
    CONTAINER_NAME,
    "fingerprint",
    "blue"
  );
  registerCleanupFunction(() =>
    ContextualIdentityService.remove(identity.userContextId)
  );

  await gZenWorkspaces.createAndSaveWorkspace(
    WORKSPACE_NAME,
    undefined,
    false,
    identity.userContextId
  );
  const workspace = gZenWorkspaces
    .getWorkspaces()
    .find(w => w.name == WORKSPACE_NAME);
  ok(workspace, "The workspace bound to the container exists");

  // Open the URL inside the other workspace, then return to the default one.
  await gZenWorkspaces.changeWorkspace(workspace);
  const tab = BrowserTestUtils.addTab(gBrowser, TAB_URL, {
    skipAnimation: true,
    userContextId: identity.userContextId,
  });
  await BrowserTestUtils.browserLoaded(tab.linkedBrowser);
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    workspace.uuid,
    "The tab lives in the other workspace"
  );
  await gZenWorkspaces.changeWorkspace(defaultWorkspace);

  // Requirement 1: the switch-to-tab row shows the other workspace or container.
  const rows = await searchSwitchTabRows();
  Assert.equal(rows.length, 1, "One switch to tab row for the URL");
  const text = visibleText(rows[0].element);
  Assert.ok(
    text.includes(WORKSPACE_NAME) || text.includes(CONTAINER_NAME),
    "The row shows the workspace or container of its tab"
  );

  // Requirement 2: selecting the row switches workspace and keeps the tab in place.
  UrlbarTestUtils.setSelectedRowIndex(window, rows[0].index);
  await UrlbarTestUtils.promisePopupClose(window, () =>
    EventUtils.synthesizeKey("KEY_Enter")
  );
  await TestUtils.waitForCondition(
    () => gZenWorkspaces.activeWorkspace == workspace.uuid,
    "Selecting the row switches to the tab's workspace"
  );
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    workspace.uuid,
    "The tab was not moved into the current workspace"
  );

  await gZenWorkspaces.changeWorkspace(defaultWorkspace);
  await gZenWorkspaces.removeWorkspace(workspace.uuid);
  BrowserTestUtils.removeTab(tab);
});
