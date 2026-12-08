/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const kArcFavicon =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

add_task(async function test_Arc_Imported_Pinned_Favicon_Persists_On_Unload() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.pinned-tab-manager.close-shortcut-behavior", "reset-unload-switch"],
    ],
  });

  // Mirror ZenMigrationUtils.#createLazyTab: an unloaded pinned tab whose
  // initial state has entry.{url, title} without an image yet.
  const tab = gBrowser.addTrustedTab("https://example.com/", {
    createLazyBrowser: true,
    inBackground: true,
    skipAnimation: true,
    skipBackgroundNotify: true,
    noInitialLabel: true,
    lazyTabTitle: "Example",
    skipRoute: true,
  });
  tab._zenPinnedInitialState = {
    entry: { url: "https://example.com/", title: "Example" },
  };
  gBrowser.pinTab(tab);

  try {
    await BrowserTestUtils.switchTab(gBrowser, tab);
    gBrowser.setIcon(tab, kArcFavicon);
    await TestUtils.waitForCondition(
      () => tab.getAttribute("image") === kArcFavicon,
      "The pinned tab shows its favicon once loaded"
    );

    await BrowserTestUtils.openNewForegroundTab(
      gBrowser,
      "https://example.org/"
    );
    await BrowserTestUtils.switchTab(gBrowser, tab);
    document.getElementById("cmd_close").doCommand();

    await TestUtils.waitForCondition(
      () => tab.hasAttribute("pending") || !tab.linkedPanel,
      "The imported pinned tab unloads on close shortcut"
    );
    Assert.equal(
      tab._zenPinnedInitialState.image,
      kArcFavicon,
      "Initial pinned state preserves the loaded favicon"
    );
    Assert.equal(
      tab.getAttribute("image"),
      kArcFavicon,
      "Unloaded pinned tab keeps its favicon instead of resetting to blank"
    );
  } finally {
    await BrowserTestUtils.removeTab(tab);
    while (gBrowser.tabs.length > 1) {
      await BrowserTestUtils.removeTab(gBrowser.tabs.at(-1));
    }
    await SpecialPowers.popPrefEnv();
  }
});
