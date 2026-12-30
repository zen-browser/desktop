/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { openGlanceOnTab } = ChromeUtils.importESModule(
  "resource://testing-common/GlanceTestUtils.sys.mjs"
);

const ICON_URL = "chrome://branding/content/icon32.png";

let space;
let scrollbox;
let pill;
let openedTabs = [];

function selectedIsVisible() {
  const port = scrollbox.scrollClientRect;
  const rect = gBrowser.selectedTab.getBoundingClientRect();
  return rect.bottom > port.top && rect.top < port.bottom;
}

add_setup(async function () {
  await gZenWorkspaces.promiseInitialized;
  space = gZenWorkspaces.activeWorkspaceElement;
  scrollbox = space.scrollbox;
  pill = space.querySelector(".zen-workspace-scroll-to-tab");
  scrollbox.smoothScroll = false;
  while (!scrollbox.overflowing) {
    openedTabs.push(
      await BrowserTestUtils.openNewForegroundTab(gBrowser, "about:blank", true)
    );
  }
  for (let i = 0; i < 6; i++) {
    openedTabs.push(
      await BrowserTestUtils.openNewForegroundTab(gBrowser, "about:blank", true)
    );
  }

  registerCleanupFunction(async () => {
    for (const tab of openedTabs) {
      if (tab.isConnected) {
        BrowserTestUtils.removeTab(tab);
      }
    }
  });
});

add_task(async function test_points_up_and_scrolls_back() {
  const tab = gBrowser.visibleTabs[0];
  gBrowser.setIcon(tab, ICON_URL);
  gBrowser.selectedTab = tab;
  scrollbox.ensureElementIsVisible(gBrowser.visibleTabs.at(-1), true);

  await TestUtils.waitForCondition(
    () => !pill.hidden,
    "The pill appears once the selected tab is scrolled out of sight"
  );
  Assert.equal(
    pill.getAttribute("direction"),
    "up",
    "It points up at a selected tab that is above the strip"
  );
  Assert.equal(
    pill.querySelector(".zen-workspace-scroll-to-tab-icon").src,
    ICON_URL,
    "It carries the selected tab's icon"
  );

  const port = scrollbox.scrollClientRect;
  Assert.greaterOrEqual(
    Math.round(pill.getBoundingClientRect().top),
    Math.round(port.top),
    "It sits below the space indicator, inside the scrolling area"
  );

  pill.click();
  await TestUtils.waitForCondition(
    () => pill.hidden,
    "Clicking it brings the selected tab back and takes the pill away"
  );
  Assert.ok(selectedIsVisible(), "The selected tab really is back in view");
});

add_task(async function test_points_down() {
  gBrowser.selectedTab = gBrowser.visibleTabs.at(-1);
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "The selected tab settles into view"
  );
  scrollbox.scrollbox.scrollTop = 0;

  await TestUtils.waitForCondition(
    () => !pill.hidden,
    "The pill appears for a selected tab below the strip"
  );
  Assert.equal(
    pill.getAttribute("direction"),
    "down",
    "It points down at a selected tab that is below the strip"
  );

  /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
  await new Promise(resolve => setTimeout(resolve, 300));
  Assert.equal(
    Math.round(scrollbox.scrollbox.scrollTop),
    0,
    "Showing the pill leaves the strip where the user put it"
  );
  Assert.ok(!pill.hidden, "And the pill is still being offered");
  Assert.lessOrEqual(
    Math.round(pill.getBoundingClientRect().bottom),
    Math.round(scrollbox.scrollClientRect.bottom),
    "The bottom pill stays inside the scrolling area too"
  );

  scrollbox.ensureElementIsVisible(gBrowser.selectedTab, true);
  await TestUtils.waitForCondition(
    () => pill.hidden,
    "The pill goes away once the selected tab is back in view"
  );
});

add_task(async function test_sidebar_changes_keep_the_scroll_position() {
  const scrollAway = async () => {
    scrollbox.scrollbox.scrollTop = scrollbox.scrollbox.scrollTopMax;
    await TestUtils.waitForCondition(() => !pill.hidden, "The pill is showing");
    Assert.ok(!selectedIsVisible(), "The selected tab is out of sight");
  };
  const settle = () =>
    /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
    new Promise(resolve => setTimeout(resolve, 500));

  gBrowser.selectedTab = gBrowser.visibleTabs[0];
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "The selected tab settles into view"
  );
  await settle();

  await scrollAway();
  const initialWidth = gNavToolbox.style.width;
  const splitter = document.getElementById("zen-sidebar-splitter");
  const { left, width } = splitter.getBoundingClientRect();
  const drag = (type, offset = 0) =>
    EventUtils.synthesizeMouseAtPoint(
      left + width / 2 + offset,
      window.innerHeight / 2,
      { type, button: 0 }
    );
  drag("mousemove");
  drag("mousedown");
  drag("mousemove", 40);
  await TestUtils.waitForCondition(
    () => gNavToolbox.style.width !== initialWidth,
    "The sidebar follows the pointer"
  );
  drag("mouseup", 40);
  await settle();
  Assert.ok(!selectedIsVisible(), "Resizing the sidebar doesn't scroll back");
  gNavToolbox.style.width = initialWidth;
  gNavToolbox.setAttribute("width", initialWidth);

  for (const compact of [true, false]) {
    await scrollAway();
    gZenCompactModeManager.preference = compact;
    await settle();
    Assert.ok(
      !selectedIsVisible(),
      `Turning compact mode ${compact ? "on" : "off"} doesn't scroll back`
    );
  }

  gBrowser.selectedTab = gBrowser.visibleTabs.at(-1);
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "Selecting another tab still scrolls to it"
  );
});

add_task(async function test_never_offered_for_an_essential() {
  const essential = openedTabs.pop();
  gZenPinnedTabManager.addToEssentials(essential);
  await TestUtils.waitForCondition(
    () => essential.hasAttribute("zen-essential"),
    "The tab is set aside as an essential"
  );
  gBrowser.selectedTab = gBrowser.visibleTabs[1];
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "The selected tab settles into view"
  );

  scrollbox.scrollbox.scrollTop = scrollbox.scrollbox.scrollTopMax;
  await TestUtils.waitForCondition(() => !pill.hidden, "The pill is showing");

  gBrowser.selectedTab = essential;
  await TestUtils.waitForCondition(
    () => pill.hidden,
    "Selecting an essential takes the pill away"
  );

  gZenPinnedTabManager.removeEssentials(essential);
  BrowserTestUtils.removeTab(essential);
  gBrowser.selectedTab = gBrowser.visibleTabs.at(-1);
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "Back on a tab in the strip"
  );
});

add_task(async function test_never_offered_for_a_glance_from_an_essential() {
  // The glance tab is drawn inside the essential, so it is never in the strip.
  const essential = openedTabs.pop();
  gZenPinnedTabManager.addToEssentials(essential);
  await TestUtils.waitForCondition(
    () => essential.hasAttribute("zen-essential"),
    "The tab is set aside as an essential"
  );
  gBrowser.selectedTab = essential;
  await openGlanceOnTab(window, async () => {
    scrollbox.scrollbox.scrollTop = scrollbox.scrollbox.scrollTopMax;
    /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
    await new Promise(resolve => setTimeout(resolve, 400));
    Assert.ok(
      pill.hidden,
      "Nothing is offered for a glance opened from an essential"
    );
  });

  gZenPinnedTabManager.removeEssentials(essential);
  BrowserTestUtils.removeTab(essential);
  gBrowser.selectedTab = gBrowser.visibleTabs.at(-1);
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "Back on a tab in the strip"
  );
});

add_task(async function test_never_offered_for_the_empty_tab() {
  const emptyTab = space.querySelector("tab[zen-empty-tab]");
  if (!emptyTab) {
    info("This space has no empty tab to check");
    return;
  }

  gBrowser.selectedTab = emptyTab;
  scrollbox.scrollbox.scrollTop = scrollbox.scrollbox.scrollTopMax;
  /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
  await new Promise(resolve => setTimeout(resolve, 300));
  Assert.ok(pill.hidden, "The empty tab is never offered");

  gBrowser.selectedTab = gBrowser.visibleTabs.at(-1);
  await TestUtils.waitForCondition(
    () => selectedIsVisible(),
    "Back to a real tab"
  );
});

add_task(async function test_never_offered_while_the_sidebar_is_collapsed() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.sidebar-expanded", false]],
  });
  try {
    await TestUtils.waitForCondition(
      () => !document.documentElement.hasAttribute("zen-sidebar-expanded"),
      "The sidebar collapses"
    );

    gBrowser.selectedTab = gBrowser.visibleTabs[1];
    await TestUtils.waitForCondition(
      () => selectedIsVisible(),
      "The selected tab settles into view"
    );
    Assert.ok(
      scrollbox.overflowing,
      "The strip still overflows when collapsed"
    );

    scrollbox.scrollbox.scrollTop = scrollbox.scrollbox.scrollTopMax;
    /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
    await new Promise(resolve => setTimeout(resolve, 400));
    Assert.equal(
      getComputedStyle(pill).display,
      "none",
      "A collapsed sidebar never draws the pill"
    );
  } finally {
    await SpecialPowers.popPrefEnv();
    await TestUtils.waitForCondition(
      () => document.documentElement.hasAttribute("zen-sidebar-expanded"),
      "The sidebar is expanded again"
    );
  }
});

add_task(async function test_can_be_turned_off() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.show-scroll-to-selected-tab", false]],
  });
  try {
    gBrowser.selectedTab = gBrowser.visibleTabs[2];
    await TestUtils.waitForCondition(
      () => selectedIsVisible(),
      "The selected tab settles into view"
    );
    scrollbox.scrollbox.scrollTop = scrollbox.scrollbox.scrollTopMax;
    /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
    await new Promise(resolve => setTimeout(resolve, 400));
    Assert.ok(pill.hidden, "Nothing is offered once the pref is turned off");
  } finally {
    await SpecialPowers.popPrefEnv();
  }
});

// Revealing a tab from a collapsed folder puts it in the strip out of view for
// a moment before _handleTabSelect scrolls to it. The pill is for a tab the
// strip has scrolled away from, so it must not blink during that gap.
add_task(async function test_no_blink_when_revealing_a_tab_from_a_folder() {
  const folderTab = openedTabs[0];
  const folder = await gZenFolders.createFolder([folderTab], {
    renameFolder: false,
    label: "folded",
  });
  folder.collapsed = true;
  Assert.ok(!folderTab.visible, "The folder's tab is tucked away");

  // Park the strip at the far end, so the revealed tab starts out of view.
  gBrowser.selectedTab = gBrowser.visibleTabs.at(-1);
  await TestUtils.waitForCondition(
    () => selectedIsVisible() && pill.hidden,
    "the strip settles away from the folder"
  );

  let blinks = 0;
  const watcher = new MutationObserver(() => {
    if (!pill.hidden) {
      blinks++;
    }
  });
  watcher.observe(pill, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  try {
    gBrowser.selectedTab = folderTab;
    await TestUtils.waitForCondition(
      () => folderTab.visible && selectedIsVisible(),
      "the folder opens and the strip scrolls to its tab"
    );
    /* eslint-disable-next-line mozilla/no-arbitrary-setTimeout */
    await new Promise(resolve => setTimeout(resolve, 400));

    Assert.equal(blinks, 0, "The pill never showed while the tab was revealed");
    Assert.ok(pill.hidden, "and it is still hidden afterwards");
  } finally {
    watcher.disconnect();
  }

  // The pill still works for this tab once it has been in view.
  scrollbox.ensureElementIsVisible(gBrowser.visibleTabs.at(-1), true);
  await TestUtils.waitForCondition(
    () => !pill.hidden,
    "Scrolling away from it afterwards still offers the pill"
  );

  gBrowser.selectedTab = openedTabs.at(-1);
  await TestUtils.waitForCondition(() => pill.hidden, "the pill goes away");

  openedTabs = openedTabs.filter(t => t !== folderTab);
  const folderGone = BrowserTestUtils.waitForEvent(folder, "TabGroupRemoved");
  folder.delete();
  await folderGone;
  await TestUtils.waitForCondition(
    () => !folder.isConnected,
    "the folder is gone"
  );
  // folder.delete() takes its own tabs, including its empty-tab placeholder,
  // with it. The space has a placeholder of its own that must be left alone.
  if (folderTab.isConnected) {
    BrowserTestUtils.removeTab(folderTab);
  }
});

add_task(async function test_hidden_when_the_strip_does_not_overflow() {
  for (const tab of openedTabs) {
    if (tab.isConnected) {
      BrowserTestUtils.removeTab(tab);
    }
  }
  openedTabs = [];

  await TestUtils.waitForCondition(
    () => !scrollbox.overflowing,
    "The strip no longer overflows"
  );
  await TestUtils.waitForCondition(
    () => pill.hidden,
    "A strip that fits never offers the pill"
  );
});
