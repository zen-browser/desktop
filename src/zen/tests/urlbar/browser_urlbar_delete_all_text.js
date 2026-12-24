/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

function openNewTabUrlbar() {
  gZenUIManager.handleNewTab(false, false, "tab", true);
}

async function focusUrlbar(openUrlbar) {
  await openUrlbar();
  await TestUtils.waitForCondition(
    () => gURLBar.focused,
    "The URL bar is focused"
  );
  gURLBar.select();
}

async function typeText(text) {
  EventUtils.sendString(text);
  await UrlbarTestUtils.promiseSearchComplete(window);
  Assert.greater(
    UrlbarTestUtils.getResultCount(window),
    0,
    `Typing "${text}" shows results`
  );
}

async function checkDeletingAllText(openUrlbar) {
  await BrowserTestUtils.withNewTab("https://example.com/", async () => {
    await focusUrlbar(openUrlbar);
    await typeText("ab");
    const wasFloating = gURLBar.hasAttribute("zen-floating-urlbar");

    EventUtils.synthesizeKey("KEY_Backspace");
    EventUtils.synthesizeKey("KEY_Backspace");
    await new Promise(resolve => requestIdleCallback(resolve));

    Assert.deepEqual(
      {
        value: gURLBar.value,
        focused: gURLBar.focused,
        open: gURLBar.view.isOpen,
        rows: gURLBar.view.visibleRowCount,
        floating: gURLBar.hasAttribute("zen-floating-urlbar"),
      },
      { value: "", focused: true, open: true, rows: 0, floating: wasFloating },
      "The empty URL bar stays open and focused, without results"
    );

    await typeText("c");
    Assert.equal(gURLBar.value, "c", "Typing goes to the URL bar");

    EventUtils.synthesizeKey("KEY_Backspace");
    await UrlbarTestUtils.promisePopupClose(window, () =>
      EventUtils.synthesizeKey("KEY_Escape")
    );
    ok(!gURLBar.focused, "Escape still closes the empty URL bar");
  });
}

add_setup(async function () {
  await SimpleTest.promiseFocus(window);
  await SpecialPowers.pushPrefEnv({
    set: [["browser.urlbar.suggest.topsites", false]],
  });
});

add_task(async function test_new_tab() {
  await checkDeletingAllText(openNewTabUrlbar);
});

add_task(async function test_open_location() {
  await checkDeletingAllText(() =>
    document.getElementById("Browser:OpenLocation").doCommand()
  );
});

add_task(async function test_click() {
  await checkDeletingAllText(() => simulateClick());
});

add_task(async function test_click_on_page_closes() {
  await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
    await focusUrlbar(openNewTabUrlbar);
    await typeText("a");
    EventUtils.synthesizeKey("KEY_Backspace");
    ok(gURLBar.view.isOpen, "The empty URL bar is open");

    await UrlbarTestUtils.promisePopupClose(window, () =>
      EventUtils.synthesizeMouseAtCenter(browser, {})
    );
    ok(!gURLBar.focused, "Clicking the page still closes the empty URL bar");
  });
});
