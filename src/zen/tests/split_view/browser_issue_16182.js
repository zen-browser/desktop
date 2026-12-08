/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// The unload button only shows in the expanded sidebar, and the test window
// can start with it collapsed. Toggling the pref applies the layout again.
add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.sidebar-expanded", false]],
  });
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(
    () => document.documentElement.hasAttribute("zen-sidebar-expanded"),
    "The sidebar should be expanded"
  );
});

add_task(async function test_Pinned_Split_Group_Shows_One_Unload_Button() {
  await basicSplitNTabs(async tabs => {
    const group = tabs[0].group;
    const button = group.querySelector(
      ".tab-group-label-container > .tab-reset-button"
    );
    ok(button, "The split group owns one unload button");
    const container = group.querySelector(".tab-group-container");
    EventUtils.synthesizeMouseAtCenter(container, { type: "mousemove" });
    await TestUtils.waitForCondition(
      () => group.matches(":hover"),
      "The split group should be hovered"
    );
    Assert.equal(
      window.getComputedStyle(button).display,
      "none",
      "An unpinned split has nothing to unload"
    );

    const pinEvent = BrowserTestUtils.waitForEvent(tabs[0], "TabPinned");
    gBrowser.pinTab(tabs[0]);
    await pinEvent;
    EventUtils.synthesizeMouseAtCenter(container, { type: "mousemove" });
    await TestUtils.waitForCondition(
      () => group.matches(":hover"),
      "The pinned split group should be hovered"
    );
    for (const tab of tabs) {
      ok(
        tab.pinned && !tab.hasAttribute("pending"),
        "Tab is pinned and loaded"
      );
      Assert.equal(
        window.getComputedStyle(tab.querySelector(".tab-reset-button")).display,
        "none",
        "The tabs inside the split keep their own unload buttons hidden"
      );
    }
    await TestUtils.waitForCondition(
      () => window.getComputedStyle(button).display === "flex",
      "The unload button shows while hovering the pinned split group"
    );

    EventUtils.synthesizeMouseAtCenter(button, {});
    await TestUtils.waitForCondition(
      () => tabs.every(tab => tab.hasAttribute("pending")),
      "Clicking the unload button unloads every tab in the split"
    );
    Assert.equal(
      window.getComputedStyle(button).display,
      "none",
      "The unload button hides once the split is unloaded"
    );

    EventUtils.synthesizeMouseAtCenter(gBrowser.tabpanels, {
      type: "mousemove",
    });
  });
});
