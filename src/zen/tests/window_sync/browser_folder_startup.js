/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { nsZenSessionManager } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSessionManager.sys.mjs"
);

add_task(async function test_folder_startup() {
  const store = new nsZenSessionManager();
  const sidebar = store.getSidebarData();
  sidebar.tabs = [
    { pinned: true, groupId: "split" },
    { pinned: true, groupId: "other" },
    { pinned: true },
  ];
  sidebar.folders = [
    { id: "parent", collapsed: true },
    { id: "child", parentId: "parent", collapsed: true },
    { id: "split", parentId: "child", splitViewGroup: true, collapsed: false },
    { id: "other", collapsed: false },
  ];

  function openFoldersOnStartup() {
    const windows = [{ selected: 1 }, { selected: 2 }, { selected: 3 }];
    store.onCrashCheckpoints({ windows });
    return windows.map(win =>
      win.folders.filter(folder => !folder.collapsed).map(folder => folder.id)
    );
  }

  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.startup.page", 3],
      ["zen.folders.collapse-on-startup", false],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  Assert.deepEqual(
    openFoldersOnStartup()[0],
    ["split", "other"],
    "With the option off, folders keep their saved state"
  );

  await SpecialPowers.pushPrefEnv({
    set: [["zen.folders.collapse-on-startup", true]],
  });
  const [nested, other, outside] = openFoldersOnStartup();
  Assert.deepEqual(
    nested,
    ["parent", "child", "split"],
    "The selected split view opens its folder and all ancestors"
  );
  Assert.deepEqual(
    other,
    ["split", "other"],
    "Each window reveals its own selected tab"
  );
  Assert.deepEqual(
    outside,
    ["split"],
    "A tab outside folders leaves all folders collapsed"
  );

  await SpecialPowers.pushPrefEnv({
    set: [["zen.workspaces.continue-where-left-off", false]],
  });
  Assert.deepEqual(
    openFoldersOnStartup()[0],
    ["split"],
    "Starting fresh collapses all folders and leaves split views intact"
  );
  await SpecialPowers.popPrefEnv();
  await SpecialPowers.popPrefEnv();
  await SpecialPowers.popPrefEnv();
});
