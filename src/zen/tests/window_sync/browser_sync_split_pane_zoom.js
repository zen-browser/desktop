/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_Pane_Zoom_Syncs_To_Other_Window() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const otherData = await splitAndWaitForMirror(win, tabs, "vsep");
    const otherGroup = win.gZenWindowSync.getItemFromWindow(
      win,
      tabs[0].group.id
    );
    gBrowser.selectedTab = tabs[0];
    ok(!otherData.zoomed, "The other window should not be zoomed initially");

    info("Zooming in");
    await runSyncAction(
      () => gZenViewSplitter.togglePaneZoom(),
      async () => {
        ok(otherData.zoomed, "The other window's split should be zoomed");
        ok(
          otherGroup.hasAttribute("zen-pane-zoomed"),
          "The other window's tab group should show the zoom indicator"
        );
      },
      "ZenSplitViewZoomChanged"
    );

    info("Zooming out");
    await runSyncAction(
      () => gZenViewSplitter.togglePaneZoom(),
      async () => {
        ok(!otherData.zoomed, "The other window's split should be unzoomed");
        ok(
          !otherGroup.hasAttribute("zen-pane-zoomed"),
          "The other window's indicator should go away"
        );
      },
      "ZenSplitViewZoomChanged"
    );
  });
});

add_task(async function test_Pane_Zoom_Sync_Shows_On_Displayed_Split() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    const otherData = await splitAndWaitForMirror(win, tabs, "vsep");
    gBrowser.selectedTab = tabs[0];

    // Show the split in the other window too.
    const otherTab = win.gZenWindowSync.getItemFromWindow(win, tabs[0].id);
    win.gBrowser.selectedTab = otherTab;
    await TestUtils.waitForCondition(
      () =>
        win.gZenViewSplitter._data[win.gZenViewSplitter.currentView] ===
        otherData,
      "the split is displayed in the other window"
    );

    await runSyncAction(
      () => gZenViewSplitter.togglePaneZoom(),
      async () => {
        ok(
          win.gBrowser.tabpanels.hasAttribute("zen-pane-zoomed"),
          "The displayed split in the other window should be zoomed"
        );
        ok(win.gZenViewSplitter.isPaneZoomed, "The other window is zoomed");
      },
      "ZenSplitViewZoomChanged"
    );
  });
});

add_task(async function test_Pane_Zoom_Sync_Does_Not_Echo_Back() {
  await withNewSyncedWindow(async win => {
    const tabs = await openMirroredTabs(win, 3);
    await splitAndWaitForMirror(win, tabs, "vsep");
    gBrowser.selectedTab = tabs[0];

    let events = 0;
    const onEvent = () => events++;
    window.addEventListener("ZenSplitViewZoomChanged", onEvent);
    win.addEventListener("ZenSplitViewZoomChanged", onEvent);
    await runSyncAction(
      () => gZenViewSplitter.togglePaneZoom(),
      async () => {},
      "ZenSplitViewZoomChanged"
    );
    await new Promise(resolve => setTimeout(resolve, 200));
    window.removeEventListener("ZenSplitViewZoomChanged", onEvent);
    win.removeEventListener("ZenSplitViewZoomChanged", onEvent);

    is(events, 1, "A synced zoom should not announce a new zoom change");
  });
});
