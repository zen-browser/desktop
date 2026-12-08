/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function inSplit(tab) {
  return !!tab.group?.hasAttribute("split-view-group");
}

add_task(async function test_Eject_Pane_Takes_One_Pane_Out_Of_The_Split() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[1];
      ok(
        gZenViewSplitter.ejectSelectedPane(),
        "A pane should have been ejected"
      );

      ok(!inSplit(tabs[1]), "The ejected pane should be its own tab again");
      ok(tabs[1].isConnected && !tabs[1].closing, "and the tab should remain");
      is(gBrowser.selectedTab, tabs[1], "and should be the selected tab");

      ok(inSplit(tabs[0]), "The other panes should stay in the split");
      ok(inSplit(tabs[2]), "The other panes should stay in the split");
      is(gZenViewSplitter._data.length, 1, "The split should still exist");
      Assert.deepEqual(
        gZenViewSplitter._data[0].tabs,
        [tabs[0], tabs[2]],
        "The split should keep the remaining panes in order"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Eject_Pane_From_Two_Panes_Ends_The_Split() {
  await basicSplitNTabs(async tabs => {
    gBrowser.selectedTab = tabs[0];
    ok(gZenViewSplitter.ejectSelectedPane(), "A pane should have been ejected");

    ok(!inSplit(tabs[0]), "The ejected pane should be its own tab");
    ok(!inSplit(tabs[1]), "A split of one pane is no split");
    is(gZenViewSplitter._data.length, 0, "The split should be gone");
    is(gBrowser.selectedTab, tabs[0], "The ejected pane should be selected");
  });
});

add_task(async function test_Eject_Pane_Keeps_The_Rest_Of_The_Split_Usable() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[2];
      gZenViewSplitter.ejectSelectedPane();

      await BrowserTestUtils.switchTab(gBrowser, tabs[0]);
      is(
        gZenViewSplitter.currentView,
        0,
        "Selecting a remaining pane should show the split again"
      );
      Assert.deepEqual(
        [...tabs[0].group.tabs],
        [tabs[0], tabs[1]],
        "The tab bar should list the remaining panes"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Eject_Pane_While_Zoomed() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[1];
      gZenViewSplitter.togglePaneZoom();
      ok(gZenViewSplitter.isPaneZoomed, "The split is zoomed");

      gZenViewSplitter.ejectSelectedPane();
      ok(!inSplit(tabs[1]), "The zoomed pane should have been ejected");

      await BrowserTestUtils.switchTab(gBrowser, tabs[0]);
      ok(
        !gZenViewSplitter.isPaneZoomed,
        "The rest of the split should not be left zoomed"
      );
      ok(
        !tabs[0].group.hasAttribute("zen-pane-zoomed"),
        "and the group should not show the zoom badge"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Eject_Pane_Does_Nothing_Outside_A_Split() {
  is(gZenViewSplitter.currentView, -1, "There is no active split");
  ok(!gZenViewSplitter.ejectSelectedPane(), "Nothing should be ejected");
});

add_task(async function test_Eject_Pane_Does_Nothing_In_The_Rearrange_View() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.enableTabRearrangeView();
      try {
        ok(
          !gZenViewSplitter.ejectSelectedPane(),
          "Nothing should be ejected while rearranging"
        );
        ok(inSplit(tabs[0]), "The pane should stay in the split");
      } finally {
        gZenViewSplitter.disableTabRearrangeView();
      }
    },
    "vsep",
    3
  );
});

add_task(async function test_Header_Button_Still_Ejects_A_Pane() {
  await basicSplitNTabs(
    async tabs => {
      const container = tabs[2].linkedBrowser.closest(
        ".browserSidebarContainer"
      );
      gZenViewSplitter.removeTabFromSplit({ shiftKey: false }, container);
      ok(!inSplit(tabs[2]), "The pane should be out of the split");
      is(gBrowser.selectedTab, tabs[2], "and selected");

      const other = tabs[1].linkedBrowser.closest(".browserSidebarContainer");
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.removeTabFromSplit({ shiftKey: true }, other);
      ok(!inSplit(tabs[1]), "The pane should be out of the split");
      isnot(
        gBrowser.selectedTab,
        tabs[1],
        "but not selected when shift was held"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Expand_Command_Ejects_The_Selected_Pane() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[1];
      document.getElementById("cmd_zenExpand").doCommand();
      ok(!inSplit(tabs[1]), "The expand command should eject the pane");
      is(gBrowser.selectedTab, tabs[1], "and select it");
      ok(inSplit(tabs[0]) && inSplit(tabs[2]), "The rest stays split");
    },
    "vsep",
    3
  );
});
