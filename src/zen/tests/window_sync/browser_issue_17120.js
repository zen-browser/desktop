/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { TabStateFlusher } = ChromeUtils.importESModule(
  "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs"
);

async function addLoadedTab(name) {
  const tab = BrowserTestUtils.addTab(
    gBrowser,
    `data:text/html,<title>${name}</title>${name}`,
    { skipAnimation: true }
  );
  await BrowserTestUtils.browserLoaded(tab.linkedBrowser);
  return tab;
}

// Reopen Closed Tab replaces the selected tab when it is the only, blank one.
add_setup(async function () {
  await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "data:text/html,selected"
  );
});

function itemIn(win, id) {
  return gZenWindowSync.getItemFromWindow(win, id);
}

// getClosedTabGroups lists the groups of every window by default.
function closedGroupsIn(win) {
  const [winState] = SessionStore.getWindowState(win).windows;
  return (winState.closedGroups ?? []).map(
    group => `${group.name} (${group.tabs.length} tabs)`
  );
}

// Outer: A, Sub (B)
async function createNestedFolders() {
  const tabA = await addLoadedTab("A");
  const tabB = await addLoadedTab("B");
  const outer = gZenFolders.createFolder([tabA], {
    renameFolder: false,
    label: "Outer",
  });
  const sub = gZenFolders.createFolder([tabB], {
    renameFolder: false,
    label: "Sub",
    insertAfter: tabA,
  });
  return {
    outer: outer.id,
    sub: sub.id,
    tabA: tabA.id,
    tabB: tabB.id,
  };
}

async function assertNestedIn(win, ids) {
  await TestUtils.waitForCondition(
    () =>
      itemIn(win, ids.outer)?.isZenFolder &&
      itemIn(win, ids.sub)?.group === itemIn(win, ids.outer) &&
      itemIn(win, ids.tabA)?.group === itemIn(win, ids.outer) &&
      itemIn(win, ids.tabB)?.group === itemIn(win, ids.sub),
    "The folder and its subfolder are there, holding their tabs"
  );
  ok(itemIn(win, ids.sub).isZenFolder, "Sub is a folder");
}

async function deleteFolder(ids, otherWin) {
  await TabStateFlusher.flushWindow(window);
  await document.getElementById(ids.outer).delete();
  await TestUtils.waitForCondition(
    () => !itemIn(window, ids.outer) && !itemIn(otherWin, ids.outer),
    "The folder is gone from both windows"
  );
  await TestUtils.waitForCondition(
    () => !itemIn(otherWin, ids.tabA) && !itemIn(otherWin, ids.tabB),
    "Its copies are gone from the other window"
  );
}

add_task(async function test_DeletedFolderIsOnlyKeptWhereItWasDeleted() {
  const selectedTab = gBrowser.selectedTab;
  await withNewSyncedWindow(async win => {
    const ids = await createNestedFolders();
    await assertNestedIn(win, ids);
    const closedTabsBefore = SessionStore.getClosedTabCountForWindow(win);

    await deleteFolder(ids, win);

    Assert.deepEqual(
      closedGroupsIn(window),
      ["Outer (2 tabs)"],
      "The window it was deleted in keeps the folder"
    );
    Assert.deepEqual(
      closedGroupsIn(win),
      [],
      "The other window keeps no closed groups"
    );
    Assert.equal(
      SessionStore.getClosedTabCountForWindow(win),
      closedTabsBefore,
      "The other window keeps no closed tabs"
    );

    SessionWindowUI.restoreLastClosedTabOrWindowOrSession(window);
    await assertNestedIn(window, ids);
    await assertNestedIn(win, ids);

    gBrowser.selectedTab = selectedTab;
    await deleteFolder(ids, win);
    SessionStore.forgetClosedTabGroup(window, ids.outer);
  });
});

add_task(async function test_ReopenFromTheOtherWindow() {
  const selectedTab = gBrowser.selectedTab;
  await withNewSyncedWindow(async win => {
    const ids = await createNestedFolders();
    await assertNestedIn(win, ids);

    await deleteFolder(ids, win);

    SessionWindowUI.restoreLastClosedTabOrWindowOrSession(win);
    await assertNestedIn(win, ids);
    await assertNestedIn(window, ids);
    Assert.deepEqual(
      [...closedGroupsIn(window), ...closedGroupsIn(win)],
      [],
      "The folder is no longer offered"
    );

    gBrowser.selectedTab = selectedTab;
    await deleteFolder(ids, win);
    SessionStore.forgetClosedTabGroup(window, ids.outer);
  });
});

function pageOf(tab) {
  return JSON.parse(SessionStore.getTabState(tab)).entries?.at(-1)?.url;
}

// A synced tab shows its page in one window at a time, the copies in the
// other windows hold a blank placeholder.
async function showInOtherWindow(win, id, { keepSelected = false } = {}) {
  await TabStateFlusher.flushWindow(window);
  const page = pageOf(itemIn(window, id));
  const settled = () =>
    pageOf(itemIn(win, id)) === page &&
    pageOf(itemIn(window, id)) === "about:blank";
  await SimpleTest.promiseFocus(win);
  const previous = win.gBrowser.selectedTab;
  win.gBrowser.selectedTab = itemIn(win, id);
  await TestUtils.waitForCondition(settled, "The page moved over");
  if (!keepSelected) {
    win.gBrowser.selectedTab = previous;
  }
  await SimpleTest.promiseFocus(window);
  await TabStateFlusher.flushWindow(win);
  await TestUtils.waitForCondition(settled, "The page stayed over there");
  return page;
}

async function checkTabShownInTheOtherWindowIsKept({
  keepSelected = false,
  unmarked = false,
} = {}) {
  const selectedTab = gBrowser.selectedTab;
  await withNewSyncedWindow(async win => {
    const ids = await createNestedFolders();
    await assertNestedIn(win, ids);
    const pageB = await showInOtherWindow(win, ids.tabB, { keepSelected });
    if (unmarked) {
      // As after a restart, until the tab gets selected again.
      for (const w of [window, win]) {
        delete itemIn(w, ids.tabB)._zenContentsVisible;
      }
    }

    await deleteFolder(ids, win);
    Assert.deepEqual(
      closedGroupsIn(window),
      ["Outer (2 tabs)"],
      "The tab whose page was in the other window is kept too"
    );

    SessionWindowUI.restoreLastClosedTabOrWindowOrSession(window);
    await assertNestedIn(window, ids);
    await assertNestedIn(win, ids);
    Assert.equal(pageOf(itemIn(window, ids.tabB)), pageB, "With its page");

    gBrowser.selectedTab = selectedTab;
    await deleteFolder(ids, win);
    SessionStore.forgetClosedTabGroup(window, ids.outer);
  });
}

add_task(async function test_TabShownInTheOtherWindowIsKept() {
  await checkTabShownInTheOtherWindowIsKept();
});

add_task(async function test_TabSelectedInTheOtherWindowIsKept() {
  await checkTabShownInTheOtherWindowIsKept({ keepSelected: true });
});

add_task(async function test_TabNotMarkedAsShownIsKept() {
  await checkTabShownInTheOtherWindowIsKept({ unmarked: true });
});

add_task(async function test_PinnedTabShownInTheOtherWindowIsKept() {
  await withNewSyncedWindow(async win => {
    const tab = await addLoadedTab("Pinned");
    gBrowser.pinTab(tab);
    const id = tab.id;
    await TestUtils.waitForCondition(
      () => itemIn(win, id),
      "The tab is mirrored"
    );
    const page = await showInOtherWindow(win, id);

    BrowserTestUtils.removeTab(tab);
    await TestUtils.waitForCondition(
      () => !itemIn(win, id),
      "The tab is closed in both windows"
    );
    Assert.equal(
      SessionStore.getClosedTabDataForWindow(window)[0]?.state.entries.at(-1)
        ?.url,
      page,
      "The closed tab keeps its page"
    );
    Assert.equal(
      SessionStore.getClosedTabCountForWindow(win),
      0,
      "The other window keeps no closed tab"
    );
    SessionStore.forgetClosedTab(window, 0);
  });
});
