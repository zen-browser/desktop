/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { ZenHistoryTreeStore } = ChromeUtils.importESModule(
  "resource:///modules/zen/historytree/ZenHistoryTreeStore.sys.mjs"
);

const URL_A = "https://example.com/browser/";
const URL_B = "https://example.org/browser/";
const URL_C = "https://example.net/browser/";

function spaceOf(tab) {
  return (
    tab.getAttribute("zen-workspace-id") || gZenWorkspaces.activeWorkspace || ""
  );
}

add_task(async function test_navigation_new_tab_and_switch() {
  await ZenHistoryTreeStore.clearAll();

  const tabA = await BrowserTestUtils.openNewForegroundTab(gBrowser, URL_A);
  BrowserTestUtils.startLoadingURIString(tabA.linkedBrowser, URL_B);
  await BrowserTestUtils.browserLoaded(tabA.linkedBrowser, false, URL_B);

  const tabC = await BrowserTestUtils.openNewForegroundTab(gBrowser, URL_C);
  await BrowserTestUtils.switchTab(gBrowser, tabA);

  const { nodes, edges } = await ZenHistoryTreeStore.query({
    spaceId: spaceOf(tabA),
  });
  const nodeFor = url => nodes.findLast(n => n.url === url);
  const a = nodeFor(URL_A);
  const b = nodeFor(URL_B);
  const c = nodeFor(URL_C);
  Assert.ok(a && b && c, "All three pages were recorded");
  Assert.equal(b.parentId, a.id, "Navigating in a tab makes a child");
  Assert.equal(b.tabId, a.tabId, "Both visits belong to the same tab");
  Assert.equal(c.parentId, b.id, "A new tab hangs off the page we were on");
  Assert.equal(c.edgeType, "new-tab", "New tab edge type");
  Assert.ok(
    edges.some(e => e.type === "switch" && e.from === c.id && e.to === b.id),
    "Switching back records a switch edge between the two visits"
  );

  BrowserTestUtils.removeTab(tabC);
  BrowserTestUtils.removeTab(tabA);
  await ZenHistoryTreeStore.clearAll();
});

add_task(async function test_private_windows_are_not_recorded() {
  await ZenHistoryTreeStore.clearAll();
  const win = await BrowserTestUtils.openNewBrowserWindow({ private: true });
  const tab = await BrowserTestUtils.openNewForegroundTab(win.gBrowser, URL_A);
  const spaces = await ZenHistoryTreeStore.listSpaces();
  Assert.equal(spaces.length, 0, "Nothing was recorded from a private window");
  BrowserTestUtils.removeTab(tab);
  await BrowserTestUtils.closeWindow(win);
});
