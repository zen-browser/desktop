/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { HttpServer } = ChromeUtils.importESModule(
  "resource://testing-common/httpd.sys.mjs"
);

let localURL;

function toolbarFor(browser) {
  return browser
    .closest(".browserStack")
    .querySelector(":scope > .zen-browser-toolbar");
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.browser-toolbar.enabled", true],
      ["zen.developer-mode.show-callout", false],
      ["zen.developer-mode.unlocked", false],
    ],
  });
  const server = new HttpServer();
  server.registerPathHandler("/dev", (request, response) => {
    response.setHeader("Content-Type", "text/html");
    response.write("<!doctype html><title>Local development test</title>");
  });
  server.start(-1);
  localURL = `http://localhost:${server.identity.primaryPort}/dev`;
  registerCleanupFunction(() => new Promise(resolve => server.stop(resolve)));
});

add_task(async function test_little_window_has_no_developer_toolbar() {
  const win = await openLittleWindowWithPage({ url: localURL });
  const backgroundURL = `${localURL}?background`;
  const background = BrowserTestUtils.addTab(win.gBrowser, backgroundURL);
  await BrowserTestUtils.browserLoaded(
    background.linkedBrowser,
    false,
    backgroundURL
  );

  for (const tab of [win.gBrowser.selectedTab, background]) {
    ok(
      !toolbarFor(tab.linkedBrowser),
      "A local page in a little window has no toolbar"
    );
    ok(!tab.hasAttribute("zen-developer-mode"), "Nor is its tab marked");
  }
  ok(
    Services.prefs.getBoolPref("zen.developer-mode.unlocked"),
    "Visiting it still unlocks Developer Mode for other sites"
  );

  const closed = BrowserTestUtils.windowClosed(win);
  await win.gZenLittleWindow.openInSpace();
  await closed;

  is(
    gBrowser.selectedBrowser.currentURI.spec,
    localURL,
    "The page moved to the window with spaces"
  );
  const adopted = gBrowser.tabs.find(
    tab => tab.linkedBrowser.currentURI.spec == backgroundURL
  );
  ok(adopted && !adopted.selected, "Along with the background tab");
  ok(
    toolbarFor(adopted.linkedBrowser)?.hasAttribute("developer"),
    "Which gets the developer toolbar before it is selected"
  );
  await TestUtils.waitForCondition(
    () => toolbarFor(gBrowser.selectedBrowser)?.hasAttribute("developer"),
    "As does the selected one"
  );
  ok(
    gBrowser.selectedTab.hasAttribute("zen-developer-mode") &&
      adopted.hasAttribute("zen-developer-mode"),
    "And both tabs are marked"
  );

  BrowserTestUtils.removeTab(adopted);
  BrowserTestUtils.removeTab(gBrowser.selectedTab);
});
