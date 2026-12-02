/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// https://github.com/zen-browser/desktop/issues/8309
// Moving an Essential to a new window must not remove it from Essentials.

const TEST_URL = "https://example.com/";

function findPageTab(aWindow, aUrl) {
  return aWindow.gBrowser.tabs.find(
    tab =>
      tab.linkedBrowser?.currentURI?.spec === aUrl ||
      SessionStore.getTabState(tab).includes(aUrl)
  );
}

function isLiveEssential(aTab) {
  return (
    !!aTab &&
    aTab.isConnected &&
    !aTab.closing &&
    aTab.hasAttribute("zen-essential")
  );
}

add_task(async function test_moveEssentialToNewWindowKeepsEssential() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tabs.dnd-open-blank-window", true]],
  });

  await withNewSyncedWindow(async syncedWin => {
    const essential = gBrowser.addTrustedTab(TEST_URL, { inBackground: true });
    await BrowserTestUtils.browserLoaded(essential.linkedBrowser);
    gBrowser.pinTab(essential);
    gZenPinnedTabManager.addToEssentials(essential);
    const essentialId = essential.id;

    await TestUtils.waitForCondition(
      () =>
        isLiveEssential(
          gZenWindowSync.getItemFromWindow(syncedWin, essentialId)
        ),
      "The Essential is mirrored into the other synced window"
    );

    // Same call the "Move to New Window" context menu item makes.
    const newWindowPromise = BrowserTestUtils.waitForNewWindow();
    gBrowser.replaceTabsWithWindow(essential);
    const newWin = await newWindowPromise;
    await newWin.gZenWorkspaces.promiseInitialized;
    await TestUtils.waitForCondition(
      () => findPageTab(newWin, TEST_URL),
      "The new window shows the Essential's page"
    );
    // Let any sync work that the move kicked off finish.
    await new Promise(resolve => window.requestIdleCallback(resolve));
    await new Promise(resolve => syncedWin.requestIdleCallback(resolve));

    try {
      Assert.ok(
        isLiveEssential(gZenWindowSync.getItemFromWindow(window, essentialId)),
        "The Essential is still in Essentials in the source window"
      );
      Assert.ok(
        isLiveEssential(
          gZenWindowSync.getItemFromWindow(syncedWin, essentialId)
        ),
        "The Essential is still in Essentials in the other synced window"
      );
      const movedTab = findPageTab(newWin, TEST_URL);
      Assert.ok(
        !movedTab.hasAttribute("zen-essential") && !movedTab.pinned,
        "The new window gets a regular tab, not another Essential"
      );
    } finally {
      await BrowserTestUtils.closeWindow(newWin);
      const leftover = gZenWindowSync.getItemFromWindow(window, essentialId);
      if (leftover?.isConnected && !leftover.closing) {
        gZenPinnedTabManager.removeEssentials(leftover);
        BrowserTestUtils.removeTab(leftover);
      }
    }
  });

  await SpecialPowers.popPrefEnv();
});
