/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_Pane_Move_Syncs_To_Other_Window() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const otherData = await splitAndWaitForMirror(win, tabs, "vsep");
    gBrowser.selectedTab = tabs[0];

    info("Moving the pane");
    await runSyncAction(
      () => gZenViewSplitter.movePane(1),
      async () => {
        const expected = [tabs[1].id, tabs[0].id, tabs[2].id];
        Assert.deepEqual(
          visualIds(otherData, win),
          expected,
          "The other window's layout should follow the move"
        );
        Assert.deepEqual(
          otherData.tabs.map(t => t.id),
          expected,
          "The other window's split tab list should follow the move"
        );
        const otherGroup = win.gZenWindowSync.getItemFromWindow(
          win,
          tabs[0].group.id
        );
        Assert.deepEqual(
          otherGroup.tabs.map(t => t.id),
          expected,
          "The other window's tab bar should follow the move"
        );
        ok(
          otherGroup.hasAttribute("split-view-group"),
          "The other window's group should still be a split group"
        );
      },
      "ZenSplitViewLayoutChanged"
    );
  });
});

add_task(async function test_Pane_Move_Sync_Keeps_Other_Window_Sizes() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const otherData = await splitAndWaitForMirror(win, tabs, "vsep");
    gBrowser.selectedTab = tabs[0];

    // Give the other window pane sizes of its own before the move.
    // (Its layout shape may differ from this window's, so don't assume one.)
    otherData.layoutTree.children.forEach(
      (child, i) => (child.sizeInParent = 20 + i * 10)
    );
    const sizesBefore = otherData.layoutTree.children.map(c => c.sizeInParent);
    const nodesBefore = [...otherData.layoutTree.children];

    await runSyncAction(
      () => gZenViewSplitter.movePane(1),
      async () => {
        Assert.deepEqual(
          otherData.layoutTree.children.map(c => c.sizeInParent),
          sizesBefore,
          "The other window should keep its own pane sizes"
        );
        Assert.deepEqual(
          otherData.layoutTree.children,
          nodesBefore,
          "The other window should reuse its layout nodes"
        );
      },
      "ZenSplitViewLayoutChanged"
    );
  });
});

add_task(async function test_Pane_Move_Syncs_Backward_In_Grid() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 4);
    const otherData = await splitAndWaitForMirror(win, tabs, "grid");
    gBrowser.selectedTab = tabs[3];

    await runSyncAction(
      () => gZenViewSplitter.movePane(-1),
      async () => {
        const expected = visualIds(
          gZenViewSplitter._data[gZenViewSplitter.currentView],
          window
        );
        Assert.deepEqual(
          expected,
          [tabs[0].id, tabs[1].id, tabs[3].id, tabs[2].id],
          "The source window should have moved the pane"
        );
        Assert.deepEqual(
          visualIds(otherData, win),
          expected,
          "The other window's grid should match the source window"
        );
      },
      "ZenSplitViewLayoutChanged"
    );
  });
});

add_task(async function test_Pane_Move_Sync_Does_Not_Echo_Back() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const otherData = await splitAndWaitForMirror(win, tabs, "vsep");
    gBrowser.selectedTab = tabs[0];

    let events = 0;
    const onEvent = () => events++;
    window.addEventListener("ZenSplitViewLayoutChanged", onEvent);
    win.addEventListener("ZenSplitViewLayoutChanged", onEvent);
    await runSyncAction(
      () => gZenViewSplitter.movePane(1),
      async () => {},
      "ZenSplitViewLayoutChanged"
    );
    // Give any echo a chance to show up.
    await new Promise(resolve => setTimeout(resolve, 200));
    window.removeEventListener("ZenSplitViewLayoutChanged", onEvent);
    win.removeEventListener("ZenSplitViewLayoutChanged", onEvent);

    is(events, 1, "Applying a synced layout should not announce a new move");
    Assert.deepEqual(
      visualIds(otherData, win),
      [tabs[1].id, tabs[0].id, tabs[2].id],
      "The other window should end up with the moved order"
    );
  });
});

add_task(async function test_Menu_Moved_Pane_Syncs_To_Other_Window() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const otherData = await splitAndWaitForMirror(win, tabs, "vsep");
    gBrowser.selectedTab = tabs[0];

    info("Moving a pane with the pane menu action");
    await runSyncAction(
      () =>
        gZenViewSplitter.moveSplitPane(
          tabs[0].linkedBrowser.closest(".browserSidebarContainer"),
          1
        ),
      async () => {
        const expected = [tabs[1].id, tabs[0].id, tabs[2].id];
        Assert.deepEqual(
          visualIds(otherData, win),
          expected,
          "The other window's layout should follow the move"
        );
        const otherGroup = win.gZenWindowSync.getItemFromWindow(
          win,
          tabs[0].group.id
        );
        Assert.deepEqual(
          otherGroup.tabs.map(t => t.id),
          expected,
          "The other window's tab bar should follow the move"
        );
      },
      "ZenSplitViewLayoutChanged"
    );
  });
});

add_task(async function test_Added_Pane_Syncs_To_Other_Window_In_Place() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const [first, second, third] = tabs;
    const otherData = await splitAndWaitForMirror(win, [first, second], "vsep");
    gBrowser.selectedTab = first;

    info("Adding a third pane at the left of the first one");
    await runSyncAction(
      () => gZenViewSplitter.addPaneNextTo(third, first, "left"),
      async () => {
        await TestUtils.waitForCondition(
          () => otherData.tabs.length === 3,
          "the other window to get the new pane"
        );
        const expected = [third.id, first.id, second.id];
        Assert.deepEqual(
          visualIds(otherData, win),
          expected,
          "The other window's layout should have the pane in place"
        );
        const otherGroup = win.gZenWindowSync.getItemFromWindow(
          win,
          first.group.id
        );
        Assert.deepEqual(
          otherGroup.tabs.map(t => t.id),
          expected,
          "The other window's tab bar should have the pane in place"
        );
      },
      "ZenSplitViewLayoutChanged"
    );
  });
});
