/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { nsZenSessionManager } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSessionManager.sys.mjs"
);
const { SessionStartup } = ChromeUtils.importESModule(
  "moz-src:///browser/components/sessionstore/SessionStartup.sys.mjs"
);

const LAST_BUILD_ID_PREF = "zen.session-store.last-build-id";

/**
 * Runs the startup restore on a window that has one unpinned tab.
 *
 * @param {object} options
 * @param {boolean} options.crashed - Whether the previous session crashed
 * @param {boolean} options.updated - Whether the app was just updated
 * @param {number} options.startupPage - The browser.startup.page value
 * @returns {Promise<number>} How many unpinned tabs are left in the window
 */
async function countRestoredUnpinnedTabs({
  crashed = false,
  updated = false,
  startupPage = 1,
}) {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.startup.page", startupPage],
      ["browser.sessionstore.resume_from_crash", true],
      [
        LAST_BUILD_ID_PREF,
        updated ? "20200101000000" : Services.appinfo.platformBuildID,
      ],
    ],
  });
  // Shadow the getter that lives in the prototype.
  Object.defineProperty(SessionStartup, "previousSessionCrashed", {
    configurable: true,
    get: () => crashed,
  });
  try {
    const state = {
      windows: [
        {
          tabs: [{ entries: [{ url: "https://example.com/" }], pinned: false }],
        },
      ],
    };
    new nsZenSessionManager().onCrashCheckpoints(state);
    return state.windows[0].tabs.filter(tab => !tab.pinned).length;
  } finally {
    delete SessionStartup.previousSessionCrashed;
    await SpecialPowers.popPrefEnv();
  }
}

add_task(async function test_cleanStartDropsUnpinnedTabs() {
  Assert.equal(
    await countRestoredUnpinnedTabs({}),
    0,
    "Unpinned tabs don't come back after a normal quit"
  );
});

add_task(async function test_resumeKeepsUnpinnedTabs() {
  Assert.equal(
    await countRestoredUnpinnedTabs({ startupPage: 3 }),
    1,
    "Unpinned tabs come back when resuming the previous session"
  );
});

add_task(async function test_crashKeepsUnpinnedTabs() {
  Assert.equal(
    await countRestoredUnpinnedTabs({ crashed: true }),
    1,
    "Unpinned tabs come back after a crash"
  );
});

add_task(async function test_updateKeepsUnpinnedTabs() {
  Assert.equal(
    await countRestoredUnpinnedTabs({ updated: true }),
    1,
    "Unpinned tabs come back after an update"
  );
});
