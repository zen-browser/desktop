/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { MockRegistrar } = ChromeUtils.importESModule(
  "resource://testing-common/MockRegistrar.sys.mjs"
);
const { ZenSpaceLock } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSpaceLock.sys.mjs"
);

const ReauthResult = Object.freeze({
  SUCCESS: "success",
  CANCELED: "canceled",
  ERROR: "error",
});
let gReauthResult = ReauthResult.CANCELED;
let gReauthCount = 0;

const mockReauthenticator = {
  QueryInterface: ChromeUtils.generateQI(["nsIOSReauthenticator"]),
  async asyncReauthenticateUser() {
    gReauthCount++;
    if (gReauthResult == ReauthResult.ERROR) {
      throw new Components.Exception(
        "Simulated OS reauthentication error",
        Cr.NS_ERROR_FAILURE
      );
    }
    return [gReauthResult == ReauthResult.SUCCESS ? 1 : 0, 0];
  },
};

function activeSpaceLocked() {
  const { activeWorkspace } = gZenWorkspaces;
  return gZenWorkspaces.workspaceElement(activeWorkspace).locked;
}

async function unlockWith(result) {
  gReauthResult = result;
  await ZenSpaceLock.unlock(window);
  await TestUtils.waitForTick();
}

async function openTabInActiveSpace() {
  return BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "data:text/html,<title>Secret</title>",
    true,
    { skipAnimation: true }
  );
}

async function createLockedSpace(name) {
  const space = await gZenWorkspaces.createAndSaveWorkspace(name);
  const tab = await openTabInActiveSpace();
  await gZenWorkspaces.toggleSpaceLock();
  await TestUtils.waitForCondition(
    () => gZenWorkspaces.getWorkspaceFromId(space.uuid).locked,
    "The space is marked as locked"
  );
  return { space, tab };
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.spaces.lock.enabled", true]],
  });
  ZenSpaceLock.init();
  const cid = MockRegistrar.register(
    "@mozilla.org/security/osreauthenticator;1",
    mockReauthenticator
  );
  registerCleanupFunction(() => {
    MockRegistrar.unregister(cid);
    ZenSpaceLock.lockAll();
  });
});

add_task(async function test_turning_lock_on_keeps_space_open() {
  const { space, tab } = await createLockedSpace("Locked On");
  ok(!gZenWorkspaces.isSpaceLocked(space.uuid), "Still open after opting in");
  ok(!activeSpaceLocked(), "Not locked right after turning the lock on");
  is(gBrowser.selectedTab, tab, "The tab stays selected");
  await gZenWorkspaces.removeWorkspace(space.uuid);
});

add_task(async function test_screen_lock_locks_and_unlocks() {
  const { space, tab } = await createLockedSpace("Locked");

  Services.obs.notifyObservers(null, "screen_lock_notification");

  ok(gZenWorkspaces.isSpaceLocked(space.uuid), "The space is locked");
  ok(activeSpaceLocked(), "The window shows the active space as locked");
  ok(
    gZenWorkspaces.workspaceElement(space.uuid).locked,
    "The space blurs its tabs"
  );
  is(
    gBrowser.selectedTab,
    gZenWorkspaces._emptyTab,
    "The locked tab is swapped for the empty tab"
  );

  gBrowser.selectedTab = tab;
  is(
    gBrowser.selectedTab,
    gZenWorkspaces._emptyTab,
    "Tabs of a locked space cannot be selected"
  );

  EventUtils.synthesizeMouseAtCenter(tab, {});
  is(
    gBrowser.selectedTab,
    gZenWorkspaces._emptyTab,
    "Clicking a tab of a locked space does not select it"
  );
  gBrowser.tabContainer._selectNewTab(tab);
  is(
    gBrowser.selectedTab,
    gZenWorkspaces._emptyTab,
    "Keyboard tab navigation does not select it either"
  );

  await unlockWith(ReauthResult.CANCELED);
  ok(gZenWorkspaces.isSpaceLocked(space.uuid), "Canceling keeps it locked");
  is(
    gBrowser.selectedTab,
    gZenWorkspaces._emptyTab,
    "The empty tab stays selected"
  );

  await unlockWith(ReauthResult.SUCCESS);
  ok(!gZenWorkspaces.isSpaceLocked(space.uuid), "The space is unlocked");
  ok(!activeSpaceLocked(), "The window no longer shows the space as locked");
  is(gBrowser.selectedTab, tab, "The tab selected before locking is back");

  await gZenWorkspaces.removeWorkspace(space.uuid);
});

add_task(async function test_auth_error_keeps_space_locked() {
  const { space } = await createLockedSpace("Error");
  Services.obs.notifyObservers(null, "sleep_notification");

  await unlockWith(ReauthResult.ERROR);
  ok(gZenWorkspaces.isSpaceLocked(space.uuid), "An error keeps it locked");
  ok(ZenSpaceLock.authError, "The error is remembered");

  await unlockWith(ReauthResult.SUCCESS);
  ok(!gZenWorkspaces.isSpaceLocked(space.uuid), "The space is unlocked");
  ok(!ZenSpaceLock.authError, "The error is cleared");
  await gZenWorkspaces.removeWorkspace(space.uuid);
});

add_task(async function test_switching_into_a_locked_space_asks() {
  const { space: locked, tab } = await createLockedSpace("Locked Away");
  const other = await gZenWorkspaces.createAndSaveWorkspace("Open");

  ZenSpaceLock.observe(null, "idle");
  ok(!activeSpaceLocked(), "Locking leaves the unlocked active space alone");

  gReauthResult = ReauthResult.CANCELED;
  let count = gReauthCount;
  await gZenWorkspaces.changeWorkspace(locked);
  await TestUtils.waitForCondition(
    () => gReauthCount === count + 1,
    "Switching to a locked space asks right away"
  );
  await TestUtils.waitForCondition(
    () => gZenWorkspaces.activeWorkspace === other.uuid,
    "Canceling goes back to the last unlocked space"
  );
  ok(!activeSpaceLocked(), "Not locked after going back");

  gReauthResult = ReauthResult.SUCCESS;
  count = gReauthCount;
  await gZenWorkspaces.changeWorkspace(locked);
  await TestUtils.waitForCondition(
    () => gReauthCount === count + 1,
    "Switching again asks again"
  );
  await TestUtils.waitForCondition(
    () => !gZenWorkspaces.isSpaceLocked(locked.uuid),
    "The space unlocks"
  );
  await TestUtils.waitForCondition(
    () => gBrowser.selectedTab === tab,
    "Unlocking brings back the space's tab"
  );

  await gZenWorkspaces.removeWorkspace(other.uuid);
  await gZenWorkspaces.removeWorkspace(locked.uuid);
});

add_task(async function test_cycling_past_a_locked_space_does_not_ask() {
  const { space: locked } = await createLockedSpace("Swiped Past");
  const other = await gZenWorkspaces.createAndSaveWorkspace("Swipe Target");
  ZenSpaceLock.lockAll();

  gReauthResult = ReauthResult.SUCCESS;
  const count = gReauthCount;
  await gZenWorkspaces.changeWorkspace(locked, { cycling: true });
  await gZenWorkspaces.changeWorkspace(other, { cycling: true });
  // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
  await new Promise(resolve => setTimeout(resolve, 1200));
  is(gReauthCount, count, "Passing a locked space while cycling never asks");

  await gZenWorkspaces.changeWorkspace(locked, { cycling: true });
  is(gReauthCount, count, "Nothing is asked before cycling settles");
  await TestUtils.waitForCondition(
    () => gReauthCount === count + 1,
    "Stopping on a locked space asks once things settle"
  );

  await gZenWorkspaces.removeWorkspace(other.uuid);
  await gZenWorkspaces.removeWorkspace(locked.uuid);
});

add_task(async function test_idle_lock_asks_when_user_is_back() {
  const { space } = await createLockedSpace("Idle");

  const count = gReauthCount;
  ZenSpaceLock.observe(null, "idle");
  ok(gZenWorkspaces.isSpaceLocked(space.uuid), "Being idle locks the space");
  ok(activeSpaceLocked(), "The window shows the space as locked");
  is(gReauthCount, count, "Nobody is asked while the user is away");

  gReauthResult = ReauthResult.SUCCESS;
  ZenSpaceLock.observe(null, "active");
  await TestUtils.waitForCondition(
    () => !gZenWorkspaces.isSpaceLocked(space.uuid),
    "Coming back asks to unlock"
  );
  is(gReauthCount, count + 1, "Asked exactly once");

  await gZenWorkspaces.removeWorkspace(space.uuid);
});

add_task(async function test_turning_lock_off_needs_auth_while_locked() {
  const { space } = await createLockedSpace("Turn Off");
  Services.obs.notifyObservers(null, "screen_lock_notification");

  gReauthResult = ReauthResult.CANCELED;
  const count = gReauthCount;
  await gZenWorkspaces.toggleSpaceLock();
  is(gReauthCount, count + 1, "Turning the lock off asks to authenticate");
  ok(
    gZenWorkspaces.getWorkspaceFromId(space.uuid).locked,
    "Canceling keeps the lock on"
  );

  gReauthResult = ReauthResult.SUCCESS;
  await gZenWorkspaces.toggleSpaceLock();
  await TestUtils.waitForCondition(
    () => !gZenWorkspaces.getWorkspaceFromId(space.uuid).locked,
    "The lock is off"
  );
  ok(!activeSpaceLocked(), "Not locked once the lock is off");

  await gZenWorkspaces.removeWorkspace(space.uuid);
});
