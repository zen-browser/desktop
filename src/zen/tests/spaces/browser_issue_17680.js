/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

async function openWindowOnEmptyTab(options) {
  const newWindow = await BrowserTestUtils.openNewBrowserWindow(options);
  await newWindow.gZenWorkspaces.promiseInitialized;

  newWindow.gZenWorkspaces.selectEmptyTab();
  ok(
    newWindow.gBrowser.selectedTab.hasAttribute("zen-empty-tab"),
    "The empty tab should be selected"
  );
  return newWindow;
}

async function closeCurrentTabFromQuitDialog(win) {
  const dialogClosed = BrowserTestUtils.promiseAlertDialog("extra1");
  win.canQuitApplication(undefined, "shortcut");
  await dialogClosed;
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.warnOnQuit", true],
      ["browser.warnOnQuitShortcut", true],
      ["zen.testing.enabled", false],
      ["zen.window-sync.enabled", false],
    ],
  });
});

add_task(async function test_Issue_17680() {
  for (const isPrivate of [false, true]) {
    const newWindow = await openWindowOnEmptyTab({ private: isPrivate });

    const unloadEvent = BrowserTestUtils.waitForEvent(newWindow, "unload");
    await closeCurrentTabFromQuitDialog(newWindow);
    await unloadEvent;

    ok(
      newWindow.closed,
      `"Close current tab" on the empty tab should close the window, private=${isPrivate}`
    );
  }
});

add_task(async function test_Issue_17680_Keep_Selected_Tabs() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.tabs.close-window-with-empty", false]],
  });

  const newWindow = await openWindowOnEmptyTab();
  const { gBrowser } = newWindow;
  const pinnedTabs = [1, 2].map(() => {
    const tab = gBrowser.addTrustedTab("about:blank", { skipAnimation: true });
    gBrowser.pinTab(tab);
    gBrowser.addToMultiSelectedTabs(tab);
    return tab;
  });
  const emptyTab = gBrowser.selectedTab;
  Assert.greater(
    gBrowser.multiSelectedTabsCount,
    1,
    "The pinned tabs should be selected together"
  );

  await closeCurrentTabFromQuitDialog(newWindow);

  for (const tab of [...pinnedTabs, emptyTab]) {
    ok(tab.isConnected && !tab.closing, "The tab should still be open");
  }
  Assert.equal(gBrowser.selectedTab, emptyTab, "The empty tab stays selected");

  await BrowserTestUtils.closeWindow(newWindow);
  await SpecialPowers.popPrefEnv();
});
