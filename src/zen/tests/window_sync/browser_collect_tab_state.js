/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { ZenSessionStore } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSessionManager.sys.mjs"
);

const SYNC_ID = "zen-test-tab-14004";
const PAGE = "https://example.com/14004";

let gSpaces;

add_setup(async function () {
  await gZenWorkspaces.promiseInitialized;
  gSpaces = gZenWorkspaces.getWorkspacesForSessionStore();
});

function windowWith(extras, url) {
  return {
    spaces: gSpaces,
    tabs: [
      {
        zenSyncId: SYNC_ID,
        index: 1,
        entries: [{ url, title: "A page" }],
        ...extras,
      },
    ],
  };
}

function collected() {
  return ZenSessionStore.getSidebarData().tabs.find(
    tab => tab.zenSyncId === SYNC_ID
  );
}

add_task(async function test_blankCopyNeverWins() {
  ZenSessionStore.saveState(
    {
      windows: [
        windowWith({ _zenIsActiveTab: true }, "about:blank"),
        windowWith({}, PAGE),
      ],
    },
    true
  );
  Assert.equal(
    collected()?.entries[0].url,
    PAGE,
    "The copy holding the page is kept over a blank one that claims to be active"
  );

  ZenSessionStore.saveState(
    {
      windows: [
        windowWith({}, PAGE),
        windowWith({ _zenIsActiveTab: true }, "about:blank"),
      ],
    },
    true
  );
  Assert.equal(
    collected()?.entries[0].url,
    PAGE,
    "The blank copy doesn't take over when it comes last either"
  );
});

add_task(async function test_activeCopyStillWins() {
  const other = "https://example.com/14004-stale";
  ZenSessionStore.saveState(
    {
      windows: [
        windowWith({}, other),
        windowWith({ _zenIsActiveTab: true }, PAGE),
      ],
    },
    true
  );
  Assert.equal(
    collected()?.entries[0].url,
    PAGE,
    "The copy the user is looking at is the one that counts"
  );
});

add_task(async function test_blankTabWithNoSyncIdIsNotCollected() {
  ZenSessionStore.saveState(
    {
      windows: [
        {
          spaces: gSpaces,
          tabs: [
            { index: 1, entries: [{ url: "about:blank" }] },
            { index: 1, entries: [] },
            { zenSyncId: SYNC_ID, index: 1, entries: [{ url: PAGE }] },
          ],
        },
      ],
    },
    true
  );
  const tabs = ZenSessionStore.getSidebarData().tabs;
  info(
    `collected: ${JSON.stringify(
      tabs.map(tab => ({
        id: tab.zenSyncId,
        url: tab.entries?.[0]?.url ?? null,
      }))
    )}`
  );
  Assert.ok(
    !tabs.some(tab => !tab.zenSyncId),
    "A blank tab that window sync never tracked should not reach the session"
  );
});

add_task(async function test_purgeSavedNavigationHistory() {
  const activeEntry = { url: PAGE, title: "Current page" };
  const windowState = windowWith(
    {
      entries: [
        { url: "https://example.com/back" },
        activeEntry,
        { url: "https://example.com/forward" },
      ],
      index: 2,
      pinned: true,
      zenWorkspace: gSpaces[0].uuid,
    },
    PAGE
  );
  windowState.folders = [{ id: "test-folder" }];
  ZenSessionStore.saveState({ windows: [windowState] }, true);

  const backupDir = PathUtils.join(PathUtils.profileDir, "zen-sessions-backup");
  const backupPath = PathUtils.join(
    backupDir,
    "zen-sessions-test-purge.jsonlz4"
  );
  await IOUtils.makeDirectory(backupDir, { ignoreExisting: true });
  registerCleanupFunction(() =>
    IOUtils.remove(backupPath, { ignoreAbsent: true })
  );
  await IOUtils.writeJSON(backupPath, ZenSessionStore.getSidebarData(), {
    compress: true,
  });

  await ZenSessionStore.purgeSessionHistory();

  const sessionPath = PathUtils.join(
    PathUtils.profileDir,
    "zen-sessions.jsonlz4"
  );
  const expectedTab = {
    ...windowState.tabs[0],
    entries: [activeEntry],
    index: 1,
  };
  for (const path of [sessionPath, backupPath]) {
    const state = await IOUtils.readJSON(path, { decompress: true });
    Assert.deepEqual(
      state.tabs,
      [expectedTab],
      "Only the active entry remains, with the tab metadata intact"
    );
    Assert.deepEqual(state.spaces, gSpaces, "Spaces are preserved");
    Assert.deepEqual(
      state.folders,
      windowState.folders,
      "Folders are preserved"
    );
  }
});
