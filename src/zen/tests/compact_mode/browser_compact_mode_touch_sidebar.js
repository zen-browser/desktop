/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const TOUCH_TEST_PAGE = `https://example.com/document-builder.sjs?html=${encodeURIComponent(
  "<!doctype html><style>html,body{margin:0;height:100%}</style>"
)}`;

async function setCompactMode(enabled) {
  if (gZenCompactModeManager.preference == enabled) {
    return;
  }
  const toggled = BrowserTestUtils.waitForEvent(
    window,
    "ZenCompactMode:Toggled"
  );
  gZenCompactModeManager.preference = enabled;
  await toggled;
}

function swipeChrome(target, fromX, toX, y = 100) {
  swipeChromeBetween(target, fromX, y, toX, y);
}

function swipeChromeVertical(target, fromY, toY, x = 100) {
  swipeChromeBetween(target, x, fromY, x, toY);
}

function swipeChromeBetween(target, fromX, fromY, toX, toY) {
  for (const [type, x, y] of [
    ["touchstart", fromX, fromY],
    ["touchmove", toX, toY],
    ["touchend", toX, toY],
  ]) {
    const touch = new Touch({
      identifier: 1,
      target,
      clientX: x,
      clientY: y,
    });
    const touches = type == "touchend" ? [] : [touch];
    target.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        touches,
        targetTouches: touches,
        changedTouches: [touch],
      })
    );
  }
}

function synthesizeTouchOnBrowser(browser, x, y, type) {
  return new Promise(resolve => {
    EventUtils.synthesizeTouch(
      browser,
      x,
      y,
      { type, asyncEnabled: true },
      window,
      resolve
    );
  });
}

async function swipeContentBetween(browser, fromX, fromY, toX, toY) {
  await synthesizeTouchOnBrowser(browser, fromX, fromY, "touchstart");
  await synthesizeTouchOnBrowser(browser, toX, toY, "touchmove");
  await synthesizeTouchOnBrowser(browser, toX, toY, "touchend");
}

async function waitForTouchToClear() {
  await TestUtils.waitForCondition(
    () => !gZenCompactModeManager._touchActive,
    "Touch activity clears before switching to the mouse"
  );
}

function isDraggable(element) {
  return !InspectorUtils.getMatchingCSSRules(element).some(rule =>
    /-moz-window-dragging\s*:\s*no-drag\b/.test(rule.cssText || "")
  );
}

async function runEdgeSwipeSuite(rightSide) {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["dom.w3c_touch_events.enabled", 1],
      ["zen.view.compact.hide-tabbar", true],
      ["zen.view.compact.hide-toolbar", false],
      ["zen.tabs.vertical.right-side", rightSide],
    ],
  });
  const manager = gZenCompactModeManager;
  const sidebar = manager.sidebar;
  try {
    await TestUtils.waitForCondition(
      () => manager.sidebarIsOnRight == rightSide,
      "Sidebar side preference updated"
    );
    await BrowserTestUtils.withNewTab(TOUCH_TEST_PAGE, async browser => {
      await setCompactMode(true);
      sidebar.removeAttribute("zen-user-show");
      sidebar.removeAttribute("zen-touch-show");
      sidebar.removeAttribute("zen-has-hover");

      const edgeX = rightSide ? window.innerWidth - 2 : 2;
      const inwardX = rightSide ? window.innerWidth - 40 : 40;

      manager.revealSidebarFromTouch(rightSide ? "left" : "right");
      ok(!sidebar.hasAttribute("zen-touch-show"), "Wrong edge is ignored");

      manager.toggleSidebar();
      ok(
        sidebar.hasAttribute("zen-user-show") &&
          !sidebar.hasAttribute("zen-touch-show"),
        "Shortcut toggle uses the separate user-show attribute"
      );
      ok(
        isDraggable(sidebar),
        "Sidebar opened by the shortcut can still drag the window"
      );
      manager.toggleSidebar();
      ok(!sidebar.hasAttribute("zen-user-show"), "Shortcut toggle hides it");
      ok(!isDraggable(sidebar), "Hidden sidebar keeps its no-drag rule");

      swipeChrome(sidebar, edgeX, inwardX);
      ok(
        sidebar.hasAttribute("zen-touch-show") &&
          !sidebar.hasAttribute("zen-user-show"),
        "Swiping inward from the chrome edge reveals the sidebar for touch"
      );
      ok(
        !isDraggable(sidebar),
        "Touch-revealed sidebar does not drag the window"
      );

      sidebar.setAttribute("zen-has-hover", "true");
      swipeChrome(sidebar, inwardX, edgeX);
      ok(
        !sidebar.hasAttribute("zen-touch-show") &&
          !sidebar.hasAttribute("zen-has-hover"),
        "Swiping outward on the sidebar hides it and clears hover state"
      );

      swipeChrome(sidebar, 100, 140);
      ok(!sidebar.hasAttribute("zen-touch-show"), "Non-edge swipe is ignored");

      const width = await SpecialPowers.spawn(
        browser,
        [],
        () => content.innerWidth
      );
      const contentEdgeX = rightSide ? width - 50 : 50;
      const contentInwardX = rightSide ? width - 100 : 100;
      const contentOutsideX = rightSide ? width - 300 : 300;

      await swipeContentBetween(
        browser,
        contentOutsideX,
        100,
        contentOutsideX + (rightSide ? 60 : -60),
        100
      );
      ok(
        !sidebar.hasAttribute("zen-touch-show"),
        "Horizontal swipes away from the content edge do not reveal the sidebar"
      );

      sidebar.setAttribute("zen-has-hover", "true");
      await SpecialPowers.spawn(browser, [], () => {
        content.__touchMoveDefaultPrevented = null;
        content.addEventListener(
          "touchmove",
          event => {
            content.__touchMoveDefaultPrevented = event.defaultPrevented;
          },
          { capture: true, once: true }
        );
      });
      await swipeContentBetween(
        browser,
        contentEdgeX,
        100,
        contentInwardX,
        100
      );
      const contentTouchPrevented = await SpecialPowers.spawn(
        browser,
        [],
        () => content.__touchMoveDefaultPrevented
      );
      is(contentTouchPrevented, false, "Content touch events are not canceled");
      ok(
        sidebar.hasAttribute("zen-touch-show") &&
          !sidebar.hasAttribute("zen-user-show"),
        "Swiping inward from the content edge reveals the sidebar for touch"
      );
      ok(
        !sidebar.hasAttribute("zen-has-hover"),
        "Revealing from content clears touch-generated hover state"
      );

      const widthWithSidebar = await SpecialPowers.spawn(
        browser,
        [],
        () => content.innerWidth
      );
      const midX = widthWithSidebar / 2;
      const hideFromX = rightSide ? midX - 100 : midX + 100;
      const hideToX = rightSide ? midX + 100 : midX - 100;
      await swipeContentBetween(browser, hideFromX, 100, hideToX, 100);
      await TestUtils.waitForCondition(
        () => !sidebar.hasAttribute("zen-touch-show"),
        "Swiping outward from the page hides the sidebar"
      );
      ok(
        !sidebar.hasAttribute("zen-user-show"),
        "Touch gestures do not set the shortcut user-show attribute"
      );
    });
  } finally {
    await setCompactMode(false);
    sidebar.removeAttribute("zen-user-show");
    sidebar.removeAttribute("zen-touch-show");
    sidebar.removeAttribute("zen-has-hover");
    await SpecialPowers.popPrefEnv();
  }
}

add_task(async function test_touch_sidebar_left() {
  await runEdgeSwipeSuite(false);
});

add_task(async function test_touch_sidebar_right() {
  await runEdgeSwipeSuite(true);
});

add_task(async function test_touch_toolbar() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["dom.w3c_touch_events.enabled", 1],
      ["zen.view.compact.hide-tabbar", true],
      ["zen.view.compact.hide-toolbar", true],
      ["zen.view.use-single-toolbar", false],
      ["zen.tabs.vertical.right-side", false],
    ],
  });
  const manager = gZenCompactModeManager;
  const toolbar = manager.toolbar;
  try {
    await BrowserTestUtils.withNewTab(TOUCH_TEST_PAGE, async browser => {
      await setCompactMode(true);
      toolbar.removeAttribute("zen-user-show");
      toolbar.removeAttribute("zen-touch-show");
      toolbar.removeAttribute("zen-has-hover");

      manager.revealToolbarFromTouch();
      ok(
        toolbar.hasAttribute("zen-touch-show") &&
          !toolbar.hasAttribute("zen-user-show") &&
          toolbar.hasAttribute("zen-has-hover"),
        "Revealing the toolbar from touch uses the touch-only attribute"
      );

      swipeChromeVertical(gBrowser.selectedBrowser, 40, 2, 200);
      ok(
        !toolbar.hasAttribute("zen-touch-show") &&
          !toolbar.hasAttribute("zen-has-hover"),
        "Touching outside the revealed toolbar hides it"
      );

      swipeChromeVertical(toolbar, 2, 40, 200);
      ok(
        toolbar.hasAttribute("zen-touch-show") &&
          toolbar.hasAttribute("zen-has-hover") &&
          !toolbar.hasAttribute("zen-user-show"),
        "Swiping down from the top edge reveals the toolbar for touch"
      );

      manager._setElementExpandAttribute(toolbar, false);
      ok(
        toolbar.hasAttribute("zen-touch-show"),
        "Touch-revealed toolbar stays open when hover state is cleared"
      );

      swipeChromeVertical(toolbar, 40, 2, 200);
      ok(
        toolbar.hasAttribute("zen-touch-show"),
        "Swiping on the revealed toolbar does not hide it"
      );

      swipeChromeVertical(gBrowser.selectedBrowser, 40, 2, 200);
      ok(
        !toolbar.hasAttribute("zen-touch-show") &&
          !toolbar.hasAttribute("zen-has-hover"),
        "Touching outside the revealed toolbar hides it"
      );

      swipeChromeVertical(toolbar, 200, 260, 200);
      ok(
        !toolbar.hasAttribute("zen-touch-show"),
        "Swipe down away from the top edge is ignored"
      );

      await swipeContentBetween(browser, 100, 10, 100, 50);
      ok(
        toolbar.hasAttribute("zen-touch-show") &&
          !toolbar.hasAttribute("zen-user-show"),
        "Swiping down from the content top edge reveals the toolbar for touch"
      );

      await waitForTouchToClear();
      const browserRect = browser.getBoundingClientRect();
      EventUtils.synthesizeMouseAtPoint(
        browserRect.left + 100,
        browserRect.top + 50,
        { type: "mousemove" },
        window
      );
      ok(
        toolbar.hasAttribute("zen-touch-show"),
        "Synthetic mouse moves at the last touch point do not close the top bar"
      );

      EventUtils.synthesizeMouseAtCenter(browser, { type: "mousemove" });
      ok(
        !toolbar.hasAttribute("zen-touch-show") &&
          !toolbar.hasAttribute("zen-has-hover"),
        "Moving the mouse over content closes a touch-revealed top bar"
      );

      swipeChromeVertical(toolbar, 2, 40, 200);
      await waitForTouchToClear();
      EventUtils.synthesizeMouseAtCenter(toolbar, { type: "mousemove" });
      ok(
        !toolbar.hasAttribute("zen-touch-show") &&
          toolbar.hasAttribute("zen-has-hover"),
        "Moving the mouse onto the top bar switches it to normal hover state"
      );
    });
  } finally {
    await setCompactMode(false);
    toolbar.removeAttribute("zen-user-show");
    toolbar.removeAttribute("zen-touch-show");
    toolbar.removeAttribute("zen-has-hover");
    await SpecialPowers.popPrefEnv();
  }
});
