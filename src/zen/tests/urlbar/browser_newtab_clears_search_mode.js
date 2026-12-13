/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

// Regression test for gh-17257: opening a new tab from an active Tabs
// search ("%" one-off) left the filter in place in the floating new-tab
// urlbar, so Enter did not navigate to the typed URL.

function inTabsSearchMode() {
  return (
    gURLBar.searchMode?.source == UrlbarShared.RESULT_SOURCE.TAB_SWITCH ||
    gURLBar.searchMode?.source == UrlbarShared.RESULT_SOURCE.TABS
  );
}

add_task(async function test_NewTab_Clears_Tabs_Search_Mode() {
  await SimpleTest.promiseFocus(window);
  await BrowserTestUtils.withNewTab("https://example.com", async function () {
    // Enter the one-off Tabs search the way the "%" filter does.
    gURLBar.searchMode = {
      source: UrlbarShared.RESULT_SOURCE.TAB_SWITCH,
      entry: "oneoff",
      isPreview: true,
    };
    ok(gURLBar.searchMode, "Tabs search mode is active");
    ok(inTabsSearchMode(), "The active mode is the Tabs one-off");

    const closeToken = {};
    const close = await UrlbarTestUtils.promisePopupOpen(window, () => {
      ok(
        gZenUIManager.handleNewTab(false, false, "tab", true, closeToken),
        "The floating new-tab urlbar opened",
      );
    }).then(() => gURLBar._zenHandleUrlbarClose);

    ok(gURLBar.hasAttribute("zen-newtab"), "New-tab session is installed");
    Assert.equal(
      gURLBar.searchMode,
      null,
      "Opening a new tab clears the leftover Tabs search mode",
    );

    const closed = BrowserTestUtils.waitForEvent(
      window,
      "ZenURLBarClosed",
      false,
      (event) => gZenUIManager.matchesCloseToken(closeToken, event),
    );
    close(true);
    await closed;
    await TestUtils.waitForCondition(
      () => !gURLBar.hasAttribute("zen-newtab") && !gURLBar.view.isOpen,
      "Waiting for the new-tab session to close",
    );
  });
});
