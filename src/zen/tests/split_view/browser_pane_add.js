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

async function withExtraTab(callback) {
  const extra = await addTabTo(gBrowser, getUrlForNthTab(9));
  try {
    await callback(extra);
  } finally {
    await BrowserTestUtils.removeTab(extra);
  }
}

add_task(async function test_Add_Pane_To_The_Right_Of_A_Pane() {
  await basicSplitNTabs(async tabs => {
    await withExtraTab(async extra => {
      ok(
        gZenViewSplitter.addPaneNextTo(extra, tabs[0], "right"),
        "The tab should have been added"
      );
      Assert.deepEqual(
        visualOrder(),
        [tabs[0], extra, tabs[1]],
        "The new pane should sit right of the pane it was dropped on"
      );
      Assert.deepEqual(
        [...tabs[0].group.tabs],
        visualOrder(),
        "The tab bar should show the same order"
      );
      is(extra.group, tabs[0].group, "The tab should be in the split group");
      is(gBrowser.selectedTab, extra, "The new pane should be selected");
      is(getView().tabs.length, 3, "The split should have three panes");
    });
  });
});

add_task(async function test_Add_Pane_To_The_Left_Of_A_Pane() {
  await basicSplitNTabs(async tabs => {
    await withExtraTab(async extra => {
      ok(gZenViewSplitter.addPaneNextTo(extra, tabs[0], "left"), "Added");
      Assert.deepEqual(
        visualOrder(),
        [extra, tabs[0], tabs[1]],
        "The new pane should sit left of the pane it was dropped on"
      );
      Assert.deepEqual([...tabs[0].group.tabs], visualOrder(), "Tab bar");
    });
  });
});

add_task(async function test_Add_Pane_After_The_Last_Pane() {
  await basicSplitNTabs(async tabs => {
    await withExtraTab(async extra => {
      ok(gZenViewSplitter.addPaneNextTo(extra, tabs[1], "right"), "Added");
      Assert.deepEqual(
        visualOrder(),
        [tabs[0], tabs[1], extra],
        "The new pane should come last"
      );
      Assert.deepEqual([...tabs[0].group.tabs], visualOrder(), "Tab bar");
    });
  });
});

add_task(async function test_Add_A_Third_And_Fourth_Pane() {
  await basicSplitNTabs(async tabs => {
    await withExtraTab(async third => {
      await withExtraTab(async fourth => {
        ok(gZenViewSplitter.addPaneNextTo(third, tabs[1], "left"), "Third");
        ok(gZenViewSplitter.addPaneNextTo(fourth, tabs[0], "left"), "Fourth");
        Assert.deepEqual(
          visualOrder(),
          [fourth, tabs[0], third, tabs[1]],
          "Each pane should land where it was dropped"
        );
        Assert.deepEqual([...tabs[0].group.tabs], visualOrder(), "Tab bar");
      });
    });
  });
});

add_task(async function test_Add_Pane_Is_Refused_When_The_Split_Is_Full() {
  await basicSplitNTabs(
    async tabs => {
      await withExtraTab(async extra => {
        is(getView().tabs.length, gZenViewSplitter.MAX_TABS, "Split is full");
        ok(
          !gZenViewSplitter.addPaneNextTo(extra, tabs[0], "right"),
          "A full split should not take another pane"
        );
        ok(!extra.group, "The tab should be left alone");
        is(getView().tabs.length, gZenViewSplitter.MAX_TABS, "No change");
      });
    },
    "grid",
    4
  );
});

add_task(async function test_Add_Pane_Is_Refused_For_Tabs_Already_In_A_Split() {
  await basicSplitNTabs(async tabs => {
    const before = visualOrder();
    ok(
      !gZenViewSplitter.addPaneNextTo(tabs[0], tabs[1], "right"),
      "A pane of the split can't be added to it again"
    );
    Assert.deepEqual(visualOrder(), before, "Nothing should move");

    await withExtraTab(async extra => {
      const other = await addTabTo(gBrowser, getUrlForNthTab(8));
      ok(
        !gZenViewSplitter.addPaneNextTo(extra, other, "right"),
        "The target has to be in a split"
      );
      await BrowserTestUtils.removeTab(other);
    });
  });
});

add_task(async function test_Adding_A_Pane_Ends_The_Zoom() {
  await basicSplitNTabs(async tabs => {
    await withExtraTab(async extra => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      ok(gZenViewSplitter.addPaneNextTo(extra, tabs[0], "right"), "Added");
      ok(
        !gZenViewSplitter.isPaneZoomed,
        "Adding a pane should leave the split un-zoomed, so it can be seen"
      );
    });
  });
});
