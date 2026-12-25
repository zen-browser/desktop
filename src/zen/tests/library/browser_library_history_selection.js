/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { PlacesTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/PlacesTestUtils.sys.mjs"
);

const ACCEL =
  AppConstants.platform == "macosx" ? { metaKey: true } : { ctrlKey: true };

const URLS = [1, 2, 3, 4].map(n => `https://example.com/?selection-${n}`);

async function openHistory() {
  await PlacesUtils.history.clear();
  await PlacesTestUtils.addVisits(
    URLS.map((uri, index) => ({
      uri,
      visitDate: (Date.now() - index * 60000) * 1000,
    }))
  );
  const Library = customElements.get("zen-library");
  Library.toggle("history");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-history-section");
    return section;
  }, "the history section is shown");
  const historySource = section
    .querySelector('[data-l10n-id="library-history-source-history"]')
    .closest(".zen-library-filter-chip");
  if (!historySource.hasAttribute("active")) {
    historySource.click();
  }
  await TestUtils.waitForCondition(
    () => rows(section).length === URLS.length,
    "every visit is listed"
  );
  await TestUtils.waitForCondition(
    () => Library.libraryProgress === 1,
    "library is open"
  );
  return { Library, section };
}

async function closeLibrary(Library) {
  Library.toggle("history");
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "library closes"
  );
  await PlacesUtils.history.clear();
}

function rows(section) {
  return [...section.querySelectorAll(".zen-library-row")];
}

async function clickRow(section, index, modifiers = {}) {
  rows(section)[index].dispatchEvent(
    new MouseEvent("click", { bubbles: true, ...modifiers })
  );
  await section.updateComplete;
}

function selectedRows(section) {
  return [...section.querySelectorAll(".zen-library-row[selected]")];
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.library.history.closed-tabs", false]],
  });
});

add_task(async function test_select_and_forget() {
  const { Library, section } = await openHistory();
  const tabCount = gBrowser.tabs.length;

  await clickRow(section, 0, ACCEL);
  await clickRow(section, 2, { shiftKey: true });
  is(selectedRows(section).length, 3, "Shift+click selects the range");
  is(gBrowser.tabs.length, tabCount, "selecting opens no tab");
  ok(
    section.querySelector(".zen-library-selection-bar"),
    "the selection bar is shown"
  );

  await clickRow(section, 1, ACCEL);
  is(selectedRows(section).length, 2, "Accel+click takes a row out");

  EventUtils.synthesizeKey("KEY_Delete");
  await TestUtils.waitForCondition(
    () => rows(section).length === URLS.length - 2,
    "the selected rows are gone"
  );
  await TestUtils.waitForCondition(
    async () =>
      !(await PlacesUtils.history.hasVisits(URLS[0])) &&
      !(await PlacesUtils.history.hasVisits(URLS[2])),
    "the selected pages are forgotten"
  );
  ok(await PlacesUtils.history.hasVisits(URLS[1]), "unselected page is kept");
  ok(
    !section.querySelector(".zen-library-selection-bar"),
    "the selection bar goes away"
  );

  await closeLibrary(Library);
});

add_task(async function test_escape_clears_selection() {
  const { Library, section } = await openHistory();

  await clickRow(section, 0, ACCEL);
  EventUtils.synthesizeKey("a", { accelKey: true });
  await section.updateComplete;
  is(selectedRows(section).length, URLS.length, "Accel+A selects every row");

  EventUtils.synthesizeKey("KEY_Escape");
  await section.updateComplete;
  is(selectedRows(section).length, 0, "Escape clears the selection");
  ok(Library.isLibraryOpen, "the library stays open");

  await closeLibrary(Library);
});
