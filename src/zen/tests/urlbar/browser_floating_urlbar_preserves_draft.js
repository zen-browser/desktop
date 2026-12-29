/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const PAGE_URL = "https://example.com/";
const DRAFT = "unfinished address";
const NEW_QUERY = "another search";

async function openFloatingUrlbar(closeToken) {
  Assert.ok(
    gZenUIManager.handleNewTab(false, false, "tab", true, closeToken),
    "The floating URL bar opened"
  );

  await TestUtils.waitForCondition(
    () => gURLBar.hasAttribute("zen-newtab") && gURLBar.view.isOpen,
    "The floating URL bar is active"
  );
}

async function cancelFloatingUrlbar(closeToken) {
  const closed = BrowserTestUtils.waitForEvent(
    window,
    "ZenURLBarClosed",
    false,
    event => gZenUIManager.matchesCloseToken(closeToken, event)
  );

  EventUtils.synthesizeKey("KEY_Escape");

  await closed;

  await TestUtils.waitForCondition(
    () => !gURLBar.hasAttribute("zen-newtab") && !gURLBar.view.isOpen,
    "The floating URL bar has closed"
  );
}

add_task(async function test_cancel_preserves_original_draft() {
  await SimpleTest.promiseFocus(window);

  await BrowserTestUtils.withNewTab(PAGE_URL, async browser => {
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: DRAFT,
      waitForFocus: SimpleTest.waitForFocus,
      fireInputEvent: true,
    });

    Assert.equal(
      browser.userTypedValue,
      DRAFT,
      "The original tab has an unfinished draft"
    );

    const closeToken = {};

    await openFloatingUrlbar(closeToken);

    Assert.equal(
      browser.userTypedValue,
      DRAFT,
      "Opening the floating URL bar preserves the original draft"
    );

    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: NEW_QUERY,
      waitForFocus: SimpleTest.waitForFocus,
      fireInputEvent: true,
    });

    Assert.equal(
      gURLBar.value,
      NEW_QUERY,
      "The floating URL bar displays the new query"
    );

    Assert.equal(
      browser.userTypedValue,
      DRAFT,
      "Typing in the floating URL bar does not overwrite the original draft"
    );

    await cancelFloatingUrlbar(closeToken);

    Assert.equal(
      browser.userTypedValue,
      DRAFT,
      "Cancelling preserves the original tab's draft"
    );

    Assert.equal(gURLBar.value, DRAFT, "The original draft is displayed again");

    Assert.ok(
      gURLBar.valueIsTyped,
      "The restored draft is still treated as typed input"
    );

    gURLBar.handleRevert();
  });
});

add_task(async function test_cancel_without_original_draft() {
  await SimpleTest.promiseFocus(window);

  await BrowserTestUtils.withNewTab(PAGE_URL, async browser => {
    gURLBar.handleRevert();

    const originalValue = gURLBar.value;
    const closeToken = {};

    Assert.equal(
      browser.userTypedValue,
      null,
      "The original tab has no unfinished draft"
    );

    await openFloatingUrlbar(closeToken);
    await cancelFloatingUrlbar(closeToken);

    Assert.equal(
      browser.userTypedValue,
      null,
      "Cancelling does not introduce a draft"
    );

    Assert.equal(
      gURLBar.value,
      originalValue,
      "The original page URL is restored"
    );
  });
});

add_task(async function test_navigation_preserves_original_draft() {
  await SimpleTest.promiseFocus(window);

  await BrowserTestUtils.withNewTab(PAGE_URL, async browser => {
    const originalTab = gBrowser.selectedTab;
    const destination = "https://example.org/";

    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: DRAFT,
      waitForFocus: SimpleTest.waitForFocus,
      fireInputEvent: true,
    });

    Assert.equal(
      browser.userTypedValue,
      DRAFT,
      "The original tab has an unfinished draft"
    );

    const closeToken = {};
    await openFloatingUrlbar(closeToken);

    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: destination,
      waitForFocus: SimpleTest.waitForFocus,
      fireInputEvent: true,
    });

    let newTab;

    try {
      const tabOpened = BrowserTestUtils.waitForNewTab(
        gBrowser,
        destination,
        true
      );

      EventUtils.synthesizeKey("KEY_Enter");

      newTab = await tabOpened;

      await TestUtils.waitForCondition(
        () =>
          gBrowser.selectedTab === newTab &&
          !gURLBar.hasAttribute("zen-newtab"),
        "The new tab is selected and the floating URL bar has closed"
      );

      Assert.equal(
        browser.userTypedValue,
        DRAFT,
        "Opening a new tab preserves the original tab's draft"
      );

      await BrowserTestUtils.switchTab(gBrowser, originalTab);

      Assert.equal(
        browser.userTypedValue,
        DRAFT,
        "The original draft survives switching back"
      );

      Assert.equal(
        gURLBar.value,
        DRAFT,
        "The original draft is displayed again"
      );

      Assert.ok(
        gURLBar.valueIsTyped,
        "The restored draft is treated as typed input"
      );
    } finally {
      if (newTab) {
        await BrowserTestUtils.removeTab(newTab);
      }
    }

    gURLBar.handleRevert();
  });
});
