/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const PAGE_URL = "https://example.com/some/long/path?with=a&long=query";

async function openUrlbar() {
  await SimpleTest.promiseFocus(window);
  EventUtils.synthesizeKey("l", { accelKey: true });
  await TestUtils.waitForCondition(
    () => gURLBar.hasAttribute("breakout-extend"),
    "The address bar opens"
  );
  Assert.equal(gURLBar.value, PAGE_URL, "The open bar shows the full URL");
}

async function checkDomainOnlyAfterClose(close) {
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager._hasSetSingleToolbar,
    "The default layout should be single-toolbar"
  );

  await BrowserTestUtils.withNewTab(PAGE_URL, async () => {
    Assert.equal(gURLBar.value, "example.com", "Only the domain is shown");

    await openUrlbar();
    close();
    await TestUtils.waitForCondition(
      () => !gURLBar.hasAttribute("breakout-extend"),
      "The address bar closes"
    );
    Assert.equal(
      gURLBar.value,
      "example.com",
      "Only the domain is shown again after closing the bar"
    );
  });
}

add_task(async function test_domain_only_after_escape() {
  await checkDomainOnlyAfterClose(() => EventUtils.synthesizeKey("KEY_Escape"));
});

add_task(async function test_domain_only_after_clicking_the_page() {
  await checkDomainOnlyAfterClose(() =>
    EventUtils.synthesizeMouse(gBrowser.selectedBrowser, 10, 10, {})
  );
});
