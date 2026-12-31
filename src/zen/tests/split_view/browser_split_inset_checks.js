/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_Basic_Split_View_Inset() {
  let viewsToCheck = [];
  await basicSplitNTabs(() => {
    viewsToCheck = document.querySelectorAll(
      '.browserSidebarContainer[zen-split="true"]'
    );
    ok(viewsToCheck.length, "There should be split views present");
    Assert.equal(
      viewsToCheck[0].style.inset,
      "0% 50% 0% 0%",
      "The split view should have correct inset style"
    );
    Assert.equal(
      viewsToCheck[1].style.inset,
      "0% 0% 0% 50%",
      "The second split view should have correct inset style"
    );
  });
  for (const view of viewsToCheck) {
    ok(!view.hasAttribute("zen-split-top"), "Unsplit panes lose their row");
    Assert.equal(
      view.style.inset,
      "",
      "The unsplit view should not have correct inset style"
    );
  }
});

add_task(async function test_Horizontal_Split_Inset() {
  await basicSplitNTabs(() => {
    const viewsToCheck = document.querySelectorAll(
      '.browserSidebarContainer[zen-split="true"]'
    );
    ok(viewsToCheck.length, "There should be split views present");
    Assert.equal(
      viewsToCheck[0].style.inset,
      "0% 50% 0% 0%",
      "The horizontal split view should have correct inset style"
    );
    Assert.equal(
      viewsToCheck[1].style.inset,
      "0% 0% 0% 50%",
      "The second horizontal split view should have correct inset style"
    );
  });
});

add_task(async function test_3_Splits_Grid_Inset() {
  await basicSplitNTabs(
    () => {
      const viewsToCheck = document.querySelectorAll(
        '.browserSidebarContainer[zen-split="true"]'
      );
      ok(viewsToCheck.length, "There should be split views present");
      Assert.equal(
        viewsToCheck[0].style.inset,
        "0% 50% 50% 0%",
        "The first split view should have correct inset style"
      );
      Assert.equal(
        viewsToCheck[1].style.inset,
        "50% 50% 0% 0%",
        "The second split view should have correct inset style"
      );
      Assert.equal(
        viewsToCheck[2].style.inset,
        "0% 0% 0% 50%",
        "The third split view should have correct inset style"
      );
    },
    "grid",
    3
  );
});

add_task(async function test_Rearranging_Two_Panes_Leaves_One_Splitter() {
  await basicSplitNTabs(() => {
    const splitters = () => [
      ...gZenViewSplitter.overlay.querySelectorAll(".zen-split-view-splitter"),
    ];
    Assert.deepEqual(
      splitters().map(splitter => splitter.getAttribute("orient")),
      ["vertical"],
      "Side by side panes have one vertical splitter"
    );

    const group = gZenViewSplitter._data[gZenViewSplitter.currentView];
    const [first, second] = group.layoutTree.children;
    gZenViewSplitter.removeNode(first);
    gZenViewSplitter.splitIntoNode(second, first, "top", 0.5);
    gZenViewSplitter.applyGridLayout(group.layoutTree);

    Assert.deepEqual(
      splitters().map(splitter => splitter.getAttribute("orient")),
      ["horizontal"],
      "Stacking them leaves only the horizontal splitter"
    );
  });
});

add_task(async function test_Toolbar_Overlap_Stops_At_The_Top_Row() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.hide-window-controls", true],
      ["zen.view.shift-down-site-on-hover", false],
    ],
  });
  try {
    await basicSplitNTabs(async ([top, bottom]) => {
      gBrowser.selectedTab = bottom;
      const [upper, lower] = [top, bottom].map(tab =>
        tab.linkedBrowser.closest(".browserContainer")
      );
      const before = getComputedStyle(lower).marginTop;
      gBrowser.tabpanels.setAttribute("has-toolbar-hovered", "true");
      try {
        for (const pane of [upper, lower]) {
          for (const animation of pane.getAnimations()) {
            if (animation.transitionProperty === "margin-top") {
              animation.finish();
            }
          }
        }
        Assert.less(
          parseFloat(getComputedStyle(upper).marginTop),
          0,
          "The toolbar overlaps the top pane"
        );
        Assert.equal(
          getComputedStyle(lower).marginTop,
          before,
          "The selected lower pane keeps its content in view"
        );
      } finally {
        gBrowser.tabpanels.removeAttribute("has-toolbar-hovered");
      }
    }, "hsep");
  } finally {
    await SpecialPowers.popPrefEnv();
  }
});
