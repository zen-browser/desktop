/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const BEFOREUNLOAD_URL =
  "https://example.com/document-builder.sjs?html=" +
  encodeURI("<script>onbeforeunload = () => true;</script>");

add_task(async function test_close_tooltip_does_not_hold_sidebar_open() {
  await SpecialPowers.pushPrefEnv({
    set: [["dom.require_user_interaction_for_beforeunload", false]],
  });
  const sidebar = gZenCompactModeManager.sidebar;
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    BEFOREUNLOAD_URL
  );
  const closeButton = tab.querySelector(".tab-close-button");
  EventUtils.synthesizeMouseAtCenter(tab, { type: "mousemove" });
  await new Promise(resolve => requestAnimationFrame(resolve));

  const dialogPromise = BrowserTestUtils.promiseAlertDialogOpen();
  const closed = BrowserTestUtils.waitForTabClosing(tab);
  executeSoon(() => EventUtils.synthesizeMouseAtCenter(closeButton, {}));
  const dialogWin = await dialogPromise;

  const tooltipShown = BrowserTestUtils.waitForEvent(
    document,
    "popupshown",
    true,
    event => event.originalTarget.localName == "tooltip"
  );
  EventUtils.synthesizeMouse(closeButton, 3, 3, { type: "mousemove" });
  EventUtils.synthesizeMouse(closeButton, 5, 5, { type: "mousemove" });
  await tooltipShown;
  ok(
    !sidebar.hasAttribute("has-popup-menu"),
    "The close button tooltip doesn't hold the sidebar open"
  );

  dialogWin.document.querySelector("dialog").acceptDialog();
  await closed;
  await SpecialPowers.popPrefEnv();
});
