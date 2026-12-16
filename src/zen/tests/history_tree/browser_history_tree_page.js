/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_about_page_loads_privileged() {
  await BrowserTestUtils.withNewTab("about:historytree", async browser => {
    Assert.ok(
      !browser.isRemoteBrowser,
      "about:historytree loads in the parent"
    );
    await TestUtils.waitForCondition(
      () => browser.contentDocument.getElementById("ht-status"),
      "The page rendered"
    );
    Assert.ok(
      !browser.contentDocument.body.classList.contains("ht-demo"),
      "The page reads the real store, not the demo data"
    );
  });
});
