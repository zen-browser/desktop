/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const Library = customElements.get("zen-library");

add_task(async function test_the_unload_button_unloads_a_pinned_tab() {
  // See browser_library_spaces_refresh.js (gh-16192).
  ignoreAllUncaughtExceptions();
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.last-tab", "history"],
      ["zen.pinned-tab-manager.close-shortcut-behavior", "unload-switch"],
    ],
  });
  await gZenWorkspaces.promiseInitialized;
  const initialTab = gBrowser.selectedTab;
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  gBrowser.pinTab(tab);
  gBrowser.selectedTab = initialTab;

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

  copy.querySelector(".tab-reset-button").click();
  await TestUtils.waitForCondition(
    () => tab.hasAttribute("pending"),
    "the tab is unloaded"
  );
  Assert.equal(gBrowser.selectedTab, initialTab, "and it is not switched to");
  Assert.ok(Library.isLibraryOpen, "and the library stays open");
  await TestUtils.waitForCondition(
    () => section.copyForTab(tab)?.hasAttribute("pending"),
    "and its row shows it as unloaded"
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
