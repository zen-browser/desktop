/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const Library = customElements.get("zen-library");

const REFRESH_SETTLE_MS = 400;

add_task(async function test_a_title_change_keeps_the_row_in_place() {
  // See browser_library_spaces_refresh.js (gh-16192).
  ignoreAllUncaughtExceptions();
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.last-tab", "history"],
    ],
  });
  await gZenWorkspaces.promiseInitialized;
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );

  Library.toggle("spaces");
  const library = document.querySelector("zen-library");
  await TestUtils.waitForCondition(
    () =>
      Library.libraryProgress === 1 && !library.hasAttribute("transitioning"),
    "the library settles open"
  );
  const section = document.querySelector("zen-library-spaces-section");
  await section.updateComplete;
  const copy = await TestUtils.waitForCondition(
    () => section.copyForTab(tab),
    "the tab has a row"
  );

  gBrowser._setTabLabel(tab, "A new title");
  /* eslint-disable mozilla/no-arbitrary-setTimeout */
  await new Promise(resolve => setTimeout(resolve, REFRESH_SETTLE_MS));
  /* eslint-enable mozilla/no-arbitrary-setTimeout */

  Assert.equal(
    section.copyForTab(tab),
    copy,
    "the row is the same element, so a click in progress still lands on it"
  );
  Assert.equal(
    copy.querySelector(".tab-label").textContent,
    "A new title",
    "and it shows the new title"
  );

  tab.setAttribute("zen-pinned-changed", "true");
  gBrowser._setTabLabel(tab, "Another page");
  Assert.ok(
    copy.hasAttribute("zen-pinned-changed"),
    "a pinned tab that left its page offers the way back"
  );
  tab.removeAttribute("zen-pinned-changed");
  gBrowser._setTabLabel(tab, "The pinned page");
  Assert.ok(
    !copy.hasAttribute("zen-pinned-changed"),
    "and stops offering it once back"
  );

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  library.activeTab = "history";
  await library.updateComplete;
  BrowserTestUtils.removeTab(tab);
  await SpecialPowers.popPrefEnv();
});
