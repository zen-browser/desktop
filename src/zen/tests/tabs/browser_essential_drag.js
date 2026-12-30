/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function hitsTab(tab) {
  const { x, y, width, height } = tab.getBoundingClientRect();
  return tab.contains(document.elementFromPoint(x + width / 2, y + height / 2));
}

async function addEssential() {
  const tab = BrowserTestUtils.addTab(gBrowser, "about:blank", {
    skipAnimation: true,
  });
  registerCleanupFunction(() => BrowserTestUtils.removeTab(tab));
  gZenPinnedTabManager.addToEssentials(tab);
  await TestUtils.waitForCondition(
    () => hitsTab(tab),
    "The Essential is clickable"
  );
  return tab;
}

function startDrag(tab) {
  const dataTransfer = new DataTransfer();
  dataTransfer.dropEffect = "move";
  gBrowser.tabContainer.tabDragAndDrop.startTabDrag(
    new DragEvent("dragstart", { dataTransfer }),
    tab
  );
  ok(!hitsTab(tab), "The source tile is hidden during the drag");
  return dataTransfer;
}

function interruptDrag() {
  // A new primary press tells Firefox the previous drag ended without dragend.
  window.dispatchEvent(new MouseEvent("mousedown", { button: 0 }));
  window.dispatchEvent(new MouseEvent("mouseup", { button: 0 }));
}

add_task(async function test_interrupted_drag() {
  const tab = await addEssential();
  const strip = gBrowser.tabContainer;
  const previous = gBrowser.selectedTab;
  startDrag(tab);
  const [image] = strip.tabDragAndDrop.originalDragImageArgs;
  ok(strip.contains(image), "The drag image is in the strip");
  ok(strip.hasAttribute("movingtab"), "The drag started");

  gBrowser.selectedTab = previous;
  interruptDrag();

  ok(!strip.hasAttribute("movingtab"), "Firefox recovered the tab strip");
  ok(hitsTab(tab), "The Essential is clickable again");
  ok(!image.isConnected, "The drag image was removed");
});

add_task(async function test_drop_in_place_without_dragend() {
  const tab = await addEssential();
  const dataTransfer = startDrag(tab);
  tab.parentElement.dispatchEvent(
    new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer })
  );
  ok(hitsTab(tab), "A tile dropped in place needs no landing animation");
});

add_task(async function test_next_drag_during_landing() {
  const first = await addEssential();
  const second = await addEssential();
  gBrowser.tabContainer.tabDragAndDrop._landDragImageOnElements([first]);
  ok(!hitsTab(first), "The first tile is hidden for landing");

  startDrag(second);
  ok(hitsTab(first), "Starting a new drag restores the previous tile");
  interruptDrag();
});
