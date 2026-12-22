/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_matching_and_urls() {
  await ZenIntegrationsManager.init();
  const tab = addFigmaTab("https://www.figma.com/design/abc/Mockups");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  Assert.equal(integration.contextKey, "figma:0:www.figma.com");
  Assert.equal(integration.kind, "files");
  Assert.equal(integration.displayName, "Figma");
  Assert.equal(integration.homeUrl, "https://www.figma.com/files/recent");
  Assert.equal(integration.composeUrl, "https://www.figma.com/new");
  Assert.equal(
    integration.itemUrl({ id: "k1" }),
    "https://www.figma.com/file/k1",
    "A file opens by its key"
  );
  forgetContext(integration.contextKey);
  BrowserTestUtils.removeTab(tab);

  const other = addIntegrationTab("https://www.figma.community/");
  Assert.equal(ZenIntegrationsManager.integrationFor(other), null);
  BrowserTestUtils.removeTab(other);
});

add_task(function test_parsing() {
  Assert.deepEqual(
    parseRecentFiles(
      figmaRecentFiles([
        { key: "old", name: "Older", time: 1000 },
        { key: "new", name: "Newer", time: 2000 },
      ])
    ),
    [
      { id: "new", title: "Newer", icon: null, time: 2000 },
      { id: "old", title: "Older", icon: null, time: 1000 },
    ],
    "Files come most recently touched first, without an icon"
  );
  Assert.equal(parseRecentFiles({ error: true }), null, "Not an answer");
});

add_task(async function test_fetch_flow() {
  const tab = addFigmaTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  stubFigmaApi(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    ZenIntegrationsManager.status(contextKey).error,
    "sign-in",
    "Landing on the login page means no session"
  );

  stubFigmaApi(sandbox, integration, {
    files: [{ key: "k1", name: "Mockups" }],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  const status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, null);
  Assert.deepEqual(
    status.items.map(item => item.title),
    ["Mockups"]
  );
  BrowserTestUtils.removeTab(tab);
});
