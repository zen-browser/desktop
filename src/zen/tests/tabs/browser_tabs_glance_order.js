/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { openGlanceOnTab } = ChromeUtils.importESModule(
  "resource://testing-common/GlanceTestUtils.sys.mjs"
);

/**
 * The tab list as the strip rebuilds it, without the cached copy.
 *
 * @returns {Tab[]}
 */
function rebuiltTabs() {
  gBrowser.tabContainer._invalidateCachedTabs();
  return [...gBrowser.tabs];
}

function withoutGlanceTabs(tabs) {
  return tabs.filter(tab => !tab.hasAttribute("zen-glance-tab"));
}

add_task(async function test_ordinary_tabs_rebuild_in_order() {
  const tabs = [gBrowser.selectedTab];
  for (let i = 0; i < 3; i++) {
    tabs.push(
      await BrowserTestUtils.openNewForegroundTab(gBrowser, "about:blank")
    );
  }
  registerCleanupFunction(async () => {
    for (const tab of tabs) {
      if (!tab.closing) {
        await BrowserTestUtils.removeTab(tab);
      }
    }
  });

  ok(
    tabs.every(tab => !tab.hasAttribute("glance-id")),
    "No glance is attached"
  );
  Assert.deepEqual(rebuiltTabs(), tabs, "The tab list keeps the strip order");
});

add_task(async function test_glance_tab_follows_its_parent() {
  const [before, parent, after] = [
    gBrowser.selectedTab,
    await BrowserTestUtils.openNewForegroundTab(gBrowser, "about:blank"),
    await BrowserTestUtils.openNewForegroundTab(gBrowser, "about:blank"),
  ];
  registerCleanupFunction(async () => {
    for (const tab of [before, parent, after]) {
      if (!tab.closing) {
        await BrowserTestUtils.removeTab(tab);
      }
    }
  });

  await openGlanceOnTab(async glanceTab => {
    ok(parent.hasAttribute("glance-id"), "The parent knows it has a glance");
    ok(
      glanceTab.hasAttribute("zen-glance-tab"),
      "The glance is marked as a glance tab"
    );
    Assert.deepEqual(
      withoutGlanceTabs(rebuiltTabs()),
      withoutGlanceTabs([before, parent, after]),
      "Ordinary tabs keep their order around the glance"
    );
    const tabs = rebuiltTabs();
    Assert.equal(
      tabs.indexOf(glanceTab),
      tabs.indexOf(parent) + 1,
      "The glance tab comes right after its parent"
    );
  });
});
