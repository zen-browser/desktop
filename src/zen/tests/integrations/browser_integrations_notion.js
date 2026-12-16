/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_matching_tabs() {
  await ZenIntegrationsManager.init();
  const cases = [
    [
      "https://app.notion.com/p/Welcome-4320",
      "notion:0:app.notion.com",
      "https://app.notion.com",
    ],
    [
      "https://www.notion.so/zen/Roadmap-1234",
      "notion:0:www.notion.so",
      "https://www.notion.so",
    ],
    ["https://www.notion.com/product", null, null],
  ];
  for (const [url, expected, origin] of cases) {
    const tab = addNotionTab(url);
    const integration = ZenIntegrationsManager.integrationFor(tab);
    Assert.equal(
      integration?.contextKey ?? null,
      expected,
      `${url} resolves to ${expected}`
    );
    if (integration) {
      Assert.equal(integration.displayName, "Notion");
      Assert.equal(integration.kind, "pages");
      Assert.equal(integration.homeUrl, `${origin}/`);
      Assert.equal(integration.composeUrl, `${origin}/new`, "A new page");
      Assert.equal(
        integration.itemUrl({
          id: "422245c5-3d78-8041-9e5a-e36592f6151b",
          title: "Today's Reminders",
        }),
        `${origin}/p/Today-s-Reminders-422245c53d7880419e5ae36592f6151b`,
        "A page opens on the host the tab uses, under its title slug"
      );
      Assert.equal(
        integration.itemUrl({ id: "4320100a-719f-8000-98f8-ed1ffbac809a" }),
        `${origin}/p/4320100a719f800098f8ed1ffbac809a`,
        "An untitled page opens by its bare id"
      );
      forgetContext(integration.contextKey);
    }
    BrowserTestUtils.removeTab(tab);
  }
});

add_task(function test_parsing() {
  Assert.deepEqual(
    workspacesOf(
      notionUserContent([
        { id: "b", name: "Side" },
        { id: "a", name: "Main" },
      ])
    ),
    [
      { id: "b", name: "Side" },
      { id: "a", name: "Main" },
    ],
    "Workspaces come unwrapped, in sidebar order"
  );
  Assert.deepEqual(workspacesOf({}), [], "No record map, no workspaces");
  Assert.deepEqual(
    parseRecentPages(
      notionRecentPages([
        { id: "old", name: "Older", time: 1000 },
        { id: "new", name: "Newer", icon: "🚀", time: 2000 },
      ])
    ),
    [
      { id: "new", title: "Newer", icon: "🚀", time: 2000 },
      { id: "old", title: "Older", icon: "", time: 1000 },
    ],
    "Pages come most recently visited first"
  );
  Assert.deepEqual(parseRecentPages({ error: "x" }), []);
});

add_task(async function test_fetch_flow() {
  const tab = addNotionTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  stubNotionApi(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  let status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, "sign-in", "A 401 means no session");

  const fetchStub = stubNotionApi(sandbox, integration, {
    workspaces: [
      { id: "space-1", name: "Zen" },
      { id: "space-2", name: "Side" },
    ],
    pages: [{ id: "p1", name: "Roadmap", icon: "🗺️" }],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, null);
  Assert.deepEqual(
    status.items.map(item => item.title),
    ["Roadmap"],
    "The recent pages are kept"
  );
  Assert.deepEqual(
    integration.config.workspace,
    { id: "space-1", name: "Zen" },
    "The first workspace is remembered"
  );
  Assert.equal(fetchStub.callCount, 2, "User content, then the pages");

  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    fetchStub.callCount,
    3,
    "The workspace is not looked up again, only the pages"
  );

  stubNotionApi(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(ZenIntegrationsManager.status(contextKey).error, "sign-in");
  Assert.equal(
    integration.config.workspace,
    undefined,
    "Signing out forgets the workspace"
  );
  BrowserTestUtils.removeTab(tab);
});
