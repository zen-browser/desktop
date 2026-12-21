/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Expanding a glance before its opening animation had finished used to skip the
// cleanup of the parent tab, which stayed dimmed and scaled down.

add_setup(function () {
  // Testing mode makes the opening animation instant, which hides the race.
  const originalTestingEnabled = gZenUIManager.testingEnabled;
  gZenUIManager.testingEnabled = false;
  gReduceMotionOverride = false;
  registerCleanupFunction(() => {
    gZenUIManager.testingEnabled = originalTestingEnabled;
  });
});

add_task(async function test_Glance_Expand_While_Opening() {
  const parentTab = gBrowser.selectedTab;
  const parentContainer = parentTab.linkedBrowser.closest(
    ".browserSidebarContainer"
  );

  gZenGlanceManager.openGlance({
    url: "https://example.com",
    clientX: 10,
    clientY: 10,
    width: 100,
    height: 100,
    triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
  });
  const glanceTab = gBrowser.selectedTab;
  ok(
    glanceTab.hasAttribute("zen-glance-tab"),
    "The glance tab should be selected while opening"
  );
  ok(gZenGlanceManager.animatingOpen, "The glance should still be opening");

  await gZenGlanceManager.fullyOpenGlance();

  ok(
    !glanceTab.hasAttribute("zen-glance-tab"),
    "The glance should have been expanded into a regular tab"
  );
  Assert.equal(
    parentContainer.style.opacity,
    "",
    "The parent should not be left dimmed"
  );
  Assert.equal(
    parentContainer.style.transform,
    "",
    "The parent should not be left scaled down"
  );

  await BrowserTestUtils.removeTab(glanceTab);
});
