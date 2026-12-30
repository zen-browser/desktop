/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { TabStateFlusher } = ChromeUtils.importESModule(
  "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs"
);

const FIRST_PAGE = "https://example.com/unloaded/1";
const SECOND_PAGE = "https://example.com/unloaded/2";

add_task(async function test_unloadedTabKeepsHistoryFromOtherWindow() {
  const other = await BrowserTestUtils.openNewBrowserWindow();
  await other.gZenWorkspaces.promiseInitialized;

  const tab = BrowserTestUtils.addTab(gBrowser, FIRST_PAGE);
  await BrowserTestUtils.browserLoaded(tab.linkedBrowser, false, FIRST_PAGE);
  await TabStateFlusher.flush(tab.linkedBrowser);
  await TestUtils.waitForCondition(
    () => other.document.getElementById(tab.id),
    "Waiting for the tab to be synced to the other window"
  );
  const otherTab = other.document.getElementById(tab.id);

  Assert.ok(gBrowser.discardBrowser(tab), "The tab is unloaded");

  await SimpleTest.promiseFocus(other);
  other.gBrowser.selectedTab = otherTab;
  await TestUtils.waitForCondition(
    () => otherTab.linkedBrowser.currentURI.spec === FIRST_PAGE,
    "Waiting for the tab to load in the other window"
  );
  Assert.ok(
    !tab.linkedPanel,
    "The tab stays unloaded in the window it was unloaded in"
  );

  BrowserTestUtils.startLoadingURIString(otherTab.linkedBrowser, SECOND_PAGE);
  await BrowserTestUtils.browserLoaded(
    otherTab.linkedBrowser,
    false,
    SECOND_PAGE
  );
  await TabStateFlusher.flush(otherTab.linkedBrowser);

  await BrowserTestUtils.closeWindow(other);
  await TestUtils.waitForCondition(
    () => SessionStore.getTabState(tab).includes(SECOND_PAGE),
    "The tab keeps the page it went to in the window that closed"
  );

  BrowserTestUtils.removeTab(tab);
});
