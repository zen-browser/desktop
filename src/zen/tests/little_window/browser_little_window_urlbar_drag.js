/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { UrlbarTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/UrlbarTestUtils.sys.mjs"
);

function addressArea(win) {
  return win.gURLBar.inputField.parentElement.parentElement;
}

async function moveWindowBy(win, dx, dy) {
  const x = win.screenX + dx;
  const y = win.screenY + dy;
  win.moveTo(x, y);
  await TestUtils.waitForCondition(
    () => win.screenX == x && win.screenY == y,
    "Waiting for the window to move"
  );
}

add_task(async function test_dragging_address_does_not_open_editing() {
  const win = await openLittleWindowWithPage();
  const area = addressArea(win);

  EventUtils.synthesizeMouseAtCenter(area, { type: "mousedown" }, win);
  await moveWindowBy(win, 40, 40);
  EventUtils.synthesizeMouseAtCenter(area, { type: "mouseup" }, win);
  ok(
    !win.gURLBar.focused,
    "Dragging the window does not open the URL bar for editing"
  );

  EventUtils.synthesizeMouseAtCenter(area, {}, win);
  await TestUtils.waitForCondition(
    () => win.gURLBar.focused,
    "A click without dragging still opens the URL bar for editing"
  );
  await UrlbarTestUtils.promiseSearchComplete(win);

  await BrowserTestUtils.closeWindow(win);
});
