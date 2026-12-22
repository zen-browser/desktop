/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { PlacesTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/PlacesTestUtils.sys.mjs"
);
const Library = customElements.get("zen-library");

add_task(async function test_history_releases_rows_before_idle_cleanup() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.history.closed-tabs", false],
      ["zen.library.last-tab", "history"],
    ],
  });
  const first = "https://example.com/library-before-close";
  const second = "https://example.com/library-after-close";
  registerCleanupFunction(async () => {
    Library.close();
    await TestUtils.waitForCondition(
      () => !Library.isLibraryOpen && Library.libraryProgress === 0,
      "the library is closed"
    );
    await PlacesUtils.history.remove([first, second]);
  });
  await PlacesTestUtils.addVisits(first);
  Library.toggle("history");
  const section = await TestUtils.waitForCondition(
    () => document.querySelector("zen-library-history-section"),
    "the history section is mounted"
  );
  const hasVisit = url =>
    Array.from(section.querySelectorAll(".zen-library-visit-url")).some(
      node => node.textContent === url.slice("https://".length)
    );
  await TestUtils.waitForCondition(
    () => Library.libraryProgress === 1 && hasVisit(first),
    "history shows the first visit"
  );

  Library.close();
  await TestUtils.waitForCondition(
    () => section.library.hidden && Library.libraryProgress === 0,
    "the close animation has finished"
  );
  await section.updateComplete;
  ok(section.isConnected, "the section is still mounted for a quick reopen");
  is(section.visits, null, "the section released the visits");
  is(section.querySelector(".zen-library-row"), null, "no rows remain");

  await PlacesTestUtils.addVisits(second);
  Library.toggle("history");
  await TestUtils.waitForCondition(
    () => Library.libraryProgress === 1 && hasVisit(second),
    "reopening the same section picks up visits made while closed"
  );
  ok(hasVisit(first), "earlier visits are still listed");
});
