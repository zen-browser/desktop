/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["ui.prefersReducedMotion", 0]],
  });
  const { profilingEnabled } = gZenUIManager;
  gZenUIManager.profilingEnabled = true;
  registerCleanupFunction(() => {
    gZenUIManager.profilingEnabled = profilingEnabled;
  });
});

add_task(async function test_Tab_Closed_Right_After_Opening_Is_Removed() {
  const tab = gBrowser.addTrustedTab("about:blank");
  const closed = BrowserTestUtils.waitForEvent(
    gBrowser.tabContainer,
    "TabClose"
  );
  gBrowser.removeTab(tab, { animate: true });
  await closed;
  ok(tab.closing, "The tab is closing");

  await TestUtils.waitForCondition(
    () => !tab.isConnected,
    "The tab leaves the strip"
  );
  ok(!gBrowser._removingTabs.has(tab), "The tab finished being removed");
});

add_task(async function test_Close_Finishes_When_Animation_Is_Taken_Over() {
  const tab = gBrowser.addTrustedTab("about:blank");
  await new Promise(resolve => requestAnimationFrame(resolve));
  await new Promise(resolve => setTimeout(resolve, 300));

  gBrowser.removeTab(tab, { animate: true });
  gZenUIManager.motion.animate(tab, { opacity: [0, 1] }, { duration: 0.1 });

  await TestUtils.waitForCondition(
    () => !tab.isConnected,
    "The tab leaves the strip"
  );
  ok(!gBrowser._removingTabs.has(tab), "The tab finished being removed");
});
