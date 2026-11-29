/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function displayAt(x, y) {
  const left = {};
  const top = {};
  const width = {};
  const height = {};
  Cc["@mozilla.org/gfx/screenmanager;1"]
    .getService(Ci.nsIScreenManager)
    .screenForRect(x, y, 1, 1)
    .GetAvailRectDisplayPix(left, top, width, height);
  return {
    left: left.value,
    top: top.value,
    width: width.value,
    height: height.value,
  };
}

function movePointerTo(x, y) {
  return EventUtils.promiseNativeMouseEvent({
    type: "mousemove",
    target: document.documentElement,
    screenX: x,
    screenY: y,
  });
}

// A point away from the middle of this window's display, where a window of
// the given size still fits around it.
function offCenterPoint(width, height) {
  const display = displayAt(window.screenX, window.screenY);
  return {
    x: Math.round(display.left + width / 2 + (display.width - width) / 4),
    y: Math.round(display.top + height / 2 + (display.height - height) / 4),
  };
}

function isCenteredOn(win, { x, y }, message) {
  Assert.lessOrEqual(
    Math.abs(win.screenX + win.outerWidth / 2 - x),
    1,
    `${message}, horizontally`
  );
  Assert.lessOrEqual(
    Math.abs(win.screenY + win.outerHeight / 2 - y),
    1,
    `${message}, vertically`
  );
}

add_setup(async function () {
  const x = {};
  const y = {};
  // eslint-disable-next-line mozilla/valid-services
  Services.zen.getPointerPosition(x, y);
  registerCleanupFunction(() => movePointerTo(x.value, y.value));
});

add_task(async function test_little_window_opens_centered_on_pointer() {
  const { width, height } = ZenLittleWindow.windowSize;
  const pointer = offCenterPoint(width, height);
  await movePointerTo(pointer.x, pointer.y);
  const win = await openLittleWindowWithPage();
  isCenteredOn(win, pointer, "The little window is centered on the pointer");
  await BrowserTestUtils.closeWindow(win);
});

add_task(async function test_little_window_stays_on_display_of_pointer() {
  const display = displayAt(window.screenX, window.screenY);
  await movePointerTo(
    display.left + display.width - 1,
    display.top + display.height - 1
  );
  const win = await openLittleWindowWithPage();
  ok(
    win.screenX >= display.left &&
      win.screenY >= display.top &&
      win.screenX + win.outerWidth <= display.left + display.width &&
      win.screenY + win.outerHeight <= display.top + display.height,
    "A little window opened from a corner stays on the display"
  );
  await BrowserTestUtils.closeWindow(win);
});

add_task(async function test_urlbar_only_little_window_centered_on_pointer() {
  const { width, height } = ZenLittleWindow.windowSize;
  const pointer = offCenterPoint(width, height);
  await movePointerTo(pointer.x, pointer.y);
  const win = await openLittleWindow();
  await TestUtils.waitForCondition(
    () => win.docShell.treeOwner.QueryInterface(Ci.nsIBaseWindow).visibility,
    "The URL bar window is shown"
  );
  // Its height follows its suggestions, so only check that it opened around
  // the pointer.
  Assert.lessOrEqual(
    Math.abs(win.screenX + win.outerWidth / 2 - pointer.x),
    1,
    "The URL bar window is centered on the pointer, horizontally"
  );
  ok(
    win.screenY <= pointer.y && pointer.y <= win.screenY + win.outerHeight,
    "And the pointer is on it, vertically"
  );
  await BrowserTestUtils.closeWindow(win);
});
