/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const root = document.documentElement;

async function setLayout(singleToolbar, prefs = []) {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.sidebar-expanded", true],
      ["zen.view.use-single-toolbar", singleToolbar],
      ...prefs,
    ],
  });
  await TestUtils.waitForCondition(
    () => root.hasAttribute("zen-single-toolbar") === singleToolbar,
    "The layout is set"
  );
}

async function toggleSidebar() {
  const wasExpanded = root.hasAttribute("zen-sidebar-expanded");
  document.getElementById("cmd_zenToggleSidebar").doCommand();
  await TestUtils.waitForCondition(
    () => root.hasAttribute("zen-sidebar-expanded") !== wasExpanded,
    "The sidebar changes its width"
  );
}

async function setCompactMode(value) {
  const toggled = BrowserTestUtils.waitForEvent(
    window,
    "ZenCompactMode:Toggled"
  );
  gZenCompactModeManager.preference = value;
  await toggled;
}

add_task(async function test_layout_comes_back() {
  for (const singleToolbar of [true, false]) {
    await setLayout(singleToolbar);

    await toggleSidebar();
    ok(
      !root.hasAttribute("zen-single-toolbar"),
      "A collapsed sidebar has no room for the toolbar"
    );

    await toggleSidebar();
    is(
      root.hasAttribute("zen-single-toolbar"),
      singleToolbar,
      "The layout is the same as before collapsing"
    );
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_compact_mode_can_leave_collapsed_sidebar() {
  await setLayout(true, [
    // The side without the window buttons
    [
      "zen.tabs.vertical.right-side",
      !gZenVerticalTabsManager.isWindowsStyledButtons,
    ],
    ["zen.view.compact.hide-tabbar", false],
    ["zen.view.compact.hide-toolbar", true],
  ]);
  await setCompactMode(true);
  const sidebarFloats = () =>
    getComputedStyle(gNavToolbox).position === "fixed";
  ok(sidebarFloats(), "The single toolbar hides together with its sidebar");

  await toggleSidebar();
  ok(!sidebarFloats(), "Only the toolbar hides once the sidebar is collapsed");

  await toggleSidebar();
  ok(sidebarFloats(), "The single toolbar hides with its sidebar again");

  await setCompactMode(false);
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_window_buttons_leave_hidden_sidebar() {
  const windowButtons = gZenVerticalTabsManager.actualWindowButtons;
  for (const singleToolbar of [true, false]) {
    await setLayout(singleToolbar, [
      // The side with the window buttons, where compact mode can't hide only
      // the toolbar and switches to hiding the collapsed sidebar.
      [
        "zen.tabs.vertical.right-side",
        gZenVerticalTabsManager.isWindowsStyledButtons,
      ],
      ["zen.view.compact.hide-tabbar", false],
      ["zen.view.compact.hide-toolbar", true],
    ]);
    await setCompactMode(true);

    await toggleSidebar();
    is(
      windowButtons.parentElement.id,
      "nav-bar",
      "The window buttons are at the edge of the toolbar"
    );

    await setCompactMode(false);
    await SpecialPowers.popPrefEnv();
  }
});
