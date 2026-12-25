/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_window_buttons_top_edge_with_navbar_separator() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.use-single-toolbar", false]],
  });
  await TestUtils.waitForCondition(
    () => !gZenVerticalTabsManager._hasSetSingleToolbar,
    "Multiple toolbars are active"
  );

  const navbar = document.getElementById("nav-bar");
  navbar.style.setProperty("--tabs-navbar-separator-style", "solid");
  registerCleanupFunction(() =>
    navbar.style.removeProperty("--tabs-navbar-separator-style")
  );

  is(
    getComputedStyle(navbar).borderTopWidth,
    "0px",
    "The nav-bar has no top border with multiple toolbars"
  );

  const button = [...navbar.querySelectorAll(".titlebar-button")].find(
    b => b.getBoundingClientRect().width > 0
  );
  if (!button) {
    return;
  }
  const rect = button.getBoundingClientRect();
  const hit = document.elementFromPoint(
    rect.x + rect.width / 2,
    navbar.getBoundingClientRect().top
  );
  ok(
    button.contains(hit),
    "The top row of the nav-bar belongs to the window buttons"
  );
});
