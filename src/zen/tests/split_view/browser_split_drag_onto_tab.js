/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Drives the handlers behind dragging a tab onto the left or right side of
// another tab in the sidebar, which splits the two (or adds the tab to the
// split that the other tab is in).

const dnd = () => gBrowser.tabContainer.tabDragAndDrop;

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

function dragEvent(dragged, over, side) {
  dragged._dragData = { movingTabsSet: new Set([dragged]) };
  const rect = window.windowUtils.getBoundsWithoutFlushing(over);
  return {
    dataTransfer: {
      mozItemCount: 1,
      mozTypesAt: () => [TAB_DROP_TYPE],
      mozGetDataAt: () => dragged,
    },
    target: over,
    clientX:
      side === "left" ? rect.x + rect.width * 0.25 : rect.x + rect.width * 0.75,
    clientY: rect.top + rect.height / 2,
  };
}

// Holds the dragged tab over a side of a tab for long enough for the drop to
// be offered. Returns the event to drop with, or null if it wasn't offered.
async function hoverOver(dragged, over, side) {
  const event = dragEvent(dragged, over, side);
  dnd()._handle_tabDragOverToSplit(event);
  try {
    await TestUtils.waitForCondition(
      () => dnd()._splitDropReady,
      "the drop to be offered",
      20,
      25
    );
  } catch (e) {
    return null;
  }
  return event;
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.splitView.enable-drag-over-split", true],
      ["zen.splitView.drag-over-split-delayMC", 1],
    ],
  });
});

add_task(async function test_Drag_A_Tab_Onto_A_Free_Tab_Makes_A_Split() {
  const a = await addTabTo(gBrowser, getUrlForNthTab(1));
  const b = await addTabTo(gBrowser, getUrlForNthTab(2));
  try {
    const event = await hoverOver(b, a, "right");
    ok(event, "Dropping onto a free tab should be offered");
    ok(dnd()._handle_dropCreateSplit(event), "The drop should be handled");
    ok(a.group?.hasAttribute("split-view-group"), "The tabs should be split");
    is(b.group, a.group, "in the same group");
    Assert.deepEqual(
      visualOrder(),
      [a, b],
      "with the dropped tab on the right"
    );
  } finally {
    gZenViewSplitter.unsplitCurrentView?.();
    await BrowserTestUtils.removeTab(a);
    await BrowserTestUtils.removeTab(b);
  }
});

add_task(async function test_Drag_A_Third_Tab_Onto_A_Tab_Of_A_Split() {
  await basicSplitNTabs(async tabs => {
    const extra = await addTabTo(gBrowser, getUrlForNthTab(9));
    try {
      const event = await hoverOver(extra, tabs[0], "right");
      ok(event, "Dropping onto a tab of a split should be offered");
      ok(dnd()._handle_dropCreateSplit(event), "The drop should be handled");

      is(extra.group, tabs[0].group, "The tab should join the split");
      Assert.deepEqual(
        visualOrder(),
        [tabs[0], extra, tabs[1]],
        "next to the tab it was dropped on"
      );
      Assert.deepEqual(
        [...tabs[0].group.tabs],
        visualOrder(),
        "and the tab bar should show that order"
      );
      is(getView().tabs.length, 3, "The split should have three panes");
    } finally {
      await BrowserTestUtils.removeTab(extra);
    }
  });
});

add_task(async function test_Drag_A_Tab_Onto_The_Left_Of_A_Tab_Of_A_Split() {
  await basicSplitNTabs(async tabs => {
    const extra = await addTabTo(gBrowser, getUrlForNthTab(9));
    try {
      const event = await hoverOver(extra, tabs[0], "left");
      ok(event, "The drop should be offered");
      ok(dnd()._handle_dropCreateSplit(event), "and handled");
      Assert.deepEqual(
        visualOrder(),
        [extra, tabs[0], tabs[1]],
        "The tab should go in front of the tab it was dropped on"
      );
    } finally {
      await BrowserTestUtils.removeTab(extra);
    }
  });
});

add_task(async function test_Drag_A_Fourth_Tab_Onto_A_Split() {
  await basicSplitNTabs(
    async tabs => {
      const extra = await addTabTo(gBrowser, getUrlForNthTab(9));
      try {
        // The split has three panes, so there is room for a fourth.
        const event = await hoverOver(extra, tabs[2], "right");
        ok(event, "A fourth tab should be accepted");
        dnd()._handle_dropCreateSplit(event);
        is(getView().tabs.length, 4, "The split should have four panes");
      } finally {
        await BrowserTestUtils.removeTab(extra);
      }
    },
    "vsep",
    3
  );
});

add_task(async function test_Drag_A_Tab_Onto_A_Full_Split_Is_Refused() {
  await basicSplitNTabs(
    async tabs => {
      const extra = await addTabTo(gBrowser, getUrlForNthTab(9));
      try {
        const event = await hoverOver(extra, tabs[0], "right");
        is(event, null, "A full split should not offer the drop");
        ok(!extra.group, "and the tab should be left alone");
      } finally {
        dnd()._clearDragOverSplit();
        await BrowserTestUtils.removeTab(extra);
      }
    },
    "grid",
    4
  );
});

add_task(
  async function test_Drag_A_Tab_Of_A_Split_Onto_Another_Split_Refused() {
    await basicSplitNTabs(async tabs => {
      await basicSplitNTabs(async others => {
        const event = await hoverOver(tabs[0], others[0], "right");
        is(
          event,
          null,
          "A tab that is in a split can't be dragged into another"
        );
        dnd()._clearDragOverSplit();
      });
    });
  }
);
