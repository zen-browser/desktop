/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function sendSwipe(type, direction, win, delta = 0) {
  const event = win.document.createEvent("SimpleGestureEvent");
  event.initSimpleGestureEvent(
    type,
    true,
    true,
    win,
    0,
    0,
    0,
    0,
    0,
    false,
    false,
    false,
    false,
    0,
    null,
    0,
    direction,
    delta
  );
  win.gNavToolbox.dispatchEvent(event);
  return event;
}

function swipe(direction, win = window, delta = 0) {
  const mayStart = sendSwipe("MozSwipeGestureMayStart", direction, win);
  if (!mayStart.defaultPrevented) {
    return false;
  }
  sendSwipe("MozSwipeGestureStart", direction, win);
  if (delta) {
    sendSwipe("MozSwipeGestureUpdate", direction, win, delta);
  }
  sendSwipe("MozSwipeGesture", direction, win);
  sendSwipe("MozSwipeGestureEnd", direction, win);
  return true;
}

add_task(async function test_library_loads_only_on_an_edge_swipe() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.workspaces.swipe-actions.edge-actions", true],
      ["zen.tabs.vertical.right-side", false],
      ["zen.window-sync.enabled", false],
    ],
  });
  // A fresh window has its own custom element registry.
  const win = await BrowserTestUtils.openNewBrowserWindow();
  const ws = win.gZenWorkspaces;
  let added;
  try {
    await ws.promiseInitialized;
    if (ws.getWorkspaces().length < 2) {
      added = await ws.createAndSaveWorkspace("Swipe test");
    }
    const [first, second] = ws.getWorkspaces();
    await ws.changeWorkspace(second);
    const library = () => win.customElements.get("zen-library");
    Assert.ok(!library(), "The Library starts unloaded");

    const { DIRECTION_LEFT, DIRECTION_RIGHT } = win.SimpleGestureEvent;
    const rtl = win.document.documentElement.matches(":-moz-locale-dir(rtl)");
    const direction =
      ws.naturalScroll !== rtl ? DIRECTION_RIGHT : DIRECTION_LEFT;
    Assert.ok(swipe(direction, win, 0.25), "Swipe to the first space");
    await TestUtils.waitForCondition(
      () => ws.activeWorkspace === first.uuid && !ws.isChangingWorkspace,
      "The space switch finishes"
    );
    Assert.ok(!library(), "Switching spaces did not load the Library");

    Assert.ok(swipe(direction, win, 0.25), "Swipe past the first space");
    await TestUtils.waitForCondition(
      () => library()?.libraryProgress === 1,
      "The first outward swipe opens the Library"
    );
    Assert.equal(ws.activeWorkspace, first.uuid, "The space did not change");
  } finally {
    const Library = win.customElements.get("zen-library");
    if (Library?.isLibraryOpen) {
      Library.close();
      await TestUtils.waitForCondition(() => Library.libraryProgress === 0);
    }
    if (added) {
      await ws.removeWorkspace(added.uuid);
    }
    await BrowserTestUtils.closeWindow(win);
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_swipe_interrupts_space_switch() {
  await gZenWorkspaces.promiseInitialized;
  await SpecialPowers.pushPrefEnv({
    set: [
      // Long enough that the second swipe lands while the first still plays.
      ["zen.workspaces.switch-animation-duration", 2000],
      ["zen.workspaces.wrap-around-navigation", true],
    ],
  });
  const originalWorkspace = gZenWorkspaces.activeWorkspace;
  const addedSpaces = [];
  try {
    while (gZenWorkspaces.getWorkspaces().length < 3) {
      const space = await gZenWorkspaces.createAndSaveWorkspace("Swipe test");
      addedSpaces.push(space.uuid);
    }
    const spaces = gZenWorkspaces.getWorkspaces();
    await gZenWorkspaces.changeWorkspace(spaces[0]);

    const { DIRECTION_RIGHT } = SimpleGestureEvent;
    const step = gZenWorkspaces.naturalScroll ? -1 : 1;
    const expected = spaces.at((2 * step) % spaces.length).uuid;

    Assert.ok(swipe(DIRECTION_RIGHT), "The first swipe starts");
    await TestUtils.waitForCondition(
      () => gZenWorkspaces.isChangingWorkspace,
      "The first switch is playing"
    );
    Assert.ok(
      swipe(DIRECTION_RIGHT),
      "A swipe during the switch is not ignored"
    );
    await TestUtils.waitForCondition(
      () =>
        gZenWorkspaces.activeWorkspace === expected &&
        !gZenWorkspaces.isChangingWorkspace,
      "Two swipes in a row move two spaces"
    );
  } finally {
    await gZenWorkspaces.changeWorkspaceWithID(originalWorkspace);
    for (const uuid of addedSpaces) {
      await gZenWorkspaces.removeWorkspace(uuid);
    }
    await SpecialPowers.popPrefEnv();
  }
});
