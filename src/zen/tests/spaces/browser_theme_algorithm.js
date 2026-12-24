/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function gradientTheme(algorithm, lightness) {
  return {
    type: "gradient",
    gradientColors: [
      {
        c: [120, 40, 200],
        isCustom: false,
        algorithm,
        isPrimary: true,
        lightness,
        position: { x: 10, y: 10 },
        type: "primary",
      },
    ],
    opacity: 0.5,
    texture: 0,
  };
}

add_task(async function test_RenderingAnotherSpaceKeepsTheAlgorithm() {
  await gZenWorkspaces.promiseInitialized;
  const picker = gZenThemePicker;
  const other = {
    uuid: "test-theme-algorithm-other",
    theme: gradientTheme("complementary", 40),
  };

  picker.useAlgo = "analogous";
  picker.invalidateGradientCache(other.uuid);
  const rendered = picker.getGradientForWorkspace(other);

  Assert.ok(rendered.gradient, "The other space's gradient should be built");
  Assert.equal(
    picker.useAlgo,
    "analogous",
    "Rendering another space should leave the edited algorithm alone"
  );

  picker.invalidateGradientCache(other.uuid);
});

add_task(async function test_RemovingSpaceReleasesItsGradient() {
  await gZenWorkspaces.promiseInitialized;
  const space = await gZenWorkspaces.createAndSaveWorkspace(
    "Temporary theme",
    undefined,
    true
  );
  const picker = gZenThemePicker;
  const rendered = picker.getGradientForWorkspace(space);
  Assert.equal(
    picker.getGradientForWorkspace(space),
    rendered,
    "The workspace reuses its cached gradient"
  );
  await gZenWorkspaces.removeWorkspace(space.uuid);
  Assert.notEqual(
    picker.getGradientForWorkspace(space),
    rendered,
    "Removing a workspace drops its cached gradient"
  );
  picker.invalidateGradientCache(space.uuid);
});

add_task(async function test_TransparencyChangeRefreshesSpaceBackground() {
  if (AppConstants.platform !== "linux") {
    return;
  }

  await gZenWorkspaces.promiseInitialized;
  const transparencyPref = "zen.widget.linux.transparency";
  await SpecialPowers.pushPrefEnv({
    set: [
      [transparencyPref, false],
      ["zen.view.window.scheme", 1],
    ],
  });

  const originalSpace = gZenWorkspaces.getActiveWorkspace();
  const themedSpace = await gZenWorkspaces.createAndSaveWorkspace(
    "Background transparency"
  );
  try {
    themedSpace.theme = { ...gradientTheme("complementary", 40), opacity: 0.2 };
    gZenWorkspaces.saveWorkspace(themedSpace);

    const background = () =>
      gZenThemePicker.browserBackgroundElement.style
        .getPropertyValue("--zen-main-browser-background")
        .trim();

    await gZenWorkspaces.changeWorkspace(originalSpace);
    await gZenWorkspaces.changeWorkspace(themedSpace);
    const opaqueBackground = background();
    Assert.ok(
      opaqueBackground.startsWith("rgb("),
      "The cached background is opaque"
    );

    await gZenWorkspaces.changeWorkspace(originalSpace);
    await SpecialPowers.pushPrefEnv({ set: [[transparencyPref, true]] });
    await gZenWorkspaces.changeWorkspace(themedSpace);
    Assert.ok(
      background().startsWith("rgba("),
      "Returning to the space uses a translucent background"
    );

    await gZenWorkspaces.changeWorkspace(originalSpace);
    await SpecialPowers.popPrefEnv();
    await gZenWorkspaces.changeWorkspace(themedSpace);
    Assert.equal(
      background(),
      opaqueBackground,
      "Disabling transparency restores the opaque background"
    );
  } finally {
    await gZenWorkspaces.changeWorkspace(originalSpace);
    await gZenWorkspaces.removeWorkspace(themedSpace.uuid);
  }
});
