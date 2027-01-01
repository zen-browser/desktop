/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { UrlbarTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/UrlbarTestUtils.sys.mjs"
);

/**
 * @param {object} [staleToken] - Token of a session the pane will supersede.
 */
async function stageEmptySplit(staleToken = null) {
  let staleClosed = null;

  if (staleToken) {
    staleClosed = BrowserTestUtils.waitForEvent(
      window,
      "ZenURLBarClosed",
      false,
      event => gZenUIManager.matchesCloseToken(staleToken, event)
    );
  }
  const staleClose = gURLBar._zenHandleUrlbarClose;
  document.getElementById("cmd_zenNewEmptySplit").doCommand();
  await TestUtils.waitForCondition(
    () =>
      gURLBar._zenHandleUrlbarClose &&
      gURLBar._zenHandleUrlbarClose !== staleClose,
    "Waiting for the staged pane to open its own urlbar session"
  );
  await UrlbarTestUtils.promisePopupOpen(window, () => {});

  if (staleClosed) {
    await staleClosed;
  }

  ok(gURLBar.view.isOpen, "The staged pane's urlbar is still open");
  Assert.equal(
    gBrowser.selectedTab,
    gZenWorkspaces._emptyTab,
    "The empty pane should be staged and selected"
  );
}

/**
 * Stages an empty split and commits it by picking the first urlbar result.
 *
 * @param {Tab} originalTab - The tab the split is being created from.
 * @param {object} [staleToken] - Token of a session the pane will supersede.
 */
async function createEmptySplitAndCheck(originalTab, staleToken = null) {
  await stageEmptySplit(staleToken);

  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value: "https://example.com",
  });
  const waitForActivationPromise = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  let result = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
  EventUtils.synthesizeMouseAtCenter(result.element.row, {});
  await waitForActivationPromise;
  await new Promise(resolve => {
    /* eslint-disable mozilla/no-arbitrary-setTimeout */
    setTimeout(async () => {
      resolve();
    }, 100);
  });
  const selectedTab = gBrowser.selectedTab;
  ok(
    gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The split view should not have crashed with two tabs in it"
  );
  ok(
    !gZenWorkspaces._emptyTab.splitView,
    "The empty tab should not be in split view"
  );
  ok(!gZenWorkspaces._emptyTab.group, "The empty tab should not be in a group");
  ok(selectedTab.splitView, "The selected tab should be in split view");
  ok(originalTab.splitView, "The original tab should be in split view");
  Assert.equal(
    gBrowser.tabpanels.querySelectorAll('[zen-split="true"]').length,
    2,
    "There should be two split views present"
  );
  await BrowserTestUtils.removeTab(selectedTab);
}

/**
 * @returns {Promise<object>} The session's close token.
 */
async function openUrlbarSession() {
  const closeToken = {};
  await UrlbarTestUtils.promisePopupOpen(window, () => {
    ok(
      gZenUIManager.handleNewTab(false, false, "tab", true, closeToken),
      "The urlbar session should have opened"
    );
  });
  ok(gURLBar.hasAttribute("zen-newtab"), "The session owns the urlbar");
  return closeToken;
}

add_task(async function test_Split_View_Empty() {
  await BrowserTestUtils.withNewTab("https://example.com", async function () {
    await createEmptySplitAndCheck(gBrowser.selectedTab);
  });
});

add_task(async function test_Split_View_Empty_With_Urlbar_Already_Open() {
  await SimpleTest.promiseFocus(window);
  await BrowserTestUtils.withNewTab("https://example.com", async function () {
    const staleToken = await openUrlbarSession();
    await createEmptySplitAndCheck(gBrowser.selectedTab, staleToken);
  });
});

add_task(async function test_Split_View_Empty_Cancelled_With_Urlbar_Open() {
  await SimpleTest.promiseFocus(window);
  await BrowserTestUtils.withNewTab("https://example.com", async function () {
    const originalTab = gBrowser.selectedTab;
    const command = document.getElementById("cmd_zenNewEmptySplit");
    const staleToken = await openUrlbarSession();
    await stageEmptySplit(staleToken);

    EventUtils.synthesizeKey("KEY_Escape");
    await TestUtils.waitForCondition(
      () =>
        !gZenWorkspaces._emptyTab.splitView &&
        gBrowser.selectedTab === originalTab,
      "Waiting for the staged pane to be discarded"
    );

    ok(
      !gZenWorkspaces._emptyTab.group,
      "The empty tab should not be left in a group"
    );
    Assert.equal(
      gZenViewSplitter._data.findIndex(group =>
        group.tabs.includes(gZenWorkspaces._emptyTab)
      ),
      -1,
      "No split group should still hold the empty tab"
    );
    ok(
      !command.hasAttribute("disabled"),
      "New Empty Split View should be usable again"
    );
    ok(!originalTab.splitView, "The original tab should not be in split view");
  });
});

add_task(async function test_Empty_Split_Inside_Existing_Split() {
  const first = await addTabTo(gBrowser, getUrlForNthTab(1));
  const second = await addTabTo(gBrowser, getUrlForNthTab(2));
  await createSplitView([first, second], "vsep");
  gBrowser.selectedTab = first;
  const emptyTab = gZenWorkspaces._emptyTab;
  const staged = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  gZenViewSplitter.addSplitPane(
    first.linkedBrowser.closest(".browserSidebarContainer"),
    "after"
  );
  await staged;
  await UrlbarTestUtils.promisePopupOpen(window, () => {});
  const group = gZenViewSplitter._data[gZenViewSplitter.currentView];
  Assert.deepEqual(
    group.layoutTree.children.map(node => node.tab),
    [first, emptyTab, second],
    "The empty pane is staged right after the pane"
  );

  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value: "https://example.com",
  });
  const activated = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  const result = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
  EventUtils.synthesizeMouseAtCenter(result.element.row, {});
  await activated;
  const picked = gBrowser.selectedTab;
  Assert.deepEqual(
    group.layoutTree.children.map(node => node.tab),
    [first, picked, second],
    "The picked tab takes the empty pane's slot"
  );
  ok(picked.splitView, "The picked tab is part of the split");
  ok(!emptyTab.splitView && !emptyTab.group, "The empty tab is released");
  for (const tab of [picked, second, first]) {
    await BrowserTestUtils.removeTab(tab);
  }
});

add_task(async function test_Split_Shortcut_Changes_Current_Layout() {
  const neighbor = await addTabTo(gBrowser, getUrlForNthTab(3));
  await basicSplitNTabs(async tabs => {
    gBrowser.selectedTab = tabs[1];
    gZenViewSplitter.toggleShortcut("hsep");
    const split = gZenViewSplitter._data[gZenViewSplitter.currentView];
    Assert.deepEqual(split.tabs, tabs, "The split keeps the same tabs");
    Assert.equal(split.layoutTree.direction, "column", "The layout changed");
    Assert.equal(gBrowser.selectedTab, tabs[1], "The focused pane is kept");
    ok(!neighbor.splitView, "No other tab joins the split");
  }, "vsep");
  await BrowserTestUtils.removeTab(neighbor);
});

add_task(async function test_Empty_Split_From_Essential() {
  const essential = await addTabTo(gBrowser, getUrlForNthTab(1));
  gZenPinnedTabManager.addToEssentials(essential);
  gBrowser.selectedTab = essential;
  await stageEmptySplit();
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus,
    value: "https://example.com",
  });
  const activated = BrowserTestUtils.waitForEvent(
    window,
    "ZenViewSplitter:SplitViewActivated"
  );
  const result = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
  EventUtils.synthesizeMouseAtCenter(result.element.row, {});
  await activated;
  const picked = gBrowser.selectedTab;
  const split = gZenViewSplitter._data[gZenViewSplitter.currentView];
  Assert.equal(split.tabs.length, 2, "The split has two panes");
  Assert.equal(split.tabs[1], picked, "The picked tab is the focused pane");
  ok(
    essential.hasAttribute("zen-essential") && !essential.splitView,
    "The Essential is copied into the split, not moved"
  );
  for (const tab of [...split.tabs, essential]) {
    await BrowserTestUtils.removeTab(tab);
  }
});
