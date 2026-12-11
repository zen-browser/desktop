/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const TEST_URL = "https://example.com/";

function clipboardHasFlavor(flavor) {
  return Services.clipboard.hasDataMatchingFlavors(
    [flavor],
    Services.clipboard.kGlobalClipboard
  );
}

async function copyCurrentURL(browser) {
  await new Promise((resolve, reject) => {
    SimpleTest.waitForClipboard(
      browser.currentURI.displaySpec,
      () => gZenCommonActions.copyCurrentURLToClipboard(),
      resolve,
      () => {
        ok(false, "Clipboard copy failed");
        reject();
      }
    );
  });
}

add_task(async function test_copy_url_as_rich_link() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.copy-url-as-rich-link", true]],
  });
  await BrowserTestUtils.withNewTab(TEST_URL, async browser => {
    await copyCurrentURL(browser);
    ok(clipboardHasFlavor("text/html"), "Rich copy includes an HTML link");
  });
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_copy_url_as_plain_text() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.copy-url-as-rich-link", false]],
  });
  await BrowserTestUtils.withNewTab(TEST_URL, async browser => {
    await copyCurrentURL(browser);
    ok(!clipboardHasFlavor("text/html"), "Plain copy has no HTML link");
    ok(!clipboardHasFlavor("text/x-moz-url"), "Plain copy has no moz-url");
  });
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_copy_url_defaults_to_plain_text() {
  await BrowserTestUtils.withNewTab(TEST_URL, async browser => {
    await copyCurrentURL(browser);
    ok(!clipboardHasFlavor("text/html"), "Default copy has no HTML link");
  });
});
