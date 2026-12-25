/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { TabStateFlusher } = ChromeUtils.importESModule(
  "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs"
);

function pageURL(name) {
  return `data:text/html,${name}`;
}

// Reopen Closed Tab replaces the selected tab when it is the only, blank one.
add_setup(async function () {
  const originalTab = gBrowser.selectedTab;
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    pageURL("selected")
  );
  registerCleanupFunction(() => {
    gBrowser.selectedTab = originalTab;
    BrowserTestUtils.removeTab(tab);
  });
});

function urlOf(tab) {
  return JSON.parse(SessionStore.getTabState(tab)).entries.at(-1)?.url;
}

function contentOf(folder) {
  return folder.allItems
    .filter(item => !item.hasAttribute("zen-empty-tab"))
    .map(item => (item.isZenFolder ? item.label : urlOf(item)));
}

async function createFolderWithTabs(names, label) {
  const tabs = [];
  for (const name of names) {
    tabs.push(await addTabTo(gBrowser, pageURL(name)));
  }
  const folder = gZenFolders.createFolder(tabs, {
    renameFolder: false,
    label,
  });
  return { folder, tabs };
}

/**
 * Deletes the folder, then reopens it with Reopen Closed Tab.
 *
 * @returns {{folder: MozTabbrowserTabGroup, closedGroup: object}} The
 *   reopened folder, and the record session store kept of it.
 */
async function deleteAndReopen(folder) {
  const id = folder.id;
  await TabStateFlusher.flushWindow(window);
  await removeFolder(folder);
  await TestUtils.waitForCondition(
    () => !document.getElementById(id),
    "The folder is gone"
  );
  const closedGroup = SessionStore.getClosedTabGroups({
    sourceWindow: window,
  })[0];
  Assert.equal(closedGroup?.id, id, "The folder is the last closed group");
  Assert.equal(
    SessionStore.getLastClosedTabGroupId(window),
    id,
    "Reopen Closed Tab reopens the folder itself"
  );

  SessionWindowUI.restoreLastClosedTabOrWindowOrSession(window);
  await TestUtils.waitForCondition(
    () => document.getElementById(id)?.isZenFolder,
    "The folder comes back as a folder"
  );
  Assert.ok(
    !SessionStore.getClosedTabGroups({ sourceWindow: window }).some(
      group => group.id === id
    ),
    "The reopened folder is no longer offered"
  );
  return { folder: document.getElementById(id), closedGroup };
}

async function cleanUp(folder, selectedTab) {
  gBrowser.selectedTab = selectedTab;
  await removeFolder(folder);
  SessionStore.forgetClosedTabGroup(window, folder.id);
}

add_task(async function test_ReopenFolderWithSubfolders() {
  const selectedTab = gBrowser.selectedTab;
  // Outer: A, Sub (B, Deep (C), D), E
  const { folder: deep } = await createFolderWithTabs(["C"], "Deep");
  const { folder: sub, tabs: subTabs } = await createFolderWithTabs(
    ["B", "D"],
    "Sub"
  );
  const { folder: outer, tabs: outerTabs } = await createFolderWithTabs(
    ["A", "E"],
    "Outer"
  );
  subTabs[0].after(deep);
  outerTabs[0].after(sub);
  Assert.equal(deep.group, sub, "Deep is inside Sub");
  Assert.equal(sub.group, outer, "Sub is inside Outer");
  const subId = sub.id;
  const deepId = deep.id;

  const { folder: restoredOuter, closedGroup } = await deleteAndReopen(outer);

  Assert.equal(closedGroup.tabs.length, 5, "All five tabs were kept");
  Assert.ok(
    closedGroup.tabs.every(tab => tab.closedInTabGroupId === restoredOuter.id),
    "Every tab was filed under the deleted folder"
  );
  Assert.deepEqual(
    closedGroup.zenFolders.map(folder => folder.name),
    ["Outer", "Sub", "Deep"],
    "The subfolders were kept with it"
  );

  const restoredSub = document.getElementById(subId);
  const restoredDeep = document.getElementById(deepId);
  ok(restoredSub?.isZenFolder, "Sub comes back as a folder");
  ok(restoredDeep?.isZenFolder, "Deep comes back as a folder");
  Assert.equal(restoredSub.group, restoredOuter, "Sub is back inside Outer");
  Assert.equal(restoredDeep.group, restoredSub, "Deep is back inside Sub");
  Assert.deepEqual(
    contentOf(restoredOuter),
    [pageURL("A"), "Sub", pageURL("E")],
    "Outer holds A, Sub and E, in order"
  );
  Assert.deepEqual(
    contentOf(restoredSub),
    [pageURL("B"), "Deep", pageURL("D")],
    "Sub holds B, Deep and D, in order"
  );
  Assert.deepEqual(contentOf(restoredDeep), [pageURL("C")], "Deep holds C");
  for (const folder of [restoredOuter, restoredSub, restoredDeep]) {
    Assert.equal(
      folder.allItems.filter(item => item.hasAttribute("zen-empty-tab")).length,
      1,
      `${folder.label} has one placeholder tab`
    );
    ok(
      folder.allItems[0].hasAttribute("zen-empty-tab"),
      `${folder.label} starts with it`
    );
  }
  ok(
    !gBrowser.selectedTab.hasAttribute("zen-empty-tab"),
    "A placeholder tab isn't selected"
  );

  await cleanUp(restoredOuter, selectedTab);
});

add_task(async function test_ReopenFolderHoldingOnlyASubfolder() {
  const selectedTab = gBrowser.selectedTab;
  const { folder: sub } = await createFolderWithTabs(["B"], "Sub");
  const outer = gZenFolders.createFolder([], {
    renameFolder: false,
    label: "Outer",
  });
  outer.tabs[0].after(sub);
  Assert.equal(sub.group, outer, "Sub is inside Outer");
  const subId = sub.id;

  const { folder: restoredOuter } = await deleteAndReopen(outer);

  const restoredSub = document.getElementById(subId);
  ok(restoredSub?.isZenFolder, "Sub comes back as a folder");
  Assert.equal(restoredSub.group, restoredOuter, "Sub is back inside Outer");
  Assert.deepEqual(contentOf(restoredSub), [pageURL("B")], "Sub holds B");

  await cleanUp(restoredOuter, selectedTab);
});
