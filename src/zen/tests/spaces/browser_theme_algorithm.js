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

  const originalAlgorithm = picker.useAlgo;
  try {
    picker.useAlgo = "analogous";
    picker.invalidateGradientCache(other.uuid);
    const rendered = picker.getGradientForWorkspace(other);

    Assert.ok(rendered.gradient, "The other space's gradient should be built");
    Assert.equal(
      picker.useAlgo,
      "analogous",
      "Rendering another space should leave the edited algorithm alone"
    );
  } finally {
    picker.useAlgo = originalAlgorithm;
    picker.invalidateGradientCache(other.uuid);
  }
});

add_task(async function test_ThemeRefreshKeepsWindowLocalDots() {
  await gZenWorkspaces.promiseInitialized;
  const picker = gZenThemePicker;
  const workspace = gZenWorkspaces.getActiveWorkspace();
  registerCleanupFunction(() => picker.onWorkspaceChange(workspace));

  const otherWindow = await BrowserTestUtils.openNewBrowserWindow();

  try {
    await otherWindow.gZenWorkspaces.promiseInitialized;
    picker.onWorkspaceChange(
      workspace,
      false,
      gradientTheme("complementary", 40)
    );
    const originalDots = picker.dots;
    Assert.equal(
      originalDots.length,
      1,
      "The picker should start with one dot"
    );

    otherWindow.gZenThemePicker.onWorkspaceChange(
      workspace,
      false,
      gradientTheme("complementary", 60)
    );
    Assert.strictEqual(
      picker.dots,
      originalDots,
      "Refreshing a theme from another window should keep the picker's array"
    );
    Assert.equal(picker.dots.length, 1, "The refresh should leave one dot");
    Assert.equal(
      picker.dots[0].lightness,
      60,
      "The refresh should replace the original dot with the updated one"
    );
  } finally {
    await BrowserTestUtils.closeWindow(otherWindow);
  }
  Assert.strictEqual(
    Object.getPrototypeOf(picker.dots),
    window.Array.prototype,
    "After the other window closes, the dot array should still belong to this window"
  );
});
