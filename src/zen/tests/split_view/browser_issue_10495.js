/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_drop_split_pane_on_tab() {
  const target = await addTabTo(gBrowser, getUrlForNthTab(3));
  try {
    await basicSplitNTabs(async ([tab]) => {
      const container = tab.linkedBrowser.closest(".browserSidebarContainer");
      const dataTransfer = new DataTransfer();
      const count = gBrowser.tabs.length;
      const rect = target.getBoundingClientRect();
      const options = {
        dataTransfer,
        bubbles: true,
        cancelable: true,
        screenX: target.screenX + rect.width / 2,
        screenY: target.screenY + rect.height / 3,
      };
      try {
        gZenViewSplitter.onBrowserDragStart({ target: container, dataTransfer });
        is(dataTransfer.getData("text/plain"), "", "No panel ID to search");
        target.dispatchEvent(new DragEvent("dragover", options));
        target.dispatchEvent(new DragEvent("drop", options));
        ok(!tab.splitView, "The dragged tab left the split");
        is(tab.nextElementSibling, target, "The tab moved before the target");
        is(gBrowser.tabs.length, count, "No new tab opened");
        is(
          target.linkedBrowser.currentURI.spec,
          getUrlForNthTab(3),
          "The drop preserved the target page"
        );
      } finally {
        gZenViewSplitter.onBrowserDragEnd({ target: container, dataTransfer });
      }
    });
  } finally {
    await BrowserTestUtils.removeTab(target);
  }
});
