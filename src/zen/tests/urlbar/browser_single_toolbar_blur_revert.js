/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const PAGE_URL = "https://example.com/";
const TYPED_VALUE = "zen blur revert test";

async function typeIntoUrlbar() {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    value: TYPED_VALUE,
    fireInputEvent: true,
  });
  Assert.equal(
    gURLBar.value,
    TYPED_VALUE,
    "The typed value is present while the address bar is focused"
  );
}

add_task(async function test_single_toolbar_reverts_typed_value_on_blur() {
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager._hasSetSingleToolbar,
    "The default layout should be single-toolbar"
  );

  await BrowserTestUtils.withNewTab(PAGE_URL, async () => {
    await typeIntoUrlbar();

    await UrlbarTestUtils.promisePopupClose(window, () => gURLBar.blur());
    await SimpleTest.promiseFocus(window);
    await new Promise(resolve => setTimeout(resolve));

    await TestUtils.waitForCondition(
      () => gURLBar.value !== TYPED_VALUE,
      "The address bar should revert away from the typed value on blur"
    );

    Assert.ok(
      gURLBar.value.includes("example.com"),
      `Reverted to the page URL (got "${gURLBar.value}")`
    );
    Assert.notEqual(
      gURLBar.value,
      TYPED_VALUE,
      "Single-toolbar blur did not retain the typed value"
    );
  });

  gURLBar.handleRevert();
});

add_task(async function test_switching_tabs_keeps_the_unsubmitted_value() {
  const otherTab = gBrowser.selectedTab;
  await BrowserTestUtils.withNewTab(PAGE_URL, async () => {
    const editedTab = gBrowser.selectedTab;
    await typeIntoUrlbar();
    await BrowserTestUtils.switchTab(gBrowser, otherTab);
    Assert.notEqual(
      gURLBar.value,
      TYPED_VALUE,
      "The other tab has its own address"
    );

    await BrowserTestUtils.switchTab(gBrowser, editedTab);
    Assert.equal(
      gURLBar.untrimmedValue,
      PAGE_URL,
      "The unfocused sidebar still identifies the loaded page"
    );
    document.getElementById("Browser:OpenLocation").doCommand();
    Assert.equal(
      gURLBar.value,
      TYPED_VALUE,
      "Refocusing the address bar restores the draft"
    );
    Assert.equal(
      gURLBar.getAttribute("pageproxystate"),
      "invalid",
      "The draft is not a loaded URL"
    );
    Assert.equal(gURLBar.selectionStart, 0, "Open Location selects the draft");
    Assert.equal(
      gURLBar.selectionEnd,
      TYPED_VALUE.length,
      "Selection reaches the end"
    );
    EventUtils.sendString("replacement");
    Assert.equal(gURLBar.value, "replacement", "Typing replaces the selection");
    await UrlbarTestUtils.promisePopupClose(window, () => gURLBar.blur());
  });
});

add_task(async function test_new_tab_input_keeps_the_original_draft() {
  await BrowserTestUtils.withNewTab(PAGE_URL, async () => {
    await typeIntoUrlbar();
    ok(
      gZenUIManager.handleNewTab(false, false, "tab", true),
      "Opened the new tab input"
    );
    EventUtils.sendString("another search");
    Assert.equal(gURLBar.value, "another search", "The new input is separate");

    EventUtils.synthesizeKey("KEY_Escape");
    await TestUtils.waitForCondition(
      () => !gURLBar.hasAttribute("zen-newtab") && !gURLBar.focused,
      "The new tab input closed and released focus"
    );
    // Like F6, focus the input without opening the results popup.
    gURLBar.focus();
    Assert.equal(gURLBar.value, TYPED_VALUE, "The original edit survives");
    Assert.equal(gURLBar.selectionStart, 0, "Focus selects the entire draft");
    Assert.equal(gURLBar.selectionEnd, TYPED_VALUE.length, "All text selected");
    gURLBar.blur();
    Assert.equal(
      gURLBar.untrimmedValue,
      PAGE_URL,
      "Blur restores the page URL"
    );
    Assert.equal(
      gURLBar.getAttribute("pageproxystate"),
      "valid",
      "The unfocused sidebar shows the loaded page"
    );
  });
});

add_task(async function test_navigation_invalidates_a_background_draft() {
  const otherTab = gBrowser.selectedTab;
  await BrowserTestUtils.withNewTab(PAGE_URL, async browser => {
    const editedTab = gBrowser.selectedTab;
    await typeIntoUrlbar();
    await BrowserTestUtils.switchTab(gBrowser, otherTab);
    await SpecialPowers.spawn(browser, [], () => {
      content.history.pushState(null, "", "#section");
    });
    await BrowserTestUtils.switchTab(gBrowser, editedTab);
    gURLBar.focus();
    Assert.equal(
      gURLBar.value,
      TYPED_VALUE,
      "A page changing its hash keeps the edit"
    );

    await BrowserTestUtils.switchTab(gBrowser, otherTab);
    const nextURL = PAGE_URL + "?next";
    const loaded = BrowserTestUtils.browserLoaded(browser, false, nextURL);
    BrowserTestUtils.startLoadingURIString(browser, nextURL);
    await loaded;
    await BrowserTestUtils.switchTab(gBrowser, editedTab);
    gURLBar.focus();
    Assert.equal(gURLBar.untrimmedValue, nextURL, "A new page drops the edit");
    gURLBar.blur();
  });
});

add_task(async function test_double_toolbar_keeps_typed_value_on_blur() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.use-single-toolbar", false]],
  });
  await TestUtils.waitForCondition(
    () => !gZenVerticalTabsManager._hasSetSingleToolbar,
    "The layout should switch to double-toolbar"
  );

  await BrowserTestUtils.withNewTab(PAGE_URL, async () => {
    await typeIntoUrlbar();

    await UrlbarTestUtils.promisePopupClose(window, () => gURLBar.blur());
    await SimpleTest.promiseFocus(window);

    Assert.equal(
      gURLBar.value,
      TYPED_VALUE,
      "Double-toolbar blur keeps the typed value (no forced revert)"
    );
  });

  gURLBar.handleRevert();
  await SpecialPowers.popPrefEnv();
});
