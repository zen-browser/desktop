/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  ProvidersManager:
    "moz-src:///browser/components/urlbar/UrlbarProvidersManager.sys.mjs",
  UrlbarResult: "chrome://browser/content/urlbar/UrlbarResult.mjs",
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  sinon: "resource://testing-common/Sinon.sys.mjs",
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

add_task(async function test_late_results_are_ignored() {
  await BrowserTestUtils.withNewTab("https://example.com/", async () => {
    await focusUrlbar(openNewTabUrlbar);
    await typeText("a");

    const lateResults = Promise.withResolvers();
    const provider = new UrlbarTestUtils.TestProvider({
      priority: Infinity,
      delayResultsPromise: lateResults.promise,
      results: [
        new UrlbarResult({
          type: UrlbarShared.RESULT_TYPE.URL,
          source: UrlbarShared.RESULT_SOURCE.HISTORY,
          payload: { url: "https://example.com/late", title: "Late" },
        }),
      ],
    });
    const startQuery = sinon.spy(provider, "startQuery");
    const providersManager = ProvidersManager.getInstanceForSap("urlbar");
    providersManager.registerProvider(provider);

    EventUtils.sendString("b");
    await TestUtils.waitForCondition(
      () => startQuery.called,
      "The query is waiting for results"
    );
    gURLBar.select();
    EventUtils.synthesizeKey("KEY_Backspace");
    lateResults.resolve();
    await UrlbarTestUtils.promiseSearchComplete(window);

    Assert.equal(
      gURLBar.view.visibleRowCount,
      0,
      "Results that arrive after deleting the text are not shown"
    );

    providersManager.unregisterProvider(provider);
    await UrlbarTestUtils.promisePopupClose(window, () =>
      EventUtils.synthesizeKey("KEY_Escape")
    );
  });
});
