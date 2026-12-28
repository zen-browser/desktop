/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { keepCurrentTabHistory, ZenSessionStore } = ChromeUtils.importESModule(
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

add_task(function test_keepCurrentTabHistory() {
  const back = { url: "https://example.com/back" };
  const current = { url: PAGE, title: "Current page" };
  const forward = { url: "https://example.com/forward" };
  const windowState = windowWith(
    {
      entries: [back, current, forward],
      index: 2,
      requestedIndex: 3,
      pinned: true,
    },
    PAGE
  );
  const [tab] = windowState.tabs;
  const withoutIndex = { entries: [back, current] };
  const empty = { entries: [] };
  const tabs = [tab, withoutIndex, empty];

  Assert.ok(keepCurrentTabHistory(tabs), "The saved history was trimmed");
  Assert.deepEqual(tab.entries, [current], "Keep only the active entry");
  Assert.equal(tab.index, 1, "The active entry is first in the saved history");
  Assert.ok(!("requestedIndex" in tab), "Discard the pending navigation index");
  Assert.ok(tab.pinned, "Tab metadata is preserved");
  Assert.deepEqual(
    withoutIndex.entries,
    [current],
    "Use the last entry if the active index is absent"
  );
  Assert.deepEqual(empty.entries, [], "Keep tabs without a history");
  Assert.ok(!keepCurrentTabHistory(tabs), "Trimming a second time is a no-op");
});
