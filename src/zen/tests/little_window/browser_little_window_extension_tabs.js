/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_extension_reopens_page_in_little_window() {
  await SpecialPowers.pushPrefEnv({
    set: [["privacy.userContext.enabled", true]],
  });
  const { userContextId } = ContextualIdentityService.create(
    "Test",
    "fingerprint",
    "blue"
  );
  const extension = ExtensionTestUtils.loadExtension({
    manifest: { permissions: ["tabs", "cookies"] },
    background() {
      let cookieStoreId;
      browser.test.onMessage.addListener(id => {
        cookieStoreId = id;
        browser.test.sendMessage("ready");
      });
      // Reopens a page in a container, the way Multi-Account Containers does.
      browser.tabs.onUpdated.addListener(async (tabId, { status }, tab) => {
        if (
          status != "complete" ||
          tab.cookieStoreId == cookieStoreId ||
          !tab.url.startsWith("https://example.com/")
        ) {
          return;
        }
        await browser.tabs.create({
          url: tab.url,
          cookieStoreId,
          index: tab.index + 1,
          active: tab.active,
        });
        await browser.tabs.remove(tabId);
        browser.test.sendMessage("reopened");
      });
    },
  });
  await extension.startup();
  extension.sendMessage(`firefox-container-${userContextId}`);
  await extension.awaitMessage("ready");
  const tabs = gBrowser.tabs.length;

  const win = await openLittleWindow({ url: TEST_URL });
  await SimpleTest.promiseFocus(win);
  await extension.awaitMessage("reopened");
  ok(!win.closed, "The little window stays open");
  await TestUtils.waitForCondition(
    () => win.gBrowser.selectedTab.userContextId == userContextId,
    "With the page reopened in the container"
  );
  is(gBrowser.tabs.length, tabs, "And nothing opens in the regular window");

  await BrowserTestUtils.closeWindow(win);
  await extension.unload();
  ContextualIdentityService.remove(userContextId);
});

add_task(async function test_background_tabs_go_to_a_regular_window() {
  const extension = ExtensionTestUtils.loadExtension({
    manifest: { permissions: ["tabs"] },
    background() {
      browser.test.onMessage.addListener(async url => {
        const tab = await browser.tabs.create({ url, active: false });
        browser.test.sendMessage("created", tab.windowId);
      });
    },
  });
  await extension.startup();
  const win = await openLittleWindowWithPage();
  await SimpleTest.promiseFocus(win);
  const littleTabs = win.gBrowser.tabs.length;

  const opened = BrowserTestUtils.waitForNewTab(gBrowser, OTHER_URL);
  extension.sendMessage(OTHER_URL);
  await extension.awaitMessage("created");
  const tab = await opened;
  is(
    win.gBrowser.tabs.length,
    littleTabs,
    "A background tab does not hide in the little window, which shows no tabs"
  );

  BrowserTestUtils.removeTab(tab);
  await BrowserTestUtils.closeWindow(win);
  await extension.unload();
});
