/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function containerOf(tab) {
  return tab.linkedBrowser.closest(".browserSidebarContainer");
}

function insetOf(tab) {
  return containerOf(tab).style.inset;
}

// The zoom CSS shows the pane that has "deck-selected" and hides the rest, so
// that class is what decides which pane is zoomed. (Whether a pane is hidden
// can't be read back from computed style.)
function isZoomTarget(tab) {
  return (
    gBrowser.tabpanels.hasAttribute("zen-pane-zoomed") &&
    containerOf(tab).classList.contains("deck-selected")
  );
}

function panelsWidth() {
  return gBrowser.tabpanels.getBoundingClientRect().width;
}

function widthOf(tab) {
  return containerOf(tab).getBoundingClientRect().width;
}

// A pane is "filling" the view once it takes up most of the panels' width.
async function waitForFilling(tab, filling = true) {
  await TestUtils.waitForCondition(
    () => widthOf(tab) > panelsWidth() * 0.9 === filling,
    `The pane should ${filling ? "" : "not "}fill the view`,
    50,
    200
  );
}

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

add_task(async function test_Pane_Zoom_Toggles_State_And_Indicator() {
  await basicSplitNTabs(
    async tabs => {
      const group = tabs[0].group;
      gBrowser.selectedTab = tabs[0];
      ok(!gZenViewSplitter.isPaneZoomed, "Should not be zoomed initially");
      ok(
        !group.hasAttribute("zen-pane-zoomed"),
        "The tab group should not show the zoom indicator initially"
      );

      gZenViewSplitter.togglePaneZoom();
      ok(gZenViewSplitter.isPaneZoomed, "Toggling once should zoom");
      ok(
        gBrowser.tabpanels.hasAttribute("zen-pane-zoomed"),
        "The panels should carry the zoomed attribute"
      );
      ok(
        group.hasAttribute("zen-pane-zoomed"),
        "The tab group should show the zoom indicator"
      );

      gZenViewSplitter.togglePaneZoom();
      ok(!gZenViewSplitter.isPaneZoomed, "Toggling again should unzoom");
      ok(
        !gBrowser.tabpanels.hasAttribute("zen-pane-zoomed"),
        "The panels should lose the zoomed attribute"
      );
      ok(
        !group.hasAttribute("zen-pane-zoomed"),
        "The tab group should lose the zoom indicator"
      );
    },
    "vsep",
    3
  );
});

// The zoom badge is drawn by CSS on the tab content of the selected tab, so
// look for the generated content there.
function hasZoomBadge(tab) {
  const content = getComputedStyle(
    tab.querySelector(".tab-content"),
    "::after"
  ).content;
  return content !== "none" && content !== "normal";
}

add_task(async function test_Pane_Zoom_Badge_Follows_The_Selected_Tab() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      ok(
        tabs.every(tab => !hasZoomBadge(tab)),
        "No tab should have the zoom badge before zooming"
      );

      gZenViewSplitter.togglePaneZoom();
      ok(hasZoomBadge(tabs[0]), "The selected tab should have the badge");
      ok(!hasZoomBadge(tabs[1]), "Other tabs should not have it");
      ok(!hasZoomBadge(tabs[2]), "Other tabs should not have it");

      for (const next of [tabs[1], tabs[2], tabs[0]]) {
        gBrowser.selectedTab = next;
        for (const tab of tabs) {
          is(
            hasZoomBadge(tab),
            tab === next,
            "The badge should be on the newly selected tab only"
          );
        }
      }

      gZenViewSplitter.togglePaneZoom();
      ok(
        tabs.every(tab => !hasZoomBadge(tab)),
        "The badge should be gone once zoomed out"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Badge_Not_On_The_Group_Edge() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      const groupContent = getComputedStyle(tabs[0].group, "::after").content;
      ok(
        groupContent === "none" || groupContent === "normal",
        "The tab group itself should no longer draw a badge"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Fills_The_View() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      const insetsBefore = tabs.map(insetOf);
      await waitForFilling(tabs[0], false);

      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0]);
      ok(isZoomTarget(tabs[0]), "The selected pane should be the zoomed one");
      ok(!isZoomTarget(tabs[1]), "Other panes should not be zoomed");
      ok(!isZoomTarget(tabs[2]), "Other panes should not be zoomed");

      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0], false);
      ok(
        !gBrowser.tabpanels.hasAttribute("zen-pane-zoomed"),
        "The panels should no longer be zoomed"
      );
      Assert.deepEqual(
        tabs.map(insetOf),
        insetsBefore,
        "Unzooming should restore the exact layout"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Follows_Selected_Pane() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0]);

      gBrowser.selectedTab = tabs[1];
      await waitForFilling(tabs[1]);
      ok(!isZoomTarget(tabs[0]), "The previously zoomed pane should be left");
      ok(isZoomTarget(tabs[1]), "The newly selected pane should be zoomed");
      ok(gZenViewSplitter.isPaneZoomed, "Should still be zoomed");

      gBrowser.selectedTab = tabs[2];
      await waitForFilling(tabs[2]);
      ok(isZoomTarget(tabs[2]), "The newly selected pane should be zoomed");
      ok(!isZoomTarget(tabs[1]), "The previous pane should be left");

      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[2], false);
    },
    "vsep",
    3
  );
});

// Zooming in or out animates for a moment; once that is over, panes should
// change instantly.
async function waitForZoomAnimationEnd() {
  await TestUtils.waitForCondition(
    () => !gBrowser.tabpanels.hasAttribute("zen-pane-zoom-animating"),
    "the zoom animation window should end"
  );
}

function runningTransitions(tab) {
  return containerOf(tab)
    .getAnimations()
    .filter(animation => animation instanceof CSSTransition);
}

async function waitForNoTransitions(tabs) {
  await TestUtils.waitForCondition(
    () => tabs.every(tab => !runningTransitions(tab).length),
    "the panes should have finished animating",
    50,
    200
  );
}

add_task(async function test_Pane_Zoom_In_And_Out_Are_Animated() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];

      gZenViewSplitter.togglePaneZoom();
      // Reading the animations forces a style update, so the transition that
      // zooming in starts shows up right away.
      ok(
        runningTransitions(tabs[0]).length,
        "Zooming in should animate the pane growing"
      );
      await waitForFilling(tabs[0]);
      await waitForNoTransitions(tabs);
      await waitForZoomAnimationEnd();
      ok(
        !gBrowser.tabpanels.hasAttribute("zen-pane-zoom-animating"),
        "The animation window should be closed once zoomed in"
      );

      gZenViewSplitter.togglePaneZoom();
      ok(
        runningTransitions(tabs[0]).length,
        "Zooming out should animate the pane shrinking"
      );
      await waitForFilling(tabs[0], false);
    },
    "vsep",
    3
  );
});

function browserSize(tab) {
  const { width, height } = tab.linkedBrowser.getBoundingClientRect();
  return { width, height };
}

function splitterDisplays() {
  return [
    ...gZenViewSplitter.overlay.querySelectorAll(".zen-split-view-splitter"),
  ].map(splitter => getComputedStyle(splitter).display);
}

add_task(async function test_Pane_Zoom_Hides_The_Splitters() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      const before = splitterDisplays();
      ok(before.length, "A split should have splitters to resize its panes");
      ok(
        before.every(display => display !== "none"),
        "The splitters should be there before zooming"
      );

      gZenViewSplitter.togglePaneZoom();
      Assert.deepEqual(
        splitterDisplays(),
        before.map(() => "none"),
        "The splitters should be hidden while zoomed, so they can't be dragged"
      );

      gZenViewSplitter.togglePaneZoom();
      Assert.deepEqual(
        splitterDisplays(),
        before,
        "The splitters should be back after zooming out"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Switching_Panes_Does_Not_Resize() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0]);
      await waitForNoTransitions(tabs);
      await waitForZoomAnimationEnd();

      // Every pane is already as big as the zoomed one, so landing on it
      // doesn't resize the page (which would reflow its content).
      for (const tab of tabs) {
        await waitForFilling(tab);
      }

      for (const next of [tabs[1], tabs[2], tabs[0]]) {
        const before = browserSize(next);
        gBrowser.selectedTab = next;
        await waitForFilling(next);
        Assert.deepEqual(
          browserSize(next),
          before,
          "The pane that gets zoomed should not change size"
        );

        const rect = next.linkedBrowser.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        );
        is(
          hit?.closest(".browserSidebarContainer"),
          containerOf(next),
          "The zoomed pane should be the one that gets the clicks"
        );
      }
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Switching_Panes_Is_Instant() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0]);
      await waitForNoTransitions(tabs);
      await waitForZoomAnimationEnd();

      for (const next of [tabs[1], tabs[2], tabs[0]]) {
        gBrowser.selectedTab = next;
        // Reading the animations forces a style update, so a transition that
        // was going to start for this change shows up right away.
        for (const tab of tabs) {
          Assert.deepEqual(
            runningTransitions(tab).map(t => t.transitionProperty),
            [],
            "Switching panes while zoomed should not animate any pane"
          );
        }
        // Give a late transition the time to show up.
        await new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
        for (const tab of tabs) {
          is(
            runningTransitions(tab).length,
            0,
            "No pane should start animating a frame later either"
          );
        }
        await waitForFilling(next);
      }
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Stays_Through_A_Move() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0]);

      gZenViewSplitter.movePane(1);

      ok(gZenViewSplitter.isPaneZoomed, "A move should not end the zoom");
      is(gBrowser.selectedTab, tabs[0], "The same pane stays selected");
      await waitForFilling(tabs[0]);
      ok(!isZoomTarget(tabs[1]), "Other panes should stay out of the zoom");
      Assert.deepEqual(
        visualOrder(),
        [tabs[1], tabs[0], tabs[2]],
        "The move should still happen while zoomed"
      );
      Assert.deepEqual(
        [...tabs[0].group.tabs],
        [tabs[1], tabs[0], tabs[2]],
        "The tab bar should show the new order while zoomed"
      );

      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0], false);
      // The re-arrangement is visible once the zoom is gone: the moved pane
      // sits in the middle slot and its neighbor took the first slot.
      const rects = visualOrder().map(
        tab => containerOf(tab).getBoundingClientRect().left
      );
      Assert.deepEqual(
        [...rects].sort((a, b) => a - b),
        rects,
        "Panes should be laid out left to right in the new order"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Stays_When_Switching_Away_And_Back() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      await waitForFilling(tabs[0]);

      const foreign = await addTabTo(gBrowser, getUrlForNthTab(99));
      await BrowserTestUtils.switchTab(gBrowser, foreign);
      is(gZenViewSplitter.currentView, -1, "The split should be inactive");
      ok(
        !gBrowser.tabpanels.hasAttribute("zen-pane-zoomed"),
        "A tab outside the split should not be zoomed"
      );
      ok(
        tabs[0].group.hasAttribute("zen-pane-zoomed"),
        "The tab group should keep showing the zoom indicator"
      );

      await BrowserTestUtils.switchTab(gBrowser, tabs[1]);
      ok(gZenViewSplitter.isPaneZoomed, "Coming back should be zoomed");
      await waitForFilling(tabs[1]);
      await BrowserTestUtils.removeTab(foreign);
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Is_Not_Saved_In_The_Session() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      const saved = JSON.stringify(gZenViewSplitter.storeDataForSessionStore());
      ok(!/zoom/i.test(saved), "The saved split should not mention zoom");
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Ends_When_A_Pane_Is_Removed() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      const group = tabs[0].group;

      gZenViewSplitter.removeTabFromGroup(tabs[2]);
      ok(!gZenViewSplitter.isPaneZoomed, "Removing a pane should unzoom");
      ok(
        !group.hasAttribute("zen-pane-zoomed"),
        "The indicator should go away too"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Ends_When_Layout_Is_Reset() {
  await basicSplitNTabs(
    async tabs => {
      gBrowser.selectedTab = tabs[0];
      gZenViewSplitter.togglePaneZoom();
      gZenViewSplitter.toggleShortcut("hsep");
      ok(
        !gZenViewSplitter.isPaneZoomed,
        "Choosing a new layout should unzoom so it can be seen"
      );
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_Keeps_Tabs_In_The_Split() {
  await basicSplitNTabs(
    async tabs => {
      const group = tabs[0].group;
      gBrowser.selectedTab = tabs[1];
      gZenViewSplitter.togglePaneZoom();
      for (const tab of tabs) {
        is(tab.group, group, "Zooming should not take a tab out of the split");
      }
      is(group.tabs.length, 3, "No tabs should be added or lost");
      is(gZenViewSplitter._data.length, 1, "The split should still exist");
    },
    "vsep",
    3
  );
});

add_task(async function test_Pane_Zoom_NoOp_Outside_Split_View() {
  is(gZenViewSplitter.currentView, -1, "There should be no active split");
  gZenViewSplitter.togglePaneZoom();
  ok(!gZenViewSplitter.isPaneZoomed, "Nothing should be zoomed");
  ok(
    !gBrowser.tabpanels.hasAttribute("zen-pane-zoomed"),
    "The panels should not be zoomed"
  );
});
