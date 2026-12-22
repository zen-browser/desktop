/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { nsZenSessionManager } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSessionManager.sys.mjs"
);
const { openGlanceOnTab } = ChromeUtils.importESModule(
  "resource://testing-common/GlanceTestUtils.sys.mjs"
);

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.open-on-startup", false]],
  });
});

function createFolderIn(win, tabs, options = {}) {
  return win.gZenFolders.createFolder(tabs, {
    renameFolder: false,
    ...options,
  });
}

async function runStartPage(
  win,
  {
    selectedTab = null,
    collapseOnStartup = true,
    collapseFolders = [],
    startupURI = null,
    initialTab = null,
  } = {}
) {
  delete win.gZenWorkspaces._tabToSelect;
  delete win.gZenWorkspaces._shouldOverrideTabs;
  delete win.gZenWorkspaces._initialTab;
  delete win.gZenWorkspaces._tabToRemoveForEmpty;

  let startupTab = null;
  if (initialTab) {
    win.gZenWorkspaces._initialTab = initialTab;
    win.gBrowser.selectedTab = initialTab;
  } else {
    startupTab = BrowserTestUtils.addTab(win.gBrowser, "about:blank", {
      skipAnimation: true,
    });
    win.gBrowser.selectedTab = startupTab;
    win.gZenWorkspaces._tabToRemoveForEmpty = startupTab;
  }

  for (const folder of collapseFolders) {
    folder.collapsed = true;
  }

  if (selectedTab) {
    win.gBrowser.tabContainer._invalidateCachedTabs();
    const tabs = win.gBrowser.tabs.filter(tab => !tab.collapsed);
    const index = tabs.indexOf(selectedTab);
    Assert.greaterOrEqual(
      index,
      0,
      "The target tab is present in the active space tab list"
    );
    win.gZenWorkspaces._sessionSelected = index + 1;
  } else {
    delete win.gZenWorkspaces._sessionSelected;
  }

  if (collapseOnStartup) {
    win.gZenWorkspaces._collapseFoldersOnStartup = true;
  } else {
    delete win.gZenWorkspaces._collapseFoldersOnStartup;
  }

  Object.defineProperty(win.gBrowserInit, "uriToLoadPromise", {
    value: Promise.resolve(startupURI),
    configurable: true,
    writable: true,
  });

  // selectStartPage() is a no-op while testing mode is enabled.
  const originalTestingEnabled = win.gZenUIManager.testingEnabled;
  win.gZenUIManager.testingEnabled = false;
  try {
    await win.gZenWorkspaces.selectStartPage();
  } finally {
    win.gZenUIManager.testingEnabled = originalTestingEnabled;
  }
  return startupTab;
}

async function cleanUpWindow(win, { folders = [], tabs = [], spaces = [] }) {
  for (const folder of [...folders].reverse()) {
    if (folder?.isConnected) {
      await folder.delete();
    }
  }
  for (const tab of tabs) {
    if (tab?.isConnected && !tab.closing) {
      BrowserTestUtils.removeTab(tab);
    }
  }
  for (const space of spaces) {
    if (
      win.gZenWorkspaces
        .getWorkspaces()
        .some(existing => existing.uuid === space.uuid)
    ) {
      await win.gZenWorkspaces.removeWorkspace(space.uuid);
    }
  }
  if (!win.closed) {
    await BrowserTestUtils.closeWindow(win);
  }
}

add_task(async function test_onCrashCheckpoints_collapses_folders() {
  const store = new nsZenSessionManager();
  const sidebar = store.getSidebarData();
  sidebar.tabs = [
    { pinned: true, groupId: "split" },
    { pinned: true, groupId: "other" },
    { pinned: true },
  ];
  sidebar.folders = [
    { id: "parent", collapsed: false },
    { id: "child", parentId: "parent", collapsed: false },
    { id: "split", parentId: "child", splitViewGroup: true, collapsed: false },
    { id: "other", collapsed: false },
  ];

  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.startup.page", 3],
      ["zen.folders.collapse-on-startup", false],
    ],
  });
  try {
    const windows = [{ selected: 1 }, { selected: 2 }];
    store.onCrashCheckpoints({ windows });
    Assert.deepEqual(
      windows[0].folders.filter(f => !f.collapsed).map(f => f.id),
      ["parent", "child", "split", "other"],
      "With the option off, folders keep their saved state"
    );
    Assert.ok(
      !windows[0]._zenCollapseFoldersOnStartup,
      "With the option off, startup collapse flag is not set"
    );
  } finally {
    await SpecialPowers.popPrefEnv();
  }

  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.startup.page", 3],
      ["zen.folders.collapse-on-startup", true],
    ],
  });
  try {
    const windows = [{ selected: 1 }, { selected: 2 }];
    store.onCrashCheckpoints({ windows });
    for (const [index, win] of windows.entries()) {
      Assert.deepEqual(
        win.folders.filter(f => !f.collapsed).map(f => f.id),
        ["split"],
        `Window ${index + 1} collapses every folder and keeps split views intact`
      );
      Assert.ok(
        win._zenCollapseFoldersOnStartup,
        `Window ${index + 1} is marked for startup folder expansion`
      );
    }
    Assert.deepEqual(
      sidebar.folders.filter(f => !f.collapsed).map(f => f.id),
      ["parent", "child", "split", "other"],
      "Sidebar data is not mutated for windows opened after startup"
    );
  } finally {
    await SpecialPowers.popPrefEnv();
  }

  // Disabled window sync: onCrashCheckpoints collapses folders directly on
  // initialState.windows without reading sidebar data.
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.window-sync.enabled", false],
      ["zen.folders.collapse-on-startup", true],
    ],
  });
  try {
    const unsyncedStore = new nsZenSessionManager();
    const windows = [
      {
        selected: 1,
        folders: [
          { id: "mail", collapsed: false },
          {
            id: "split",
            parentId: "mail",
            splitViewGroup: true,
            collapsed: false,
          },
        ],
      },
      { selected: 1, folders: [] },
    ];
    unsyncedStore.onCrashCheckpoints({ windows });
    Assert.deepEqual(
      windows[0].folders.filter(f => !f.collapsed).map(f => f.id),
      ["split"],
      "With window sync disabled, folders still collapse and split views stay intact"
    );
    Assert.ok(
      windows[0]._zenCollapseFoldersOnStartup,
      "Unsynced startup window with folders is marked for startup expansion"
    );
    Assert.ok(
      !windows[1]._zenCollapseFoldersOnStartup,
      "Window without folders is not marked"
    );
  } finally {
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_startup_restores_nested_split_and_folder_chain() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  const win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;

  const parentTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,p", {
    skipAnimation: true,
  });
  const splitTab1 = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,s1", {
    skipAnimation: true,
  });
  const splitTab2 = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,s2", {
    skipAnimation: true,
  });
  const otherTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,o", {
    skipAnimation: true,
  });

  const activated = BrowserTestUtils.waitForEvent(
    win,
    "ZenViewSplitter:SplitViewActivated"
  );
  win.gZenViewSplitter.splitTabs([splitTab1, splitTab2], "vsep");
  await activated;
  const splitGroup = splitTab1.group;

  const parent = createFolderIn(win, [parentTab], { label: "parent" });
  const child = createFolderIn(win, [splitTab1], {
    label: "child",
    insertAfter: parentTab,
  });
  const other = createFolderIn(win, [otherTab], { label: "other" });

  try {
    await runStartPage(win, {
      selectedTab: splitTab1,
      collapseOnStartup: true,
      collapseFolders: [child, parent, other],
    });

    Assert.equal(
      win.gBrowser.selectedTab,
      splitTab1,
      "The restored split-view tab is selected"
    );
    Assert.ok(!parent.collapsed, "The root ancestor folder is expanded");
    Assert.ok(!child.collapsed, "The parent folder is expanded");
    Assert.ok(other.collapsed, "Unrelated folders stay collapsed");
    Assert.equal(splitTab1.group, splitGroup, "The split view keeps its group");
    Assert.ok(!splitGroup.collapsed, "The split view keeps its state");
    Assert.ok(
      !win.gZenWorkspaces._collapseFoldersOnStartup,
      "Startup collapse flag is cleared after selectStartPage"
    );
  } finally {
    if (splitTab1.splitView) {
      win.gBrowser.selectedTab = splitTab1;
      win.gZenViewSplitter.unsplitCurrentView();
    }
    await cleanUpWindow(win, {
      folders: [parent, child, other],
      tabs: [parentTab, splitTab1, splitTab2, otherTab],
    });
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_startup_ordinary_outside_empty_and_disabled() {
  // 1. Ordinary startup (continue-where-left-off = false): all folders stay collapsed.
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", false],
    ],
  });
  let win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  let mailTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,mail", {
    skipAnimation: true,
  });
  let mail = createFolderIn(win, [mailTab], { label: "mail" });
  try {
    await runStartPage(win, {
      selectedTab: mailTab,
      collapseOnStartup: true,
      collapseFolders: [mail],
    });
    Assert.ok(mail.collapsed, "Ordinary startup leaves all folders collapsed");
  } finally {
    await cleanUpWindow(win, { folders: [mail], tabs: [mailTab] });
    await SpecialPowers.popPrefEnv();
  }

  // 2. Restored tab outside folders: all folders stay collapsed.
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  mailTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,mail", {
    skipAnimation: true,
  });
  const outsideTab = BrowserTestUtils.addTab(
    win.gBrowser,
    "data:text/html,outside",
    { skipAnimation: true }
  );
  mail = createFolderIn(win, [mailTab], { label: "mail" });
  try {
    await runStartPage(win, {
      selectedTab: outsideTab,
      collapseOnStartup: true,
      collapseFolders: [mail],
    });
    Assert.equal(
      win.gBrowser.selectedTab,
      outsideTab,
      "The tab outside folders is restored"
    );
    Assert.ok(
      mail.collapsed,
      "Restoring a tab outside folders leaves all folders collapsed"
    );
  } finally {
    await cleanUpWindow(win, { folders: [mail], tabs: [mailTab, outsideTab] });
    await SpecialPowers.popPrefEnv();
  }

  // 3. Restored empty placeholder tab inside a folder: folder stays collapsed.
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  mailTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,mail", {
    skipAnimation: true,
  });
  mail = createFolderIn(win, [mailTab], { label: "mail" });
  try {
    const emptyFolderTab = mail.tabs.find(tab =>
      tab.hasAttribute("zen-empty-tab")
    );
    Assert.ok(emptyFolderTab, "The folder has an internal empty tab");
    await runStartPage(win, {
      selectedTab: emptyFolderTab,
      collapseOnStartup: true,
      collapseFolders: [mail],
    });
    Assert.ok(
      mail.collapsed,
      "An empty tab inside a folder does not expand the folder"
    );
  } finally {
    await cleanUpWindow(win, { folders: [mail], tabs: [mailTab] });
    await SpecialPowers.popPrefEnv();
  }

  // 4. Setting disabled (or non-startup window): manually collapsed folder stays collapsed.
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", false],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  mailTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,mail", {
    skipAnimation: true,
  });
  mail = createFolderIn(win, [mailTab], { label: "mail" });
  const extraTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,x", {
    skipAnimation: true,
  });
  try {
    mail.addTabs([extraTab]);
    await runStartPage(win, {
      selectedTab: mailTab,
      collapseOnStartup: false,
      collapseFolders: [mail],
    });
    Assert.equal(
      win.gBrowser.selectedTab,
      mailTab,
      "The saved tab is still selected with the option off"
    );
    Assert.ok(
      mail.collapsed,
      "Without startup collapse enabled, a manually collapsed folder is not force-expanded"
    );
  } finally {
    await cleanUpWindow(win, { folders: [mail], tabs: [mailTab, extraTab] });
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_startup_homepage_and_external_link() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });

  // Homepage startup URI overrides continue-where-left-off.
  let win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  let mailTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,mail", {
    skipAnimation: true,
  });
  let mail = createFolderIn(win, [mailTab], { label: "mail" });
  let homepageTab = null;
  try {
    homepageTab = await runStartPage(win, {
      selectedTab: mailTab,
      collapseOnStartup: true,
      collapseFolders: [mail],
      startupURI: "https://example.com/",
    });
    Assert.equal(
      win.gBrowser.selectedTab,
      homepageTab,
      "The homepage tab is selected on startup"
    );
    Assert.ok(
      mail.collapsed,
      "Starting with a homepage leaves all folders collapsed"
    );
  } finally {
    await cleanUpWindow(win, {
      folders: [mail],
      tabs: [mailTab, homepageTab],
    });
  }

  // External link (_initialTab) overrides continue-where-left-off.
  win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  mailTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,mail", {
    skipAnimation: true,
  });
  mail = createFolderIn(win, [mailTab], { label: "mail" });
  const externalTab = BrowserTestUtils.addTab(
    win.gBrowser,
    "https://example.org/",
    { skipAnimation: true }
  );
  try {
    await runStartPage(win, {
      selectedTab: mailTab,
      collapseOnStartup: true,
      collapseFolders: [mail],
      initialTab: externalTab,
    });
    Assert.equal(
      win.gBrowser.selectedTab,
      externalTab,
      "The external link tab is selected on startup"
    );
    Assert.ok(
      mail.collapsed,
      "Starting from an external link leaves all folders collapsed"
    );
  } finally {
    await cleanUpWindow(win, {
      folders: [mail],
      tabs: [mailTab, externalTab],
    });
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_startup_glance_tab_expands_parent_folder_chain() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  const win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;

  const parentTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,p", {
    skipAnimation: true,
  });
  const childTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,c", {
    skipAnimation: true,
  });
  const otherTab = BrowserTestUtils.addTab(win.gBrowser, "data:text/html,o", {
    skipAnimation: true,
  });

  const parent = createFolderIn(win, [parentTab], { label: "parent" });
  const child = createFolderIn(win, [childTab], {
    label: "child",
    insertAfter: parentTab,
  });
  const other = createFolderIn(win, [otherTab], { label: "other" });

  try {
    win.gBrowser.selectedTab = childTab;
    await openGlanceOnTab(
      win,
      async glanceTab => {
        await runStartPage(win, {
          selectedTab: glanceTab,
          collapseOnStartup: true,
          collapseFolders: [child, parent, other],
        });

        Assert.equal(
          win.gBrowser.selectedTab,
          childTab,
          "Restoring a Glance tab selects its parent tab"
        );
        Assert.ok(
          !parent.collapsed,
          "The Glance parent's root folder is expanded"
        );
        Assert.ok(!child.collapsed, "The Glance parent's folder is expanded");
        Assert.ok(other.collapsed, "Unrelated folders stay collapsed");
      },
      false
    );
  } finally {
    await cleanUpWindow(win, {
      folders: [parent, child, other],
      tabs: [parentTab, childTab, otherTab],
    });
    await SpecialPowers.popPrefEnv();
  }
});

add_task(
  async function test_startup_multiple_spaces_with_separate_essentials() {
    await SpecialPowers.pushPrefEnv({
      set: [
        ["zen.folders.collapse-on-startup", true],
        ["zen.workspaces.continue-where-left-off", true],
        ["zen.workspaces.separate-essentials", true],
      ],
    });
    const win = await BrowserTestUtils.openNewBrowserWindow();
    await win.gZenWorkspaces.promiseInitialized;

    const space1 = win.gZenWorkspaces.getActiveWorkspace();
    const space2 = await win.gZenWorkspaces.createAndSaveWorkspace(
      "Space 2",
      undefined,
      false,
      1
    );

    // Put an essential tab and a folder into Space 1 so allStoredTabs has entries
    // ahead of Space 2's tabs.
    await win.gZenWorkspaces.changeWorkspaceWithID(space1.uuid);
    const essentialTab = BrowserTestUtils.addTab(
      win.gBrowser,
      "data:text/html,essential",
      { skipAnimation: true }
    );
    win.gZenPinnedTabManager.addToEssentials(essentialTab);
    const space1Tab = BrowserTestUtils.addTab(
      win.gBrowser,
      "data:text/html,s1",
      {
        skipAnimation: true,
      }
    );
    const space1Folder = createFolderIn(win, [space1Tab], {
      label: "space1-folder",
      workspaceId: space1.uuid,
    });

    // Switch to Space 2 (container 1) and create its folders.
    await win.gZenWorkspaces.changeWorkspaceWithID(space2.uuid);
    const gmailTab = BrowserTestUtils.addTab(
      win.gBrowser,
      "data:text/html,gmail",
      { skipAnimation: true, userContextId: 1 }
    );
    const otherTab = BrowserTestUtils.addTab(
      win.gBrowser,
      "data:text/html,other",
      { skipAnimation: true, userContextId: 1 }
    );
    const mail = createFolderIn(win, [gmailTab], {
      label: "mail",
      workspaceId: space2.uuid,
    });
    const other = createFolderIn(win, [otherTab], {
      label: "other",
      workspaceId: space2.uuid,
    });

    try {
      await runStartPage(win, {
        selectedTab: gmailTab,
        collapseOnStartup: true,
        collapseFolders: [space1Folder, mail, other],
      });

      Assert.equal(
        win.gBrowser.selectedTab,
        gmailTab,
        "The restored tab in the active space is selected"
      );
      Assert.ok(!mail.collapsed, "Only the restored tab's folder opens");
      Assert.ok(
        other.collapsed,
        "Other folders in the active space stay collapsed"
      );
      Assert.ok(
        space1Folder.collapsed,
        "Folders in inactive spaces stay collapsed"
      );
    } finally {
      await win.gZenWorkspaces.changeWorkspaceWithID(space1.uuid);
      await cleanUpWindow(win, {
        folders: [mail, other, space1Folder],
        tabs: [gmailTab, otherTab, space1Tab, essentialTab],
        spaces: [space2],
      });
      await SpecialPowers.popPrefEnv();
    }
  }
);

add_task(async function test_startup_multiple_windows() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.collapse-on-startup", true],
      ["zen.workspaces.continue-where-left-off", true],
    ],
  });
  const win1 = await BrowserTestUtils.openNewBrowserWindow();
  await win1.gZenWorkspaces.promiseInitialized;
  const win2 = await BrowserTestUtils.openNewBrowserWindow();
  await win2.gZenWorkspaces.promiseInitialized;

  const mailTab1 = BrowserTestUtils.addTab(
    win1.gBrowser,
    "data:text/html,mail",
    { skipAnimation: true }
  );
  const workTab1 = BrowserTestUtils.addTab(
    win1.gBrowser,
    "data:text/html,work",
    { skipAnimation: true }
  );
  const mail1 = createFolderIn(win1, [mailTab1], { label: "mail" });
  const work1 = createFolderIn(win1, [workTab1], { label: "work" });

  let mail2;
  let work2;
  let mailTab2;
  let workTab2;
  try {
    await TestUtils.waitForCondition(() => {
      mail2 = win2.document.getElementById(mail1.id);
      work2 = win2.document.getElementById(work1.id);
      mailTab2 = win2.document.getElementById(mailTab1.id);
      workTab2 = win2.document.getElementById(workTab1.id);
      return mail2 && work2 && mailTab2 && workTab2;
    }, "Folders and tabs are synced to the second window");

    await runStartPage(win1, {
      selectedTab: mailTab1,
      collapseOnStartup: true,
      collapseFolders: [mail1, work1],
    });
    await runStartPage(win2, {
      selectedTab: workTab2,
      collapseOnStartup: true,
      collapseFolders: [mail2, work2],
    });

    Assert.ok(!mail1.collapsed, "Window 1 expands its restored folder");
    Assert.ok(work1.collapsed, "Window 1 keeps its other folder collapsed");
    Assert.ok(mail2.collapsed, "Window 2 keeps Window 1's folder collapsed");
    Assert.ok(!work2.collapsed, "Window 2 expands its own restored folder");
  } finally {
    await cleanUpWindow(win1, {
      folders: [mail1, work1],
      tabs: [mailTab1, workTab1],
    });
    if (!win2.closed) {
      await BrowserTestUtils.closeWindow(win2);
    }
    await SpecialPowers.popPrefEnv();
  }
});
