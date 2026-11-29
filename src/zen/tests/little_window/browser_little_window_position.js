/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// In CSS pixels, like the rest of the test.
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
  const { availLeft, availTop, availWidth, availHeight } = window.screen;
  return {
    x: Math.round(availLeft + width / 2 + (availWidth - width) / 4),
    y: Math.round(availTop + height / 2 + (availHeight - height) / 4),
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
  const scale = window.devicePixelRatio / window.desktopToDeviceScale;
  registerCleanupFunction(() =>
    movePointerTo(x.value / scale, y.value / scale)
  );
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
  const { availLeft, availTop, availWidth, availHeight } = window.screen;
  await movePointerTo(availLeft + availWidth - 1, availTop + availHeight - 1);
  const win = await openLittleWindowWithPage();
  ok(
    win.screenX >= availLeft &&
      win.screenY >= availTop &&
      win.screenX + win.outerWidth <= availLeft + availWidth &&
      win.screenY + win.outerHeight <= availTop + availHeight,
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
