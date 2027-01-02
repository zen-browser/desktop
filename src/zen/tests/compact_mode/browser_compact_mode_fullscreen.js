/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

async function toggleFullScreen(expectedCompact) {
  const changed = BrowserTestUtils.waitForEvent(window, "fullscreen");
  BrowserCommands.fullScreen();
  await changed;
  await TestUtils.waitForCondition(
    () => gZenCompactModeManager.preference === expectedCompact,
    `Compact mode should be ${expectedCompact ? "on" : "off"}`
  );
}

add_task(async function test_fullscreen_uses_compact_mode_until_it_ends() {
  ok(!gZenCompactModeManager.preference, "Compact mode starts off");

  await toggleFullScreen(true);
  ok(
    !Services.prefs.getBoolPref("zen.view.compact.enable-at-startup", false),
    "Fullscreen doesn't turn compact mode on for the next start"
  );

  gZenCompactModeManager.toggle();
  await TestUtils.waitForCondition(
    () => !document.documentElement.hasAttribute("zen-no-padding"),
    "The padding is back when compact mode is turned off in fullscreen"
  );
  gZenCompactModeManager.toggle();
  await TestUtils.waitForCondition(
    () => document.documentElement.hasAttribute("zen-no-padding"),
    "The padding is gone when compact mode is turned on again"
  );

  await toggleFullScreen(false);
});

add_task(async function test_fullscreen_hides_the_top_toolbar_too() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.use-single-toolbar", false]],
  });
  const toolbar = document.getElementById("zen-appcontent-navbar-wrapper");

  await toggleFullScreen(true);
  await TestUtils.waitForCondition(
    () => toolbar.getBoundingClientRect().height < 1,
    "The top toolbar is hidden in fullscreen"
  );
  ok(
    !Services.prefs.getBoolPref("zen.view.compact.hide-toolbar"),
    "The saved compact mode setting is unchanged"
  );

  await toggleFullScreen(false);
  await TestUtils.waitForCondition(
    () => toolbar.getBoundingClientRect().height > 30,
    "The top toolbar is back after fullscreen"
  );
  await SpecialPowers.popPrefEnv();
});
