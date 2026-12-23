/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_split_drag_over_feedback() {
  const delayMs = 200;
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.splitView.enable-drag-over-split", true],
      ["zen.splitView.drag-over-split-delayMC", delayMs],
      ["zen.splitView.drag-over-split-threshold", 40],
    ],
  });

  const [tab1, tab2] = await Promise.all([
    addTabTo(gBrowser, getUrlForNthTab(1)),
    addTabTo(gBrowser, getUrlForNthTab(2)),
  ]);
  const dnd = gBrowser.tabContainer.tabDragAndDrop;
  tab1._dragData = { movingTabsSet: new Set([tab1]) };

  const fireDragOver = (target, xRatio, yRatio) => {
    const rect = window.windowUtils.getBoundsWithoutFlushing(target);
    const dataTransfer = {
      mozItemCount: 1,
      mozTypesAt: () => [TAB_DROP_TYPE],
      mozGetDataAt: () => tab1,
    };
    dnd._handle_tabDragOverToSplit({
      target,
      clientX: rect.x + rect.width * xRatio,
      clientY: rect.top + rect.height * yRatio,
      dataTransfer,
    });
  };

  // Slots that are collapsing (animating out) stay in the DOM briefly; ignore them.
  const openSlot = () =>
    tab2.querySelector(":scope > zen-split-fake-tab:not([closing])");
  const tabStack = tab2.querySelector(":scope > .tab-stack");

  try {
    fireDragOver(tab2, 0.25, 0.5);
    Assert.equal(
      tab2.getAttribute("zen-split-dragover"),
      "left",
      "Left hover state is applied immediately"
    );
    Assert.equal(
      openSlot()?.nextElementSibling,
      tabStack,
      "Split slot opens immediately on the left side"
    );
    ok(!dnd._splitDropReady, "Split drop is not ready before the delay ends");

    fireDragOver(tab2, 0.75, 0.5);
    Assert.equal(
      tab2.getAttribute("zen-split-dragover"),
      "right",
      "Switching sides updates the hover state immediately"
    );
    Assert.equal(
      openSlot()?.previousElementSibling,
      tabStack,
      "Split slot moves to the right side"
    );
    Assert.equal(
      tab2.querySelectorAll(":scope > zen-split-fake-tab:not([closing])")
        .length,
      1,
      "Only one slot is open at a time"
    );

    fireDragOver(tab2, 0.75, 0.1);
    ok(
      !tab2.hasAttribute("zen-split-dragover"),
      "Moving into the edge zone clears the hover state"
    );
    ok(!openSlot(), "Moving into the edge zone closes the split slot");

    fireDragOver(tab2, 0.25, 0.5);
    Assert.equal(tab2.getAttribute("zen-split-dragover"), "left");
    await TestUtils.waitForCondition(
      () => dnd._splitDropReady,
      "Split drop becomes ready after the delay"
    );
    Assert.equal(
      openSlot()?.nextElementSibling,
      tabStack,
      "The same left slot stays open once the split drop is ready"
    );
    ok(
      !tab2.hasAttribute("zen-split-dragover"),
      "Pending hover attribute is removed once the split drop is ready"
    );

    fireDragOver(tab2, 0.25, 0.5);
    ok(
      !tab2.hasAttribute("zen-split-dragover"),
      "Subsequent dragover ticks do not re-apply pending feedback while ready"
    );
    ok(dnd._splitDropReady, "Split drop stays ready on the same side");

    dnd._clearDragOverSplit();
    ok(!openSlot(), "Fake split tab is removed");
    ok(!tab2.hasAttribute("zen-split-dragover"), "No stale dragover attribute");
    await TestUtils.waitForCondition(
      () => !tab2.querySelector("zen-split-fake-tab"),
      "Collapsing slots are removed once their animation ends"
    );
  } finally {
    dnd._clearDragOverSplit();
    delete tab1._dragData;
    BrowserTestUtils.removeTab(tab1);
    BrowserTestUtils.removeTab(tab2);
    await SpecialPowers.popPrefEnv();
  }
});
