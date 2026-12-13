/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { Color } = ChromeUtils.importESModule(
  "resource://gre/modules/Color.sys.mjs"
);

function checkIconContrast(button, colorScheme, state) {
  const name = `${button.getAttribute("command")} (${colorScheme}, ${state})`;
  const background = getComputedStyle(button).backgroundColor;
  const icon = getComputedStyle(button.querySelector("image"));
  const bg = InspectorUtils.colorToRGBA(background);
  const fill = InspectorUtils.colorToRGBA(icon.fill);
  if (!bg || !fill) {
    ok(false, `Cannot parse ${name} colors ${icon.fill} on ${background}`);
    return;
  }

  // Toolbar icons use a translucent fill. Compare the painted color to the button.
  const alpha = fill.a * icon.fillOpacity * icon.opacity;
  const painted = new Color(
    fill.r * alpha + bg.r * (1 - alpha),
    fill.g * alpha + bg.g * (1 - alpha),
    fill.b * alpha + bg.b * (1 - alpha)
  );
  const ratio = painted.contrastRatio(new Color(bg.r, bg.g, bg.b));
  Assert.greaterOrEqual(ratio, 3, `${name} should have at least 3:1 contrast`);
}

add_task(async function test_Glance_Control_Icon_Contrast() {
  await openGlanceOnTab(() => {
    const container = gZenGlanceManager.browserWrapper.querySelector(
      ".zen-glance-sidebar-container"
    );
    const buttons = container.querySelectorAll("toolbarbutton");
    is(buttons.length, 3, "All three Glance controls are present");

    // Pick accents close to the controls' backgrounds to reproduce gh-13592.
    for (const [colorScheme, accentColor] of [
      ["light", "rgb(0, 40, 120)"],
      ["dark", "rgb(240, 215, 0)"],
    ]) {
      container.style.colorScheme = colorScheme;
      container.style.setProperty("--zen-primary-color", accentColor);

      for (const button of buttons) {
        button.style.transition = "none";
        try {
          for (const hovered of [false, true]) {
            InspectorUtils.addPseudoClassLock(button, ":hover", hovered);
            checkIconContrast(
              button,
              colorScheme,
              hovered ? "hovered" : "resting"
            );
          }
        } finally {
          InspectorUtils.removePseudoClassLock(button, ":hover");
        }
      }
    }
  });
});
