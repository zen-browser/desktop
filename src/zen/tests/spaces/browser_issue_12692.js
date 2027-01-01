/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { sinon } = ChromeUtils.importESModule(
  "resource://testing-common/Sinon.sys.mjs"
);

add_task(async function test_sidebar_wheel_with_sideways_drift() {
  await gZenWorkspaces.promiseInitialized;
  await SpecialPowers.pushPrefEnv({
    set: [["zen.workspaces.scroll-modifier-key", "ctrl"]],
  });
  const change = sinon.stub(gZenWorkspaces, "changeWorkspaceShortcut");
  function scroll(deltaX, deltaY) {
    gZenWorkspaces.activeScrollbox.dispatchEvent(
      new WheelEvent("wheel", {
        bubbles: true,
        deltaMode: WheelEvent.DOM_DELTA_LINE,
        deltaX,
        deltaY,
      })
    );
  }

  try {
    scroll(1, 7);
    scroll(-1, -7);
    scroll(1, -1);
    ok(!change.called, "Vertical scrolling stays in the current Space");

    scroll(-7, 1);
    ok(change.calledOnce, "Horizontal scrolling still switches Spaces");
  } finally {
    change.restore();
    await SpecialPowers.popPrefEnv();
  }
});
