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

add_task(async function test_SystemSchemeRefreshesActiveSpace() {
  await gZenWorkspaces.promiseInitialized;
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.window.scheme", 2],
      ["zen.theme.use-system-colors", true],
      ["ui.systemUsesDarkTheme", 0],
    ],
  });
  const picker = gZenThemePicker;
  const space = gZenWorkspaces.getActiveWorkspace();
  const originalTheme = space.theme;
  const other = await gZenWorkspaces.createAndSaveWorkspace(
    "Space being edited",
    undefined,
    true
  );
  const otherTheme = other.theme;
  const theme = gradientTheme("complementary", 40);
  const systemDark = matchMedia("(-moz-system-dark-theme)");
  const changeSystemScheme = async dark => {
    const changed = BrowserTestUtils.waitForEvent(systemDark, "change");
    Services.prefs.setIntPref("ui.systemUsesDarkTheme", Number(dark));
    await changed;
  };
  const background = () =>
    picker.browserBackgroundElement.style.getPropertyValue(
      "--zen-main-browser-background"
    );
  const toolbarScheme = () =>
    document.documentElement.style.getPropertyValue("--toolbar-color-scheme");

  try {
    await TestUtils.waitForCondition(() => !systemDark.matches);
    space.theme = theme;
    picker.onWorkspaceChange(space);
    const lightBackground = background();
    Assert.equal(toolbarScheme(), "light", "The Space starts in light mode");

    await changeSystemScheme(true);
    Assert.equal(toolbarScheme(), "dark", "The toolbar switches to dark mode");
    Assert.notEqual(
      background(),
      lightBackground,
      "The background is repainted"
    );
    Assert.equal(space.theme, theme, "The stored theme is not rewritten");

    const openPopup = PanelMultiView.openPopup;
    PanelMultiView.openPopup = () => {};
    try {
      picker.openThemePickerForWorkspace(other, null);
    } finally {
      PanelMultiView.openPopup = openPopup;
    }

    await changeSystemScheme(false);
    Assert.equal(toolbarScheme(), "light", "The toolbar returns to light mode");
    Assert.equal(background(), lightBackground, "The light background returns");
    Assert.equal(space.theme, theme, "The stored theme is still the same");
    Assert.equal(other.theme, otherTheme, "The edited theme is not rewritten");
    Assert.equal(
      picker.editingWorkspaceId,
      other.uuid,
      "The picker keeps editing the other Space"
    );
  } finally {
    if (picker.editingWorkspaceId === other.uuid) {
      picker.handlePanelClose();
    }
    space.theme = originalTheme;
    await SpecialPowers.popPrefEnv();
    picker.onWorkspaceChange(space);
    await gZenWorkspaces.removeWorkspace(other.uuid);
  }
});
