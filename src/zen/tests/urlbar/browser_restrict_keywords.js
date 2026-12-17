/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

// Typing "@history " and the other restrict keywords enters search mode.

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
  UrlbarTokenizer:
    "moz-src:///browser/components/urlbar/UrlbarTokenizer.sys.mjs",
});

UrlbarTestUtils.init(this);

const KEYWORD_TO_TOKEN = new Map([
  ["@bookmarks", UrlbarShared.RESTRICT_TOKENS.BOOKMARK],
  ["@tabs", UrlbarShared.RESTRICT_TOKENS.OPENPAGE],
  ["@history", UrlbarShared.RESTRICT_TOKENS.HISTORY],
  ["@actions", UrlbarShared.RESTRICT_TOKENS.ACTION],
  ["@spaces", UrlbarShared.RESTRICT_TOKENS.WORKSPACE],
]);

add_task(async function test_every_restrict_keyword_is_a_string() {
  let tokenToKeywords = await UrlbarTokenizer.getL10nRestrictKeywords();
  for (let [token, keywords] of tokenToKeywords) {
    Assert.greater(keywords.length, 0, `Token ${token} has keywords`);
    ok(
      keywords.every(keyword => typeof keyword == "string"),
      `Token ${token} only has string keywords`
    );
  }
});

add_task(async function test_typed_keyword_enters_search_mode() {
  for (let [keyword, token] of KEYWORD_TO_TOKEN) {
    info(`Typing "${keyword} "`);
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: `${keyword} `,
    });
    await UrlbarTestUtils.assertSearchMode(window, {
      ...gURLBar.searchModeForToken(token),
      entry: "typed",
      restrictType: "keyword",
    });
    await UrlbarTestUtils.exitSearchMode(window);
  }
  await UrlbarTestUtils.promisePopupClose(window);
});
