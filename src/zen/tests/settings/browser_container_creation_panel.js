/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_container_creation_panel_anchor() {
  const { ContainerCreationPanel } = ChromeUtils.importESModule(
    "chrome://browser/content/usercontext/ContainerCreationPanel.mjs"
  );
  const panel = document.getElementById("containerCreation-panel");
  const shown = BrowserTestUtils.waitForEvent(panel, "popupshown");
  await ContainerCreationPanel.open(window);
  await shown;

  try {
    is(
      panel.anchorNode,
      document.getElementById("nav-bar"),
      "The panel anchors to the navigation bar, not the full-height toolbox"
    );
  } finally {
    const hidden = BrowserTestUtils.waitForEvent(panel, "popuphidden");
    panel.hidePopup();
    await hidden;
  }
});
