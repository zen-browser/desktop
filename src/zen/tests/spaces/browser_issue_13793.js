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

add_task(async function test_swipe_from_audio_button() {
  await gZenWorkspaces.promiseInitialized;
  const originalWorkspace = gZenWorkspaces.activeWorkspace;
  const space = await gZenWorkspaces.createAndSaveWorkspace("Swipe test");
  await gZenWorkspaces.changeWorkspaceWithID(originalWorkspace);
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/",
    true
  );
  try {
    tab.toggleMuteAudio();
    const button = tab.audioButton;
    await TestUtils.waitForCondition(
      () => button.checkVisibility(),
      "The audio button is shown"
    );
    const rect = button.getBoundingClientRect();
    await panRightToLeft(button, rect.width / 2, rect.height / 2, 2);
    const changed = await TestUtils.waitForCondition(
      () => gZenWorkspaces.activeWorkspace !== originalWorkspace,
      "Waiting for the swipe to change space",
      100,
      20
    ).then(
      () => true,
      () => false
    );
    ok(changed, "Swiping over the audio button changes space");
  } finally {
    await gZenWorkspaces.changeWorkspaceWithID(originalWorkspace);
    BrowserTestUtils.removeTab(tab);
    await gZenWorkspaces.removeWorkspace(space.uuid);
  }
});
