/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

Services.scriptloader.loadSubScript(
  "chrome://mochitests/content/browser/gfx/layers/apz/test/mochitest/apz_test_utils.js",
  this
);

Services.scriptloader.loadSubScript(
  "chrome://mochitests/content/browser/gfx/layers/apz/test/mochitest/apz_test_native_event_utils.js",
  this
);

async function swipeChangesSpace(element, x, y) {
  const before = gZenWorkspaces.activeWorkspace;
  await panRightToLeft(element, x, y, 2);
  return TestUtils.waitForCondition(
    () => gZenWorkspaces.activeWorkspace !== before,
    "Waiting for the swipe to change space",
    100,
    20
  ).then(
    () => true,
    () => false
  );
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["widget.disable-swipe-tracker", false],
      ["widget.swipe.velocity-twitch-tolerance", 0.0000001],
      ["widget.swipe.success-velocity-contribution", 0.0],
      ["widget.swipe.pixel-size", 550.0],
    ],
  });
});

add_task(async function test_swipe_from_overflow_padding() {
  await gZenWorkspaces.promiseInitialized;
  const originalWorkspace = gZenWorkspaces.activeWorkspace;
  const addedSpaces = [];
  const addedTabs = [];
  try {
    while (gZenWorkspaces.getWorkspaces().length < 3) {
      const space = await gZenWorkspaces.createAndSaveWorkspace("Swipe test");
      addedSpaces.push(space.uuid);
    }
    const middle = gZenWorkspaces.getWorkspaces()[1].uuid;
    await gZenWorkspaces.changeWorkspaceWithID(middle);

    const scrollbox = gZenWorkspaces.activeScrollbox;
    scrollbox.smoothScroll = false;
    while (!scrollbox.overflowing || addedTabs.length < 3) {
      addedTabs.push(
        await BrowserTestUtils.openNewForegroundTab(
          gBrowser,
          "https://example.com/",
          true
        )
      );
    }
    const inner = scrollbox.scrollbox;

    const scrollToEnd = async () => {
      await gZenWorkspaces.changeWorkspaceWithID(middle);
      await TestUtils.waitForCondition(() => {
        inner.scrollTop = inner.scrollTopMax;
        return inner.scrollTop >= inner.scrollTopMax - 1;
      }, "Waiting for the tab list to stay scrolled to the end");
      await new Promise(resolve => requestAnimationFrame(resolve));
      const lastTab = addedTabs.reduce((a, b) =>
        a.getBoundingClientRect().bottom > b.getBoundingClientRect().bottom
          ? a
          : b
      );
      return {
        lastTab,
        boxRect: inner.getBoundingClientRect(),
        tabRect: lastTab.getBoundingClientRect(),
      };
    };

    let { lastTab, boxRect, tabRect } = await scrollToEnd();
    const x = boxRect.width / 2;
    ok(
      await swipeChangesSpace(lastTab, x, tabRect.height / 2),
      "Swiping over the last tab changes space"
    );

    ({ boxRect, tabRect } = await scrollToEnd());
    Assert.greater(
      boxRect.bottom - tabRect.bottom,
      20,
      "There is padding below the last tab"
    );
    const paddingY = (tabRect.bottom + boxRect.bottom) / 2 - boxRect.top;
    ok(
      await swipeChangesSpace(inner, x, paddingY),
      "Swiping over the padding below the last tab changes space"
    );
  } finally {
    await gZenWorkspaces.changeWorkspaceWithID(originalWorkspace);
    for (const tab of addedTabs) {
      BrowserTestUtils.removeTab(tab);
    }
    for (const id of addedSpaces) {
      await gZenWorkspaces.removeWorkspace(id);
    }
  }
});
