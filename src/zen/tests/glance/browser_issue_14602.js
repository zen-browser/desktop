/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_CtrlTabSkipsGlanceParent() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.ctrlTab.sortByRecentlyUsed", true]],
  });
  await BrowserTestUtils.withNewTab("https://example.org/", async () => {
    const previous = gBrowser.selectedTab;
    await BrowserTestUtils.withNewTab("https://example.com/", async () => {
      const parent = gBrowser.selectedTab;
      await openGlanceOnTab(async glance => {
        is(ctrlTab.tabList[0], glance, "The Glance is current");
        is(
          ctrlTab.tabList[1],
          previous,
          "One Ctrl+Tab reaches the previous tab"
        );
        gBrowser.selectedTab = previous;
        is(ctrlTab.tabList[1], glance, "Switching back reaches the Glance");
        ok(!ctrlTab.tabList.includes(parent), "The pair has only one preview");
        gBrowser.selectedTab = glance;
      });
      ok(ctrlTab.tabList.includes(parent), "Closing restores the parent");
    });
  });
});
