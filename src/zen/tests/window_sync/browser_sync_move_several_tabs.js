/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Tabs moved to another space together must end up there in every window.
add_task(async function test_move_several_tabs() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.show-newtab-button-top", true]],
  });
  await gZenWorkspaces.promiseInitialized;
  const spaceA = gZenWorkspaces.getActiveWorkspace();
  const spaceB = await gZenWorkspaces.createAndSaveWorkspace("space B");
  await gZenWorkspaces.changeWorkspace(spaceA);
  const tabs = [];
  try {
    await withNewSyncedWindow(async win => {
      for (let i = 0; i < 4; i++) {
        tabs.push(BrowserTestUtils.addTab(gBrowser, `data:text/html,${i}`));
      }
      await TestUtils.waitForCondition(
        () => tabs.every(t => gZenWindowSync.getItemFromWindow(win, t.id)),
        "the tabs are mirrored"
      );

      gZenWorkspaces.moveTabsToWorkspace([...tabs], spaceB.uuid);

      const order = w =>
        [
          ...w.gZenWorkspaces.workspaceElement(spaceB.uuid).tabsContainer
            .children,
        ]
          .filter(item => tabs.some(t => t.id === item.id))
          .map(item => item.id);
      Assert.equal(order(window).length, tabs.length, "Every tab moved here");
      await TestUtils.waitForCondition(
        () => JSON.stringify(order(win)) === JSON.stringify(order(window)),
        "every tab moved to space B in the other window, in the same order"
      );
    });
  } finally {
    for (const tab of tabs) {
      BrowserTestUtils.removeTab(tab);
    }
    await gZenWorkspaces.removeWorkspace(spaceB.uuid);
    await SpecialPowers.popPrefEnv();
  }
});
