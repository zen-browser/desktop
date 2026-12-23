/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { TabStateFlusher } = ChromeUtils.importESModule(
  "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs"
);

async function makeNewEmptyTab() {
  let tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "about:blank"
  );
  gBrowser.selectedTab = tab;
  return tab;
}

add_task(async function test_Restore_Pinned_Tab() {
  await BrowserTestUtils.withNewTab(
    {
      gBrowser,
      url: "https://example.com/",
    },
    async function (browser) {
      let tab = gBrowser.getTabForBrowser(browser);
      gBrowser.pinTab(tab);
      ok(tab.pinned, "The tab should be pinned after being created");
      await BrowserTestUtils.removeTab(tab);
      await TabStateFlusher.flushWindow(window);
      const before = gBrowser.selectedTab;
      SessionWindowUI.restoreLastClosedTabOrWindowOrSession(window);
      await TestUtils.waitForCondition(
        () => gBrowser.selectedTab !== before && gBrowser.selectedTab.pinned,
        "the restored tab is selected and pinned"
      );
      tab = gBrowser.selectedTab;
      ok(tab.pinned, "The tab should be pinned after restore");
      ok(
        tab.parentElement.closest(".zen-workspace-pinned-tabs-section"),
        "The tab should be in the pinned tabs section after restore"
      );
      await makeNewEmptyTab();
      await BrowserTestUtils.removeTab(tab);
    }
  );
});

add_task(async function test_Restore_Essential_Tab() {
  await BrowserTestUtils.withNewTab(
    {
      gBrowser,
      url: "https://example.com/",
    },
    async function (browser) {
      let tab = gBrowser.getTabForBrowser(browser);
      gZenPinnedTabManager.addToEssentials(tab);
      ok(
        tab.hasAttribute("zen-essential"),
        "The tab should be marked as essential after being created"
      );
      await BrowserTestUtils.removeTab(tab);
      await TabStateFlusher.flushWindow(window);
      const before = gBrowser.selectedTab;
      SessionWindowUI.restoreLastClosedTabOrWindowOrSession(window);
      await TestUtils.waitForCondition(
        () =>
          gBrowser.selectedTab !== before &&
          gBrowser.selectedTab.hasAttribute("zen-essential"),
        "the restored tab is selected and essential"
      );
      tab = gBrowser.selectedTab;
      ok(
        tab.hasAttribute("zen-essential"),
        "The tab should be marked as essential after restore"
      );
      ok(
        tab.parentElement.closest(".zen-essentials-container"),
        "The tab should be in the essentials tabs section after restore"
      );
      await BrowserTestUtils.removeTab(tab);
    }
  );
});

async function openPinnedTabs(count) {
  const tabs = [];
  for (let i = 1; i <= count; i++) {
    const tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      `https://example.com/${i}`
    );
    gBrowser.pinTab(tab);
    tabs.push(tab);
  }
  return tabs;
}

// The pinned section from top to bottom: tab paths and the separator.
function pinnedSectionOrder() {
  return [...gZenWorkspaces.pinnedTabsContainer.children]
    .map(child => {
      if (child.classList.contains("pinned-tabs-container-separator")) {
        return "separator";
      }
      return gBrowser.isTab(child)
        ? child.linkedBrowser.currentURI.pathQueryRef
        : null;
    })
    .filter(Boolean);
}

async function restoreLastClosedPinnedTab() {
  await TabStateFlusher.flushWindow(window);
  const before = gBrowser.selectedTab;
  SessionWindowUI.restoreLastClosedTabOrWindowOrSession(window);
  await TestUtils.waitForCondition(
    () =>
      gBrowser.selectedTab !== before &&
      gBrowser.selectedTab.pinned &&
      gBrowser.selectedTab.linkedBrowser.currentURI.spec != "about:blank",
    "the restored pinned tab is selected and has its address"
  );
}

add_task(async function test_Restore_Pinned_Tab_Keeps_Its_Place() {
  const newTab = await makeNewEmptyTab();
  const [first] = await openPinnedTabs(3);
  await BrowserTestUtils.removeTab(first);
  await restoreLastClosedPinnedTab();
  Assert.deepEqual(
    pinnedSectionOrder(),
    ["/1", "/2", "/3", "separator"],
    "The restored pinned tab is back at the top, above the separator"
  );
  for (const tab of gBrowser.tabs.filter(t => t.pinned)) {
    await BrowserTestUtils.removeTab(tab);
  }
  await BrowserTestUtils.removeTab(newTab);
});

add_task(async function test_Restore_All_Closed_Pinned_Tabs() {
  const newTab = await makeNewEmptyTab();
  const tabs = await openPinnedTabs(3);
  for (const tab of tabs) {
    await BrowserTestUtils.removeTab(tab);
  }
  for (let i = 0; i < tabs.length; i++) {
    await restoreLastClosedPinnedTab();
  }
  Assert.deepEqual(
    pinnedSectionOrder(),
    ["/1", "/2", "/3", "separator"],
    "Restored pinned tabs keep their order above the separator"
  );
  for (const tab of gBrowser.tabs.filter(t => t.pinned)) {
    await BrowserTestUtils.removeTab(tab);
  }
  await BrowserTestUtils.removeTab(newTab);
});
