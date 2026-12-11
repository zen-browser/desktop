/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

requestLongerTimeout(2);

// Tabs moved to another space together must end up there in every window.

/** Waits until new tabs here are mirrored into `wins`. */
async function waitUntilSyncing(wins) {
  await TestUtils.waitForCondition(async () => {
    const probe = BrowserTestUtils.addTab(gBrowser, "about:blank");
    try {
      return await TestUtils.waitForCondition(
        () => wins.every(w => gZenWindowSync.getItemFromWindow(w, probe.id)),
        "probe is mirrored",
        100,
        5
      ).then(
        () => true,
        () => false
      );
    } finally {
      BrowserTestUtils.removeTab(probe);
    }
  }, "window sync handles new tabs");
}

async function testMove({ newTabsAtTop, pinned = false, otherWindows = 1 }) {
  await gZenWorkspaces.promiseInitialized;
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.show-newtab-button-top", newTabsAtTop]],
  });
  const spaceA = gZenWorkspaces.getActiveWorkspace();
  const spaceB = await gZenWorkspaces.createAndSaveWorkspace("space B");
  await gZenWorkspaces.changeWorkspace(spaceA);
  const wins = [];
  const tabs = [];
  try {
    for (let i = 0; i < otherWindows; i++) {
      const win = await BrowserTestUtils.openNewBrowserWindow();
      await win.gZenWorkspaces.promiseInitialized;
      wins.push(win);
    }
    await waitUntilSyncing(wins);
    for (let i = 0; i < 4; i++) {
      const tab = BrowserTestUtils.addTab(gBrowser, `data:text/html,${i}`);
      tabs.push(tab);
      if (pinned) {
        gBrowser.pinTab(tab);
      }
    }
    await TestUtils.waitForCondition(
      () =>
        wins.every(w =>
          tabs.every(
            t => gZenWindowSync.getItemFromWindow(w, t.id)?.pinned === pinned
          )
        ),
      "the tabs are mirrored"
    );

    gZenWorkspaces.moveTabsToWorkspace([...tabs], spaceB.uuid);

    const section = w => {
      const space = w.gZenWorkspaces.workspaceElement(spaceB.uuid);
      return pinned ? space.pinnedTabsContainer : space.tabsContainer;
    };
    const order = w =>
      [...section(w).children]
        .filter(item => tabs.some(t => t.id === item.id))
        .map(item => item.id);
    Assert.equal(order(window).length, tabs.length, "Every tab moved here");
    for (const win of wins) {
      await TestUtils.waitForCondition(
        () => JSON.stringify(order(win)) === JSON.stringify(order(window)),
        "every tab moved to space B in the other window, in the same order"
      );
    }
  } finally {
    for (const tab of tabs) {
      BrowserTestUtils.removeTab(tab);
    }
    for (const win of wins) {
      await BrowserTestUtils.closeWindow(win);
    }
    await gZenWorkspaces.removeWorkspace(spaceB.uuid);
    await SpecialPowers.popPrefEnv();
  }
}

add_task(async function test_new_tabs_at_top() {
  await testMove({ newTabsAtTop: true });
});

add_task(async function test_new_tabs_at_bottom() {
  await testMove({ newTabsAtTop: false });
});

add_task(async function test_pinned_tabs() {
  await testMove({ newTabsAtTop: true, pinned: true });
});

add_task(async function test_three_windows() {
  await testMove({ newTabsAtTop: true, otherWindows: 2 });
});
