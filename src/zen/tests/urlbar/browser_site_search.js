/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  PlacesTestUtils: "resource://testing-common/PlacesTestUtils.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  SearchTestUtils: "resource://testing-common/SearchTestUtils.sys.mjs",
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const hint = () => document.getElementById("zen-site-search-hint");

async function typeInUrlbar(value) {
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    waitForFocus: SimpleTest.waitForFocus,
    value,
    fireInputEvent: true,
  });
}

add_setup(async function () {
  await SimpleTest.promiseFocus(window);
  document.getElementById("Browser:OpenLocation").doCommand();
  registerCleanupFunction(async () => {
    gURLBar.searchMode = null;
    gURLBar.handleRevert();
    await UrlbarTestUtils.promisePopupClose(window, () => gURLBar.blur());
  });
});

add_task(async function test_hint_follows_the_value() {
  await typeInUrlbar("hello");
  ok(hint().hidden, "No hint for text that is not a site");

  await typeInUrlbar("yt");
  ok(!hint().hidden, "A keyword shows the hint");
  await document.l10n.translateFragment(hint());
  is(
    hint().firstElementChild.textContent,
    "Search YouTube",
    "The hint names the site"
  );
  is(
    hint().lastElementChild.textContent,
    "Press Tab",
    "And the key that starts the search"
  );

  await typeInUrlbar("youtube.com");
  ok(!hint().hidden, "A bare domain shows the hint");

  await typeInUrlbar("https://www.youtube.com/");
  ok(!hint().hidden, "A bare origin shows the hint");

  await typeInUrlbar("youtube.com/watch");
  ok(hint().hidden, "A domain with a path does not show the hint");
});

add_task(async function test_tab_without_a_site_keeps_its_meaning() {
  await typeInUrlbar("hello");
  EventUtils.synthesizeKey("KEY_Tab");
  ok(!gURLBar.searchMode, "Tab did not enter a search mode");
});

add_task(async function test_tab_searches_the_site() {
  await typeInUrlbar("yt");
  EventUtils.synthesizeKey("KEY_Tab");

  is(
    gURLBar.searchMode?.source,
    UrlbarShared.RESULT_SOURCE.ZEN_SITE_SEARCH,
    "Tab entered the site search mode"
  );
  is(gURLBar.searchMode.zenSiteSearch, "youtube", "The mode holds the site");
  ok(!gURLBar.searchMode.isPreview, "The mode is confirmed");
  is(gURLBar.value, "", "The keyword was removed");
  ok(hint().hidden, "The hint is gone");
  is(
    gURLBar.style.getPropertyValue("--zen-primary-color"),
    "#ff0033",
    "The site's color becomes the URL bar's accent"
  );
  is(
    gURLBar._searchModeIndicatorTitle.textContent,
    "YouTube",
    "The pill names the site"
  );
  is(
    getComputedStyle(gURLBar._searchModeIndicatorTitle).color,
    "oklch(1 0 0)",
    "The pill's text is white on a dark color"
  );

  await typeInUrlbar("cute cats & dogs");
  is(gURLBar.searchMode?.zenSiteSearch, "youtube", "Typing keeps the mode");
  const details = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
  ok(details.heuristic, "The first result is the heuristic");
  is(
    details.url,
    "https://www.youtube.com/results?search_query=cute%20cats%20%26%20dogs",
    "It leads to the site's results for the query"
  );
  is(UrlbarTestUtils.getResultCount(window), 1, "Nothing else is offered");

  gURLBar.value = "";
  EventUtils.synthesizeKey("KEY_Backspace");
  await TestUtils.waitForCondition(
    () => !gURLBar.searchMode,
    "Backspace on an empty bar leaves the mode"
  );
  is(
    gURLBar.style.getPropertyValue("--zen-primary-color"),
    "",
    "The site's color is removed"
  );
});

add_task(async function test_space_searches_the_site_when_enabled() {
  gURLBar.searchMode = null;
  await typeInUrlbar("yt");
  EventUtils.synthesizeKey(" ");
  ok(!gURLBar.searchMode, "Space types a space by default");
  is(gURLBar.value, "yt ", "The space was typed");

  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.site-search.space-key", true]],
  });
  await typeInUrlbar("yt");
  await document.l10n.translateFragment(hint());
  is(
    hint().lastElementChild.textContent,
    "Press Tab or Space",
    "The hint offers Space too once it starts the search"
  );
  await typeInUrlbar("hello");
  EventUtils.synthesizeKey(" ");
  is(gURLBar.value, "hello ", "Space still types after other text");

  await typeInUrlbar("yt");
  EventUtils.synthesizeKey(" ");
  is(gURLBar.searchMode?.zenSiteSearch, "youtube", "Space entered the mode");
  is(gURLBar.value, "", "Without typing a space");

  EventUtils.sendString("cute cats");
  is(gURLBar.value, "cute cats", "Space types inside the mode");

  gURLBar.searchMode = null;
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_hint_stays_while_typing_through_an_autofill() {
  gURLBar.searchMode = null;
  await PlacesTestUtils.addVisits({
    url: "https://youtube.com/",
    transition: PlacesUtils.history.TRANSITIONS.TYPED,
  });
  await Cc["@mozilla.org/places/frecency-recalculator;1"]
    .getService(Ci.nsIObserver)
    .wrappedJSObject.recalculateAnyOutdatedFrecencies();
  registerCleanupFunction(() => PlacesUtils.history.clear());

  gURLBar.inputField.removeEventListener("input", gURLBar);
  gURLBar.inputField.addEventListener("input", gURLBar);

  await typeInUrlbar("");
  for (const char of "you") {
    EventUtils.sendString(char);
    await UrlbarTestUtils.promiseSearchComplete(window);
  }
  is(gURLBar.value, "youtube.com/", "The site is autofilled");
  ok(!hint().hidden, "And the hint shows");

  let changes = 0;
  const observer = new MutationObserver(records => {
    changes += records.length;
  });
  observer.observe(hint(), { attributes: true, attributeFilter: ["hidden"] });
  for (const char of "tub") {
    EventUtils.sendString(char);
    await UrlbarTestUtils.promiseSearchComplete(window);
  }
  await TestUtils.waitForTick();
  observer.disconnect();
  ok(!hint().hidden, "The hint still shows");
  is(changes, 0, "And never went away between keystrokes");
});

add_task(async function test_tab_searches_an_installed_engine() {
  SearchTestUtils.init(this);
  await SearchTestUtils.installSearchExtension({
    name: "Zen Test Engine",
    search_url: "https://zen-engine.example.com/search",
    keyword: "zte",
  });

  for (const value of ["zte", "zen test engine", "zen-engine.example.com"]) {
    await typeInUrlbar(value);
    await TestUtils.waitForCondition(() => {
      gURLBar.inputField.dispatchEvent(new Event("keyup"));
      return !hint().hidden;
    }, `"${value}" shows the hint`);
    await document.l10n.translateFragment(hint());
    is(
      hint().firstElementChild.textContent,
      "Search Zen Test Engine",
      "The hint names the engine"
    );
  }

  EventUtils.synthesizeKey("KEY_Tab");
  await TestUtils.waitForCondition(
    () => gURLBar.searchMode?.engineName == "Zen Test Engine",
    "Tab entered the engine's search mode"
  );
  ok(!gURLBar.searchMode.isPreview, "The mode is confirmed");
  is(gURLBar.value, "", "The typed text was removed");
  is(
    gURLBar.style.getPropertyValue("--zen-primary-color"),
    "",
    "Engines keep the usual accent"
  );

  gURLBar.searchMode = null;
});
