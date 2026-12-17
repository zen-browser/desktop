/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// A page navigating to a routed site is re-opened in a new tab in the routed
// space, but a form POST can't be re-opened without losing its data, so it
// loads in place.

const ECHO =
  getRootDirectory(gTestPath).replace(
    "chrome://mochitests/content",
    "https://example.org"
  ) + "routing_echo.sjs";

async function requestLog(query = "log") {
  const response = await fetch(`${ECHO}?${query}`);
  return response.text();
}

async function withRoutedPage(callback) {
  clearAllRoutes();
  await gZenWorkspaces.promiseInitialized;
  const sourceWorkspace = gZenWorkspaces.getActiveWorkspace();
  const targetWorkspace = await gZenWorkspaces.createAndSaveWorkspace(
    "SR Post Test",
    undefined,
    true
  );
  addRoute({
    reference: "example.org",
    matchType: "contains",
    openIn: targetWorkspace.uuid,
  });
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  await requestLog("reset");
  const opened = [];
  const onOpen = event => opened.push(event.target);
  gBrowser.tabContainer.addEventListener("TabOpen", onOpen);
  try {
    await callback({ tab, opened, sourceWorkspace, targetWorkspace });
  } finally {
    gBrowser.tabContainer.removeEventListener("TabOpen", onOpen);
    clearAllRoutes();
    await gZenWorkspaces.changeWorkspace(sourceWorkspace);
    for (const openedTab of [tab, ...opened]) {
      BrowserTestUtils.removeTab(openedTab);
    }
    await gZenWorkspaces.removeWorkspace(targetWorkspace.uuid);
  }
}

async function expectRoutedTab({
  tab,
  opened,
  sourceWorkspace,
  targetWorkspace,
}) {
  await TestUtils.waitForCondition(() => opened.length, "A routed tab opens");
  const [routedTab] = opened;
  await TestUtils.waitForCondition(
    () => routedTab.linkedBrowser.contentTitle == "GET",
    "The routed tab loads the site"
  );
  await TestUtils.waitForCondition(
    () => routedTab.getAttribute("zen-workspace-id") == targetWorkspace.uuid,
    "The routed tab moves to the routed space"
  );
  Assert.equal(opened.length, 1, "Only one tab opens");
  Assert.equal(await requestLog(), "GET;", "The site is loaded once");
  Assert.equal(
    tab.linkedBrowser.currentURI.spec,
    "https://example.com/",
    "The original tab keeps its page"
  );
  Assert.equal(
    tab.getAttribute("zen-workspace-id"),
    sourceWorkspace.uuid,
    "The original tab stays in its space"
  );
}

add_task(async function test_post_loads_in_place() {
  await withRoutedPage(async ({ tab, opened }) => {
    const browser = tab.linkedBrowser;
    const loaded = BrowserTestUtils.browserLoaded(browser, false, ECHO);
    const tabOpened = BrowserTestUtils.waitForEvent(
      gBrowser.tabContainer,
      "TabOpen"
    );
    await SpecialPowers.spawn(browser, [ECHO], url => {
      const form = content.document.createElement("form");
      form.method = "post";
      form.action = url;
      const input = content.document.createElement("input");
      input.name = "user";
      input.value = "alice";
      form.append(input);
      content.document.body.append(form);
      form.submit();
    });
    await Promise.race([loaded, tabOpened]);

    Assert.equal(opened.length, 0, "No tab opens for the POST");
    Assert.equal(
      await requestLog(),
      "POST user=alice;",
      "The site gets the form data"
    );
    Assert.equal(
      browser.contentTitle,
      "POST user=alice",
      "The page loads in the tab that sent it"
    );
  });
});

add_task(async function test_link_click_is_routed() {
  await withRoutedPage(async args => {
    await SpecialPowers.spawn(args.tab.linkedBrowser, [ECHO], url => {
      const link = content.document.createElement("a");
      link.href = url;
      link.textContent = "routed";
      content.document.body.append(link);
      link.click();
    });
    await expectRoutedTab(args);
  });
});

add_task(async function test_address_bar_load_is_routed() {
  await withRoutedPage(async args => {
    BrowserTestUtils.startLoadingURIString(args.tab.linkedBrowser, ECHO);
    await expectRoutedTab(args);
  });
});
