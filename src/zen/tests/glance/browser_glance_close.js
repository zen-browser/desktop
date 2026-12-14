/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_Glance_Basic_Close() {
  const currentTab = gBrowser.selectedTab;
  await openGlanceOnTab(async glanceTab => {
    ok(
      currentTab.hasAttribute("glance-id"),
      "The glance tab should have the zen-glance-tab attribute"
    );
    await BrowserTestUtils.removeTab(glanceTab);
    await new Promise(resolve => {
      /* eslint-disable mozilla/no-arbitrary-setTimeout */
      setTimeout(() => {
        resolve();
      }, 1000);
    });
    ok(
      !currentTab.hasAttribute("glance-id"),
      "The glance tab should not have the zen-glance-tab attribute"
    );
    await BrowserTestUtils.removeTab(glanceTab);
  }, false);
});

add_task(async function test_close_glance_parents() {
  const keep = gBrowser.selectedTab;
  const newParent = () =>
    BrowserTestUtils.openNewForegroundTab(gBrowser, "about:blank");
  const open = () => openGlanceOnTab(tab => ok(tab, "Glance opened"), false);
  const modes = ["sequential", "overlapping", "bulk", "opening", "closing"];
  for (const mode of modes) {
    const first = await newParent();
    await open();
    const second = await newParent();
    const opening = open();
    const firstBrowser = first.glanceTab.linkedBrowser;
    const secondBrowser = second.glanceTab.linkedBrowser;
    if (mode !== "opening") {
      await opening;
    }

    if (mode === "sequential" || mode === "overlapping") {
      await BrowserTestUtils.switchTab(gBrowser, keep);
      gBrowser.removeTab(first);
      if (mode === "sequential") {
        await TestUtils.waitForCondition(
          () => !gZenGlanceManager.closingGlance && !firstBrowser.isConnected,
          "The first glance finished closing"
        );
        ok(secondBrowser.isConnected, "The second glance is still open");
      }
      gBrowser.removeTab(second);
    } else {
      if (mode === "closing") {
        gBrowser.removeTab(second);
      }
      if (mode !== "bulk") {
        ok(gZenGlanceManager._animating, `Close other tabs during ${mode}`);
      }
      gBrowser.removeAllTabsBut(keep, { skipWarnAboutClosingTabs: true });
      await opening;
    }

    const nodes = [first, second, firstBrowser, secondBrowser];
    await TestUtils.waitForCondition(
      () => nodes.every(node => !node.isConnected),
      `${mode}: both parents and their glances closed`
    );
    ok(!gZenGlanceManager._animating, `${mode}: animation finished`);
    Assert.equal(gBrowser.selectedTab, keep, `${mode}: kept tab is selected`);
  }
});
