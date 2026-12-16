/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Essentials have no "zen-workspace-id", which used to exclude every regular
// tab when looking for the next tab to select after closing one.
async function checkClosingEssential(behavior) {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.pinned-tab-manager.close-shortcut-behavior", behavior],
      ["zen.tabs.select-recently-used-on-close", true],
    ],
  });

  const essential = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/1"
  );
  gZenPinnedTabManager.addToEssentials(essential);
  ok(
    !essential.hasAttribute("zen-workspace-id"),
    "The essential should not belong to any space"
  );

  const olderTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/2"
  );
  const previousTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/3"
  );

  await BrowserTestUtils.switchTab(gBrowser, essential);
  document.getElementById("cmd_close").doCommand();
  await TestUtils.waitForCondition(
    () => gBrowser.selectedTab !== essential,
    "The essential should not be selected after being closed"
  );

  Assert.equal(
    gBrowser.selectedTab,
    previousTab,
    `Closing an essential with "${behavior}" should select the previously used tab`
  );

  for (const tab of [essential, olderTab, previousTab]) {
    if (tab.isConnected && !tab.closing) {
      BrowserTestUtils.removeTab(tab);
    }
  }
  await SpecialPowers.popPrefEnv();
}

add_task(async function test_Close_Essential_Reset_Unload_Switch() {
  await checkClosingEssential("reset-unload-switch");
});

add_task(async function test_Close_Essential_Switch() {
  await checkClosingEssential("switch");
});

add_task(async function test_Close_Essential_Close() {
  await checkClosingEssential("close");
});
