/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const TYPED_VALUE = "zen unsubmitted text 17373";

async function waitForUrlbarSettled() {
  // Zen closes and reverts the URL bar from nested zero-delay timeouts.
  for (let i = 0; i < 3; i++) {
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  await TestUtils.waitForTick();
}

async function clickTab(tab) {
  const selected = BrowserTestUtils.waitForEvent(
    gBrowser.tabContainer,
    "TabSelect"
  );
  EventUtils.synthesizeMouseAtCenter(tab, {});
  await selected;
  await waitForUrlbarSettled();
}

async function selectTab(tab) {
  await BrowserTestUtils.switchTab(gBrowser, tab);
  await waitForUrlbarSettled();
}

async function typeIntoUrlbar() {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus: SimpleTest.waitForFocus,
    value: TYPED_VALUE,
    fireInputEvent: true,
  });
  Assert.equal(gURLBar.value, TYPED_VALUE, "Text is typed into the URL bar");
}

async function checkTypedValueSurvivesTabSwitch(switchTo) {
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager._hasSetSingleToolbar,
    "The default layout should be single-toolbar"
  );
  const tab1 = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  await typeIntoUrlbar();
  const tab2 = await BrowserTestUtils.addTab(gBrowser, "https://example.org/");
  await BrowserTestUtils.browserLoaded(tab2.linkedBrowser);

  await switchTo(tab2);
  Assert.equal(
    tab1.linkedBrowser.userTypedValue,
    TYPED_VALUE,
    "Switching away keeps the text typed in tab 1"
  );

  await switchTo(tab1);
  Assert.equal(gBrowser.selectedTab, tab1, "Tab 1 is selected");
  Assert.equal(
    gURLBar.value,
    TYPED_VALUE,
    "The URL bar shows the text typed in tab 1 again"
  );

  gURLBar.focus();
  await waitForUrlbarSettled();
  Assert.equal(
    gURLBar.value,
    TYPED_VALUE,
    "Focusing the URL bar keeps the text typed in tab 1"
  );

  gURLBar.handleRevert();
  BrowserTestUtils.removeTab(tab2);
  BrowserTestUtils.removeTab(tab1);
}

add_task(async function test_typed_value_survives_clicking_tabs() {
  await checkTypedValueSurvivesTabSwitch(clickTab);
});

add_task(async function test_typed_value_survives_selecting_tabs() {
  await checkTypedValueSurvivesTabSwitch(selectTab);
});

add_task(async function test_blur_without_tab_switch_still_reverts() {
  await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
    await typeIntoUrlbar();

    await UrlbarTestUtils.promisePopupClose(window, () => gURLBar.blur());
    await waitForUrlbarSettled();

    Assert.equal(
      browser.userTypedValue,
      null,
      "Blurring the single-toolbar URL bar still drops the typed text"
    );
    Assert.notEqual(gURLBar.value, TYPED_VALUE, "The URL bar was reverted");
  });
});
