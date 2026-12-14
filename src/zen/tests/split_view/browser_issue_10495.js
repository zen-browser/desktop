/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function dropPaneOnTab(tab, target, offset) {
  const container = tab.linkedBrowser.closest(".browserSidebarContainer");
  const dataTransfer = new DataTransfer();
  const rect = target.getBoundingClientRect();
  const options = {
    dataTransfer,
    bubbles: true,
    cancelable: true,
    screenX: target.screenX + rect.width / 2,
    screenY: target.screenY + rect.height * offset,
  };
  try {
    gZenViewSplitter.onBrowserDragStart({ target: container, dataTransfer });
    is(dataTransfer.getData("text/plain"), "", "No panel ID to search");
    target.dispatchEvent(new DragEvent("dragover", options));
    target.dispatchEvent(new DragEvent("drop", options));
  } finally {
    gZenViewSplitter.onBrowserDragEnd({ target: container, dataTransfer });
  }
}

add_task(async function test_drop_split_pane_on_tab() {
  const target = await addTabTo(gBrowser, getUrlForNthTab(3));
  try {
    await basicSplitNTabs(async ([tab]) => {
      const count = gBrowser.tabs.length;
      dropPaneOnTab(tab, target, 1 / 3);
      ok(!tab.splitView, "The dragged tab left the split");
      is(tab.nextElementSibling, target, "The tab moved before the target");
      is(gBrowser.tabs.length, count, "No new tab opened");
      is(
        target.linkedBrowser.currentURI.spec,
        getUrlForNthTab(3),
        "The drop preserved the target page"
      );
    });
  } finally {
    await BrowserTestUtils.removeTab(target);
  }
});

add_task(async function test_drop_pane_below_its_own_split() {
  await basicSplitNTabs(async ([tab]) => {
    const [first, second] = tab.group.tabs;
    dropPaneOnTab(first, second, 2 / 3);
    ok(!first.splitView && !second.splitView, "The split was dissolved");
    is(
      second.nextElementSibling,
      first,
      "The dragged pane moved below its sibling"
    );
  });
});
