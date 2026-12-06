/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.tidy.close-duplicates", true],
      ["zen.view.show-tidy-tabs-button", true],
    ],
  });
});

add_task(async function test_tidy_button_exists() {
  await gZenWorkspaces.promiseInitialized;
  const button = gZenWorkspaces.activeWorkspaceElement.querySelector(
    ".zen-workspace-tidy-tabs-button"
  );
  Assert.ok(button, "Tidy button is present next to Clear");
  Assert.equal(
    button.getAttribute("command"),
    "cmd_zenTidyTabs",
    "Tidy button uses cmd_zenTidyTabs"
  );
});

add_task(async function test_tidy_groups_by_domain_and_closes_duplicates() {
  await gZenWorkspaces.promiseInitialized;
  const workspaceId = gZenWorkspaces.activeWorkspace;

  const tabs = await Promise.all([
    addTabTo(gBrowser, "https://example.com/a"),
    addTabTo(gBrowser, "https://example.com/b"),
    addTabTo(gBrowser, "https://example.org/x"),
    addTabTo(gBrowser, "https://example.org/y"),
    addTabTo(gBrowser, "https://example.org/y"),
    addTabTo(gBrowser, "https://mochi.test:8888/"),
  ]);

  for (const tab of tabs) {
    tab.setAttribute("zen-workspace-id", workspaceId);
  }

  await gZenTidyTabs.tidy(workspaceId);

  const remaining = tabs.filter(tab => tab.isConnected && !tab.closing);
  Assert.equal(
    remaining.length,
    5,
    "One exact-URL duplicate was closed before grouping"
  );

  const exampleCom = remaining.filter(tab =>
    tab.linkedBrowser.currentURI.host.includes("example.com")
  );
  const exampleOrg = remaining.filter(tab =>
    tab.linkedBrowser.currentURI.host.includes("example.org")
  );

  Assert.ok(
    exampleCom.every(
      tab => tab.getAttribute("zen-tidy-group") === "example.com"
    ),
    "example.com tabs share a domain section"
  );
  Assert.ok(
    exampleOrg.every(
      tab => tab.getAttribute("zen-tidy-group") === "example.org"
    ),
    "example.org tabs share a separate domain section"
  );

  const lonely = remaining.find(tab =>
    tab.linkedBrowser.currentURI.host.includes("mochi.test")
  );
  Assert.ok(
    lonely && !lonely.hasAttribute("zen-tidy-group"),
    "A single-tab domain stays ungrouped above the sections"
  );

  Assert.greaterOrEqual(
    remaining.filter(tab => tab.hasAttribute("zen-tidy-header")).length,
    2,
    "Each multi-tab domain gets a heading on its first tab"
  );

  for (const tab of remaining) {
    BrowserTestUtils.removeTab(tab);
  }
});
