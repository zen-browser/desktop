/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.replace-newtab", false]],
  });

  registerCleanupFunction(async () => {
    await SpecialPowers.popPrefEnv();
  });
});

async function overflowTabStrip(scrollbox, openedTabs) {
  for (let i = 0; i < 80 && !scrollbox.hasAttribute("overflowing"); i++) {
    openedTabs.push(
      BrowserTestUtils.addTab(gBrowser, "about:blank", { skipAnimation: true })
    );
  }
  await TestUtils.waitForCondition(
    () => scrollbox.hasAttribute("overflowing"),
    "The tab strip should overflow once enough tabs are open."
  );
}

add_task(async function test_double_click_blank_space_with_scrollbar() {
  const workspace = gZenWorkspaces.activeWorkspaceElement;
  const scrollbox = workspace.querySelector("arrowscrollbox");
  const emptySpace = workspace.querySelector(".zen-workspace-empty-space");
  const openedTabs = [];

  try {
    await overflowTabStrip(scrollbox, openedTabs);

    Assert.equal(
      emptySpace.getBoundingClientRect().height,
      0,
      "The empty space after the tab strip collapses while the strip overflows."
    );

    const tabCount = gBrowser.tabs.length;
    EventUtils.sendMouseEvent({ type: "dblclick" }, scrollbox, window);
    await TestUtils.waitForCondition(
      () => gBrowser.tabs.length === tabCount + 1,
      "Double-clicking the blank tab area should open a new tab."
    );
    openedTabs.push(gBrowser.tabs[gBrowser.tabs.length - 1]);
  } finally {
    await Promise.all(openedTabs.map(tab => BrowserTestUtils.removeTab(tab)));
  }
});

add_task(async function test_double_click_tab_does_not_open_new_tab() {
  const workspace = gZenWorkspaces.activeWorkspaceElement;
  const scrollbox = workspace.querySelector("arrowscrollbox");
  const openedTabs = [];

  try {
    await overflowTabStrip(scrollbox, openedTabs);

    const tab = openedTabs[openedTabs.length - 1];
    const tabCount = gBrowser.tabs.length;
    EventUtils.sendMouseEvent({ type: "dblclick" }, tab, window);
    await new Promise(resolve => requestAnimationFrame(resolve));
    await new Promise(resolve => requestAnimationFrame(resolve));
    Assert.equal(
      gBrowser.tabs.length,
      tabCount,
      "Double-clicking a tab should not open a new tab."
    );
  } finally {
    await Promise.all(openedTabs.map(tab => BrowserTestUtils.removeTab(tab)));
  }
});
