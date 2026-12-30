/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { BrowserWindowTracker } = ChromeUtils.importESModule(
  "resource:///modules/BrowserWindowTracker.sys.mjs"
);
const { sinon } = ChromeUtils.importESModule(
  "resource://testing-common/Sinon.sys.mjs"
);
const REUSE_PREF = "zen.window-reuse-on-launch";
const browserHandler = Cc["@mozilla.org/browser/clh;1"].getService(
  Ci.nsICommandLineHandler
);

function relaunch(args = [], state = Ci.nsICommandLine.STATE_REMOTE_AUTO) {
  const command = Cu.createCommandLine(args, null, state);
  browserHandler.handle(command);
  return command;
}

add_task(async function test_relaunch_waits_for_a_pending_window() {
  await SpecialPowers.pushPrefEnv({ set: [[REUSE_PREF, true]] });
  const options = { private: false, allowFromInactiveWorkspace: true };
  let opening;
  let pending;
  BrowserWindowTracker.untrackForTestsOnly(window);
  try {
    opening = BrowserWindowTracker.openWindow();
    pending = BrowserWindowTracker.getPendingWindow(options);
    ok(pending, "The first window is still opening");
    is(
      BrowserWindowTracker.getTopWindow(options),
      null,
      "The opening window is not tracked yet"
    );
    const command = relaunch();
    ok(command.preventDefault, "The relaunch reuses the opening window");
    if (!command.preventDefault) {
      return;
    }
    ok(
      BrowserWindowTracker.pendingWindows.has(opening),
      "The launch handler returns before startup finishes"
    );
    Cc["@mozilla.org/browser/final-clh;1"]
      .getService(Ci.nsICommandLineHandler)
      .handle(command);
    await pending;
    await opening.gZenStartup.promiseInitialized;
    ok(command.preventDefault, "The completed relaunch remains handled");
    await TestUtils.waitForCondition(
      () => Services.focus.activeWindow === opening,
      "The opening window is focused after startup"
    );
    is(
      [...Services.wm.getEnumerator("navigator:browser")].length,
      2,
      "Only the test window and the opening window exist"
    );
  } finally {
    BrowserWindowTracker.track(window);
    if (opening && !opening.closed) {
      await pending;
      await BrowserTestUtils.closeWindow(opening);
    }
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_relaunch_focuses_a_regular_window() {
  await SpecialPowers.pushPrefEnv({ set: [[REUSE_PREF, true]] });
  let little;
  let privateWindow;
  try {
    await gZenStartup.promiseInitialized;
    await SimpleTest.promiseFocus(window);
    little = await openLittleWindowWithPage();
    privateWindow = await BrowserTestUtils.openNewBrowserWindow({
      private: true,
    });
    await privateWindow.gZenStartup.promiseInitialized;
    await SimpleTest.promiseFocus(privateWindow);
    const existing = new Set(Services.wm.getEnumerator("navigator:browser"));
    const space = gZenWorkspaces.activeWorkspace;
    const selected = gBrowser.selectedTab;
    const command = relaunch();
    ok(command.preventDefault, "The relaunch is handled without a new window");
    if (!command.preventDefault) {
      return;
    }
    Cc["@mozilla.org/browser/final-clh;1"]
      .getService(Ci.nsICommandLineHandler)
      .handle(command);
    await TestUtils.waitForCondition(
      () => Services.focus.activeWindow === window,
      "The regular window is focused instead of Little Zen or a private window"
    );
    ok(
      [...Services.wm.getEnumerator("navigator:browser")].every(win =>
        existing.has(win)
      ),
      "No new browser window was opened"
    );
    ok(!privateWindow.closed, "The existing private window remains open");
    is(gZenWorkspaces.activeWorkspace, space, "The active space is unchanged");
    is(gBrowser.selectedTab, selected, "The selected tab is unchanged");
  } finally {
    await SpecialPowers.popPrefEnv();
    if (privateWindow && !privateWindow.closed) {
      await BrowserTestUtils.closeWindow(privateWindow);
    }
    if (little && !little.closed) {
      await BrowserTestUtils.closeWindow(little);
    }
  }
});

add_task(async function test_relaunch_restores_a_minimized_window() {
  await SpecialPowers.pushPrefEnv({ set: [[REUSE_PREF, true]] });
  try {
    const minimized = BrowserTestUtils.waitForEvent(window, "sizemodechange");
    window.minimize();
    await minimized;
    is(window.windowState, window.STATE_MINIMIZED, "The window is minimized");
    const restored = BrowserTestUtils.waitForEvent(window, "sizemodechange");
    const command = relaunch();
    ok(command.preventDefault, "The minimized window handles the relaunch");
    if (!command.preventDefault) {
      return;
    }
    await restored;
    isnot(window.windowState, window.STATE_MINIMIZED, "The window is restored");
    await TestUtils.waitForCondition(
      () => Services.focus.activeWindow === window,
      "The restored window is focused"
    );
  } finally {
    if (window.windowState === window.STATE_MINIMIZED) {
      window.restore();
    }
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_reuse_only_handles_enabled_bare_relaunches() {
  const lookup = sinon.spy(BrowserWindowTracker, "getTopWindow");
  const sizeMode = Services.xulStore.getValue(
    AppConstants.BROWSER_CHROME_URL,
    "main-window",
    "sizemode"
  );
  try {
    for (const [enabled, args, initial, prevented] of [
      [false, [], false, false],
      [true, [], true, false],
      [true, [], false, true],
      [true, ["--start-maximized"], false, false],
    ]) {
      await SpecialPowers.pushPrefEnv({ set: [[REUSE_PREF, enabled]] });
      try {
        const command = Cu.createCommandLine(
          args,
          null,
          initial
            ? Ci.nsICommandLine.STATE_INITIAL_LAUNCH
            : Ci.nsICommandLine.STATE_REMOTE_AUTO
        );
        command.preventDefault = prevented;
        browserHandler.handle(command);
        sinon.assert.notCalled(lookup);
        is(
          command.preventDefault,
          prevented,
          "Existing launch handling is kept"
        );
      } finally {
        await SpecialPowers.popPrefEnv();
      }
    }
  } finally {
    lookup.restore();
    if (sizeMode) {
      Services.xulStore.setValue(
        AppConstants.BROWSER_CHROME_URL,
        "main-window",
        "sizemode",
        sizeMode
      );
    } else {
      Services.xulStore.removeValue(
        AppConstants.BROWSER_CHROME_URL,
        "main-window",
        "sizemode"
      );
    }
  }
});

add_task(async function test_explicit_blank_window_is_not_reused() {
  await SpecialPowers.pushPrefEnv({ set: [[REUSE_PREF, true]] });
  let blank;
  try {
    const opened = BrowserTestUtils.domWindowOpenedAndLoaded();
    relaunch(["--blank-window"]);
    blank = await opened;
    await blank.gZenStartup.promiseInitialized;
    ok(
      blank.document.documentElement.hasAttribute("zen-unsynced-window"),
      "An explicit blank window retains its unsynced-window behavior"
    );
  } finally {
    await SpecialPowers.popPrefEnv();
    if (blank && !blank.closed) {
      await BrowserTestUtils.closeWindow(blank);
    }
  }
});

add_task(async function test_explicit_space_request_is_not_reused() {
  await gZenStartup.promiseInitialized;
  await SimpleTest.promiseFocus(window);
  const originalSpace = gZenWorkspaces.activeWorkspace;
  await SpecialPowers.pushPrefEnv({ set: [[REUSE_PREF, true]] });
  let target;
  let change;
  try {
    target = await gZenWorkspaces.createAndSaveWorkspace(
      "Relaunch target",
      undefined,
      true
    );
    change = sinon.spy(gZenWorkspaces, "changeWorkspaceFromCommandLine");
    const count = [...Services.wm.getEnumerator("navigator:browser")].length;
    const command = relaunch(["--space", target.uuid]);
    is(change.callCount, 1, "The Space command is dispatched once");
    Assert.deepEqual(
      change.firstCall.args,
      [target.uuid],
      "The target Space is passed without extra arguments"
    );
    await change.firstCall.returnValue;
    is(command.length, 0, "The explicit Space arguments were consumed");
    ok(command.preventDefault, "The existing Space command handled the launch");
    is(
      gZenWorkspaces.activeWorkspace,
      target.uuid,
      "The target Space is active"
    );
    is(
      [...Services.wm.getEnumerator("navigator:browser")].length,
      count,
      "A Space command did not create another browser window"
    );
  } finally {
    await SpecialPowers.popPrefEnv();
    change?.restore();
    await gZenWorkspaces.changeWorkspaceWithID(originalSpace);
    if (target) {
      await gZenWorkspaces.removeWorkspace(target.uuid);
    }
  }
});
