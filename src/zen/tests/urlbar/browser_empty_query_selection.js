/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  AboutNewTab: "resource:///modules/AboutNewTab.sys.mjs",
  PlacesTestUtils: "resource://testing-common/PlacesTestUtils.sys.mjs",
  sinon: "resource://testing-common/Sinon.sys.mjs",
  TopSites: "moz-src:///browser/components/topsites/TopSites.sys.mjs",
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

add_task(async function test_empty_query_selects_first_and_keeps_text() {
  UrlbarTestUtils.init(this);
  const sites = [
    { url: "https://first.example/", title: "First" },
    { url: "https://second.example/", title: "Second" },
    { url: "https://third.example/", title: "Third" },
  ];
  const sandbox = sinon.createSandbox();
  sandbox.stub(TopSites, "getSites").resolves(sites);
  sandbox.stub(AboutNewTab, "getTopSites").returns(sites);
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.urlbar.suggest.topsites", true],
      ["browser.newtabpage.activity-stream.feeds.system.topsites", true],
    ],
  });
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "about:blank"
  );

  try {
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: "",
    });
    Assert.greater(
      UrlbarTestUtils.getResultCount(window),
      1,
      "The empty query has results to move between"
    );
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      0,
      "The first result is selected as soon as the view opens"
    );
    Assert.equal(gURLBar.value, "", "With the input still empty");

    EventUtils.synthesizeKey("KEY_ArrowDown");
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      1,
      "Arrowing moves the selection"
    );
    Assert.equal(
      gURLBar.value,
      (await UrlbarTestUtils.getDetailsOfResultAt(window, 1)).url,
      "Explicit arrow selection fills the input with the selected URL"
    );

    EventUtils.synthesizeKey("KEY_ArrowUp");
    Assert.equal(UrlbarTestUtils.getSelectedRowIndex(window), 0);
    Assert.equal(
      gURLBar.value,
      (await UrlbarTestUtils.getDetailsOfResultAt(window, 0)).url,
      "Arrowing back up fills the input in either direction"
    );

    EventUtils.synthesizeKey("KEY_ArrowUp");
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      UrlbarTestUtils.getResultCount(window) - 1,
      "Arrowing up from the first result wraps to the last one"
    );
    Assert.equal(
      gURLBar.value,
      (
        await UrlbarTestUtils.getDetailsOfResultAt(
          window,
          UrlbarTestUtils.getResultCount(window) - 1
        )
      ).url,
      "Wrapping to the last result fills the input with its URL"
    );
    EventUtils.synthesizeKey("KEY_ArrowDown");
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      0,
      "And down from the last one wraps to the first"
    );
    Assert.equal(
      gURLBar.value,
      (await UrlbarTestUtils.getDetailsOfResultAt(window, 0)).url,
      "Wrapping to the first result fills the input with its URL"
    );

    await UrlbarTestUtils.promisePopupClose(window);
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: "",
    });
    Assert.equal(UrlbarTestUtils.getSelectedRowIndex(window), 0);
    EventUtils.synthesizeKey("KEY_Tab");
    await TestUtils.waitForCondition(
      () =>
        gURLBar.searchMode?.source == UrlbarShared.RESULT_SOURCE.ZEN_ACTIONS,
      "Tab still opens the commands with the first result selected for you"
    );
    await UrlbarTestUtils.promiseSearchComplete(window);
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      0,
      "The first command is selected without a heuristic"
    );
    EventUtils.sendString("new");
    await UrlbarTestUtils.promiseSearchComplete(window);
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      0,
      "And stays selected while filtering the commands"
    );
    gURLBar.searchMode = null;

    await PlacesTestUtils.addVisits("https://example.com/typed-into");
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: "exa",
    });
    EventUtils.synthesizeKey("KEY_ArrowDown");
    Assert.notEqual(
      gURLBar.value,
      "exa",
      "With a query, selecting a result still fills the input"
    );
  } finally {
    await UrlbarTestUtils.promisePopupClose(window);
    BrowserTestUtils.removeTab(tab);
    await PlacesUtils.history.clear();
    sandbox.restore();
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_enter_on_page_url_reloads_page() {
  const sites = [
    { url: "https://first.example/", title: "First" },
    { url: "https://second.example/", title: "Second" },
  ];
  const sandbox = sinon.createSandbox();
  sandbox.stub(TopSites, "getSites").resolves(sites);
  sandbox.stub(AboutNewTab, "getTopSites").returns(sites);
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.urlbar.suggest.topsites", true],
      ["browser.newtabpage.activity-stream.feeds.system.topsites", true],
    ],
  });
  try {
    for (const url of ["https://example.com/", "about:robots"]) {
      await BrowserTestUtils.withNewTab(url, async browser => {
        await UrlbarTestUtils.promisePopupOpen(window, () =>
          document.getElementById("Browser:OpenLocation").doCommand()
        );
        await UrlbarTestUtils.promiseSearchComplete(window);
        Assert.equal(
          UrlbarTestUtils.getSelectedRowIndex(window),
          0,
          "The first result is selected"
        );
        const first = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
        Assert.equal(first.url, url, "And it is the current page");
        Assert.equal(
          UrlbarTestUtils.getResultCount(window),
          sites.length + 1,
          "Ahead of the top sites"
        );

        EventUtils.synthesizeKey("KEY_ArrowDown");
        EventUtils.synthesizeKey("KEY_ArrowUp");
        Assert.equal(
          UrlbarTestUtils.getSelectedRowIndex(window),
          0,
          "Arrowing back up returns to the current page"
        );

        const reloaded = BrowserTestUtils.browserLoaded(browser, false, url);
        EventUtils.synthesizeKey("KEY_Enter");
        await reloaded;
        Assert.equal(browser.currentURI.spec, url, "Enter reloads the page");
      });
    }
  } finally {
    await UrlbarTestUtils.promisePopupClose(window);
    await PlacesUtils.history.clear();
    sandbox.restore();
    await SpecialPowers.popPrefEnv();
  }
});

add_task(async function test_empty_query_arrow_selection_is_editable() {
  // Use local about: pages so the navigation below needs no network.
  const sites = [
    { url: "about:config", title: "Config" },
    { url: "about:profiles", title: "Profiles" },
  ];
  const sandbox = sinon.createSandbox();
  let tab;
  try {
    sandbox.stub(TopSites, "getSites").resolves(sites);
    sandbox.stub(AboutNewTab, "getTopSites").returns(sites);
    await SpecialPowers.pushPrefEnv({
      set: [
        ["browser.urlbar.suggest.topsites", true],
        ["browser.newtabpage.activity-stream.feeds.system.topsites", true],
      ],
    });
    tab = await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      "about:blank"
    );
    const browser = tab.linkedBrowser;
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: "",
    });
    Assert.equal(
      gURLBar.value,
      "",
      "Automatic preselection leaves the input empty"
    );

    EventUtils.synthesizeKey("KEY_ArrowDown");
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      1,
      "Arrowing selects the second result"
    );
    Assert.equal(
      (await UrlbarTestUtils.getDetailsOfResultAt(window, 1)).url,
      "about:profiles",
      "The selected result is the second Top Site"
    );
    Assert.equal(
      gURLBar.value,
      "about:profiles",
      "Explicit arrow selection fills the input with its URL"
    );

    // Closing and reopening must not resurrect the previous arrow
    // selection: the reopened panel preselects without filling again.
    await UrlbarTestUtils.promisePopupClose(window);
    await UrlbarTestUtils.promiseAutocompleteResultPopup({
      window,
      value: "",
    });
    Assert.equal(
      UrlbarTestUtils.getSelectedRowIndex(window),
      0,
      "Reopening preselects the first result again"
    );
    Assert.equal(
      gURLBar.value,
      "",
      "The previous arrow selection does not refill the input"
    );
    EventUtils.synthesizeKey("KEY_ArrowDown");
    Assert.equal(
      gURLBar.value,
      "about:profiles",
      "Arrow selection fills the input again after reopening"
    );

    // Collapse the caret to the end of the filled URL so editing changes
    // the filled text instead of replacing a selected autofill portion.
    gURLBar.inputField.setSelectionRange(
      gURLBar.value.length,
      gURLBar.value.length
    );
    for (let i = 0; i < "profiles".length; i++) {
      EventUtils.synthesizeKey("KEY_Backspace");
    }
    EventUtils.sendString("support");
    await UrlbarTestUtils.promiseSearchComplete(window);
    Assert.equal(
      gURLBar.value,
      "about:support",
      "The filled URL remains editable"
    );

    const loaded = BrowserTestUtils.browserLoaded(
      browser,
      false,
      "about:support"
    );
    EventUtils.synthesizeKey("KEY_Enter");
    await loaded;
    Assert.equal(
      browser.currentURI.spec,
      "about:support",
      "Enter navigates to the edited URL"
    );
  } finally {
    await UrlbarTestUtils.promisePopupClose(window);
    if (tab) {
      BrowserTestUtils.removeTab(tab);
    }
    await PlacesUtils.history.clear();
    sandbox.restore();
    await SpecialPowers.popPrefEnv();
  }
});
