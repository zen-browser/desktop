/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { UrlbarProviderOpenTabs } = ChromeUtils.importESModule(
  "moz-src:///browser/components/urlbar/UrlbarProviderOpenTabs.sys.mjs"
);

const PINNED_URL = "https://example.com/1";
const VISITED_URL = "https://example.com/2";

add_task(async function test_Unloaded_Reset_Pin_Uses_Pinned_Url() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.pinned-tab-manager.close-shortcut-behavior", "reset-unload-switch"],
    ],
  });

  await BrowserTestUtils.withNewTab(
    { gBrowser, url: PINNED_URL },
    async browser => {
      const tab = gBrowser.getTabForBrowser(browser);
      gBrowser.pinTab(tab);

      BrowserTestUtils.startLoadingURIString(browser, VISITED_URL);
      await BrowserTestUtils.browserLoaded(browser, false, VISITED_URL);
      await gBrowser.TabStateFlusher.flush(browser);

      document.getElementById("cmd_close").doCommand();
      await TestUtils.waitForCondition(
        () => !tab.linkedPanel,
        "The pinned tab should be unloaded"
      );

      Assert.equal(
        tab.linkedBrowser.currentURI.spec,
        PINNED_URL,
        "The unloaded tab should report the pinned URL"
      );
      Assert.equal(
        tab.linkedBrowser.registeredOpenURI?.spec,
        PINNED_URL,
        "The unloaded tab should be registered as open with the pinned URL"
      );
      const openTabUrls = UrlbarProviderOpenTabs.getOpenTabUrls();
      ok(openTabUrls.has(PINNED_URL), "The pinned URL should be an open tab");
      ok(
        !openTabUrls.has(VISITED_URL),
        "The visited URL should no longer be an open tab"
      );

      ok(
        switchToTabHavingURI(PINNED_URL, false),
        "Switching to the pinned URL should find the unloaded tab"
      );
      await TestUtils.waitForCondition(
        () => gBrowser.selectedTab == tab,
        "The pinned tab should be selected"
      );
      gBrowser.unpinTab(tab);
    }
  );
});
