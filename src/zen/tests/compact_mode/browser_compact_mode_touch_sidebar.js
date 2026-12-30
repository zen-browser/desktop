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
      sidebar.removeAttribute("zen-has-hover");

      const edgeX = rightSide ? window.innerWidth - 2 : 2;
      const inwardX = rightSide ? window.innerWidth - 40 : 40;
      const side = rightSide ? "right" : "left";

      manager.revealSidebarFromTouch(rightSide ? "left" : "right");
      ok(!sidebar.hasAttribute("zen-user-show"), "Wrong edge is ignored");

      manager.revealSidebarFromTouch(side, browser, 200);
      ok(
        !sidebar.hasAttribute("zen-user-show"),
        "Inset content edge outside window edge is ignored"
      );

      swipeChrome(sidebar, edgeX, inwardX);
      ok(
        sidebar.hasAttribute("zen-user-show"),
        "Swiping inward from the chrome edge reveals the sidebar"
      );

      sidebar.setAttribute("zen-has-hover", "true");
      swipeChrome(sidebar, inwardX, edgeX);
      ok(
        !sidebar.hasAttribute("zen-user-show") &&
          !sidebar.hasAttribute("zen-has-hover"),
        "Swiping outward on the sidebar hides it and clears hover state"
      );

      swipeChrome(sidebar, 100, 140);
      ok(!sidebar.hasAttribute("zen-user-show"), "Non-edge swipe is ignored");

      const width = await SpecialPowers.spawn(
        browser,
        [],
        () => content.innerWidth
      );
      const contentEdgeX = rightSide ? width - 50 : 50;
      const contentInwardX = rightSide ? width - 100 : 100;
      const contentOutsideX = rightSide ? width - 300 : 300;
      const contentOutwardX = rightSide ? width - 20 : 20;

      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentOutsideX,
        100,
        { type: "touchstart" },
        browser
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentOutsideX + (rightSide ? 60 : -60),
        100,
        { type: "touchmove" },
        browser
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentOutsideX + (rightSide ? 60 : -60),
        100,
        { type: "touchend" },
        browser
      );
      ok(
        !sidebar.hasAttribute("zen-user-show"),
        "Horizontal swipes away from the content edge do not reveal the sidebar"
      );

      sidebar.setAttribute("zen-has-hover", "true");
      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentEdgeX,
        100,
        { type: "touchstart" },
        browser
      );
      const prevented = await BrowserTestUtils.synthesizeTouch(
        "html",
        contentInwardX,
        100,
        { type: "touchmove" },
        browser
      );
      ok(!prevented, "Content touch events are not canceled");
      await TestUtils.waitForCondition(
        () => sidebar.hasAttribute("zen-user-show"),
        "Swiping inward from the content edge reveals the sidebar"
      );
      ok(
        !sidebar.hasAttribute("zen-has-hover"),
        "Revealing from content clears touch-generated hover state"
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentInwardX,
        100,
        { type: "touchend" },
        browser
      );

      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentOutsideX,
        100,
        { type: "touchstart" },
        browser
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentOutwardX,
        100,
        { type: "touchmove" },
        browser
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        contentOutwardX,
        100,
        { type: "touchend" },
        browser
      );
      await TestUtils.waitForCondition(
        () => !sidebar.hasAttribute("zen-user-show"),
        "Swiping outward from the page hides the sidebar"
      );
    });
  } finally {
    await setCompactMode(false);
    sidebar.removeAttribute("zen-user-show");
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
      toolbar.removeAttribute("zen-has-hover");

      manager.revealToolbarFromTouch(browser, 200);
      ok(
        !toolbar.hasAttribute("zen-user-show"),
        "Inset top edge outside window edge is ignored"
      );

      swipeChromeVertical(toolbar, 2, 40, 200);
      ok(
        toolbar.hasAttribute("zen-user-show") &&
          toolbar.hasAttribute("zen-has-hover"),
        "Swiping down from the top edge reveals the toolbar"
      );

      manager._setElementExpandAttribute(toolbar, false);
      ok(
        toolbar.hasAttribute("zen-user-show"),
        "Touch-revealed toolbar stays open when hover state is cleared"
      );

      swipeChromeVertical(toolbar, 40, 2, 200);
      ok(
        toolbar.hasAttribute("zen-user-show"),
        "Swiping on the revealed toolbar does not hide it"
      );

      swipeChromeVertical(gBrowser.selectedBrowser, 40, 2, 200);
      ok(
        !toolbar.hasAttribute("zen-user-show") &&
          !toolbar.hasAttribute("zen-has-hover"),
        "Touching outside the revealed toolbar hides it"
      );

      swipeChromeVertical(toolbar, 200, 260, 200);
      ok(
        !toolbar.hasAttribute("zen-user-show"),
        "Swipe down away from the top edge is ignored"
      );

      await BrowserTestUtils.synthesizeTouch(
        "html",
        100,
        10,
        { type: "touchstart" },
        browser
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        100,
        50,
        { type: "touchmove" },
        browser
      );
      await TestUtils.waitForCondition(
        () => toolbar.hasAttribute("zen-user-show"),
        "Swiping down from the content top edge reveals the toolbar"
      );
      await BrowserTestUtils.synthesizeTouch(
        "html",
        100,
        50,
        { type: "touchend" },
        browser
      );
    });
  } finally {
    await setCompactMode(false);
    toolbar.removeAttribute("zen-user-show");
    toolbar.removeAttribute("zen-has-hover");
    await SpecialPowers.popPrefEnv();
  }
});
