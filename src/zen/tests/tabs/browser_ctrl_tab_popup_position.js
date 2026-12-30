/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_ctrl_tab_popup_centers_in_browser_window() {
  await gZenWorkspaces.promiseInitialized;
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.ctrlTab.sortByRecentlyUsed", true],
      ["ui.popup.disable_autohide", true],
    ],
  });

  const panel = ctrlTab.panel;
  const tabs = [];
  try {
    for (let i = 0; i < 7; i++) {
      tabs.push(gBrowser.addTrustedTab(`data:text/plain,Preview ${i}`));
    }
    gBrowser.selectedTab = tabs.at(-1);

    const shown = BrowserTestUtils.waitForPopupEvent(panel, "shown");
    ctrlTab.open();
    await shown;

    const { x, width } = panel.getOuterScreenRect();
    const windowCenter = window.mozInnerScreenX + window.innerWidth / 2;
    Assert.ok(
      width > 0 && width <= window.innerWidth,
      "The popup fits inside the window"
    );
    Assert.ok(
      Math.abs(x + width / 2 - windowCenter) <= 2,
      "The popup is horizontally centered in the window"
    );
    Assert.equal(
      panel.anchorNode,
      document.documentElement,
      "The popup is anchored to the browser window"
    );
  } finally {
    if (panel.state === "open") {
      const hidden = BrowserTestUtils.waitForPopupEvent(panel, "hidden");
      ctrlTab.close();
      await hidden;
    }
    for (const tab of tabs) {
      BrowserTestUtils.removeTab(tab);
    }
    await SpecialPowers.popPrefEnv();
  }
});
