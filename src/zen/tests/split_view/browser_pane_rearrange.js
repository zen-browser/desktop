/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function getView() {
  return gZenViewSplitter._data[gZenViewSplitter.currentView];
}

function visualOrder() {
  const out = [];
  const walk = node =>
    node.children ? node.children.forEach(walk) : out.push(node.tab);
  walk(getView().layoutTree);
  return out;
}

function tabBarOrder(tab) {
  return [...tab.group.tabs];
}

// Drags a pane onto another one the way the rearrange view does, by calling
// its drag handlers: the layout is previewed while the pane is held over the
// target, and kept when it is dropped.
function dragPane(dragged, target, spot) {
  const container = dragged.linkedBrowser.closest(".browserSidebarContainer");
  gZenViewSplitter.onBrowserDragStart({
    target: container,
    dataTransfer: { setData() {}, setDragImage() {} },
  });
  const rect = target.linkedBrowser
    .closest(".browserSidebarContainer")
    .getBoundingClientRect();
  gZenViewSplitter.onBrowserDragOver({
    preventDefault() {},
    clientX:
      spot === "left"
        ? rect.left + rect.width * 0.1
        : rect.left + rect.width / 2,
    clientY: rect.top + rect.height / 2,
  });
  gZenViewSplitter.onBrowserDrop();
  gZenViewSplitter.onBrowserDragEnd({});
}

add_task(
  async function test_Rearranging_Panes_Updates_Tab_Bar_On_Center_Drop() {
    await basicSplitNTabs(
      async tabs => {
        Assert.deepEqual(
          tabBarOrder(tabs[0]),
          tabs,
          "Starts in creation order"
        );

        dragPane(tabs[0], tabs[2], "center");

        Assert.deepEqual(
          visualOrder(),
          [tabs[1], tabs[2], tabs[0]],
          "Dropping a pane on another one should put it in that place"
        );
        Assert.deepEqual(
          tabBarOrder(tabs[0]),
          visualOrder(),
          "The tab bar should follow the moved pane"
        );
        Assert.deepEqual(
          getView().tabs,
          visualOrder(),
          "The split's tab list should follow the moved pane"
        );
      },
      "vsep",
      3
    );
  }
);

add_task(async function test_Rearranging_Panes_Updates_Tab_Bar_On_Side_Drop() {
  await basicSplitNTabs(
    async tabs => {
      const before = visualOrder();
      dragPane(tabs[2], tabs[0], "left");

      const after = visualOrder();
      Assert.notDeepEqual(
        after,
        before,
        "Dropping a pane at the side of another should move it"
      );
      is(after.length, 3, "No pane should be lost or added");
      Assert.deepEqual(
        tabBarOrder(tabs[0]),
        after,
        "The tab bar should follow the moved pane"
      );
      Assert.deepEqual(
        getView().tabs,
        after,
        "The split's tab list should follow the moved pane"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Rearranging_Panes_Keeps_Tabs_In_The_Split() {
  await basicSplitNTabs(
    async tabs => {
      const group = tabs[0].group;
      dragPane(tabs[0], tabs[1], "center");
      for (const tab of tabs) {
        is(tab.group, group, "Rearranging should not evict a tab");
      }
      ok(
        group.hasAttribute("split-view-group"),
        "The group should still be a split view group"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Rearranging_A_Zoomed_Split_Keeps_The_Zoom() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      ok(gZenViewSplitter.isPaneZoomed, "The split is zoomed");
      dragPane(tabs[0], tabs[2], "center");
      Assert.deepEqual(
        tabBarOrder(tabs[0]),
        visualOrder(),
        "The tab bar should follow even if a drop happened while zoomed"
      );
    },
    "vsep",
    3
  );
});
