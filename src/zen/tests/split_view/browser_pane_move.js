/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function flattenSplitTree(node, order = []) {
  if (node.children) {
    node.children.forEach(child => flattenSplitTree(child, order));
  } else {
    order.push(node.tab);
  }
  return order;
}

function getView() {
  return gZenViewSplitter._data[gZenViewSplitter.currentView];
}

function getVisualOrder() {
  return flattenSplitTree(getView().layoutTree);
}

// The members of the split's tab group, in the order the tab bar shows them.
function getTabBarOrder(tab) {
  return [...tab.group.tabs];
}

function insetOf(tab) {
  return tab.linkedBrowser.closest(".browserSidebarContainer").style.inset;
}

add_task(async function test_Pane_Move_Forward() {
  await basicSplitNTabs(
    async tabs => {
      Assert.deepEqual(
        getVisualOrder(),
        tabs,
        "Visual order should match tab creation order"
      );

      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.movePane(1);

      Assert.deepEqual(
        getVisualOrder(),
        [tabs[1], tabs[0], tabs[2]],
        "Moving the first pane forward should swap it with its neighbor"
      );
      is(
        gBrowser.selectedTab,
        tabs[0],
        "The moved pane should remain selected"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Move_Backward() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[2];
      gZenViewSplitter.movePane(-1);

      Assert.deepEqual(
        getVisualOrder(),
        [tabs[0], tabs[2], tabs[1]],
        "Moving the last pane backward should swap it with its neighbor"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Move_Wraps_Around() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.movePane(-1);
      Assert.deepEqual(
        getVisualOrder(),
        [tabs[2], tabs[1], tabs[0]],
        "Moving the first pane backward should swap it with the last pane"
      );

      gZenViewSplitter.movePane(1);
      Assert.deepEqual(
        getVisualOrder(),
        tabs,
        "Moving forward again should restore the original order"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Move_Rotates_Through_All_Positions() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      const seen = new Set();
      for (let i = 0; i < tabs.length; i++) {
        seen.add(getVisualOrder().indexOf(tabs[0]));
        gZenViewSplitter.movePane(1);
      }
      is(
        seen.size,
        tabs.length,
        "Repeated moves should carry a pane through every position"
      );
    },
    "hsep",
    3
  );
});

add_task(async function test_Pane_Move_Nested_Grid_Preserves_Structure() {
  await basicSplitNTabs(
    async tabs => {
      const view = getView();
      const rootChildrenBefore = view.layoutTree.children.length;
      const insetsBefore = new Map(tabs.map(tab => [tab, insetOf(tab)]));

      // In a 3-tab grid the visual order is [0, 1] in a column plus [2].
      // Moving the last pane forward wraps it to the front.
      gBrowser.selectedTab = tabs[2];
      gZenViewSplitter.movePane(1);

      is(
        getVisualOrder()[0],
        tabs[2],
        "In a nested grid the move should walk the visual order"
      );
      is(
        view.layoutTree.children.length,
        rootChildrenBefore,
        "The tree structure should be unchanged by a pane move"
      );
      is(
        insetOf(tabs[2]),
        insetsBefore.get(tabs[0]),
        "The moved pane should take over the neighbor's old size"
      );
      is(
        insetOf(tabs[0]),
        insetsBefore.get(tabs[2]),
        "The neighbor should take over the moved pane's old size"
      );
      is(
        insetOf(tabs[1]),
        insetsBefore.get(tabs[1]),
        "The untouched pane should keep its size"
      );
    },
    "grid",
    3
  );
});

add_task(async function test_Pane_Move_Updates_Tab_Bar_Order() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      Assert.deepEqual(
        getTabBarOrder(tabs[0]),
        getVisualOrder(),
        "The tab bar and the layout should start in the same order"
      );

      gZenViewSplitter.movePane(1);

      Assert.deepEqual(
        getTabBarOrder(tabs[0]),
        getVisualOrder(),
        "The tab bar order should follow the rearranged panes"
      );
      Assert.deepEqual(
        getView().tabs,
        getVisualOrder(),
        "The split's tab list should follow the rearranged panes"
      );
      Assert.deepEqual(
        getTabBarOrder(tabs[0]),
        [tabs[1], tabs[0], tabs[2]],
        "The tab bar should show the new order"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Move_Tab_Bar_Order_In_Nested_Grid() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[1];
      gZenViewSplitter.movePane(1);
      Assert.deepEqual(
        getTabBarOrder(tabs[0]),
        getVisualOrder(),
        "The tab bar should match the layout in a nested grid"
      );
    },
    "grid",
    4
  );
});

add_task(async function test_Pane_Move_Keeps_Tabs_In_The_Split() {
  await basicSplitNTabs(
    async tabs => {
      const group = tabs[0].group;
      gBrowser.selectedTab = tabs[1];
      gZenViewSplitter.movePane(1);
      for (const tab of tabs) {
        is(
          tab.group,
          group,
          "A pane move should not evict a tab from the split"
        );
      }
      ok(
        group.hasAttribute("split-view-group"),
        "The tab group should still be a split view group"
      );
      is(group.tabs.length, tabs.length, "No tabs should be added or lost");
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Menu_Move_Updates_Tab_Bar_Order() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.moveSplitPane(
        tabs[0].linkedBrowser.closest(".browserSidebarContainer"),
        1
      );

      Assert.deepEqual(
        getVisualOrder(),
        [tabs[1], tabs[0], tabs[2]],
        "The pane menu should move the pane after its neighbor"
      );
      Assert.deepEqual(
        getTabBarOrder(tabs[0]),
        getVisualOrder(),
        "The tab bar should follow the pane menu move"
      );
      Assert.deepEqual(
        getView().tabs,
        getVisualOrder(),
        "The split's tab list should follow the pane menu move"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Move_Survives_Serialization() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.movePane(1);
      const [saved] = gZenViewSplitter.storeDataForSessionStore();
      const savedLeaves = [];
      const walk = node =>
        node.children
          ? node.children.forEach(walk)
          : savedLeaves.push(node.tabId);
      walk(saved.layoutTree);
      Assert.deepEqual(
        savedLeaves,
        getVisualOrder().map(tab => tab.id),
        "The moved order should be what gets saved to the session"
      );
      Assert.deepEqual(
        saved.tabs,
        getVisualOrder().map(tab => tab.id),
        "The saved tab list should follow the moved order"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Move_NoOp_Outside_Split_View() {
  is(gZenViewSplitter.currentView, -1, "There should be no active split view");
  gZenViewSplitter.movePane(1);
  is(
    gZenViewSplitter.currentView,
    -1,
    "Moving panes outside a split view should do nothing"
  );
});

add_task(async function test_Pane_Move_NoOp_When_Foreign_Tab_Selected() {
  await basicSplitNTabs(
    async tabs => {
      const orderBefore = getVisualOrder();
      const newTab = await addTabTo(gBrowser, getUrlForNthTab(99));
      await BrowserTestUtils.switchTab(gBrowser, newTab);

      gZenViewSplitter.movePane(1);
      is(
        gZenViewSplitter.currentView,
        -1,
        "The split view should stay inactive while a foreign tab is selected"
      );

      await BrowserTestUtils.switchTab(gBrowser, tabs[0]);
      Assert.deepEqual(
        getVisualOrder(),
        orderBefore,
        "Nothing should move while a foreign tab was selected"
      );
      await BrowserTestUtils.removeTab(newTab);
    },
    "vsep",
    3
  );
});
