/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  parsePullUrl: "resource:///modules/zen/integrations/ZenGithubPulls.sys.mjs",
});

add_task(async function test_only_live_folder_tabs_are_anchors() {
  await ZenIntegrationsManager.init();
  const inFolder = addPullTab();
  Assert.ok(
    ZenIntegrationsManager.isAnchorTab(inFolder),
    "A live folder's pull request tab"
  );
  const integration = ZenIntegrationsManager.integrationFor(inFolder);
  Assert.equal(integration.contextKey, "github-pull:0:zen-browser/desktop#42");
  Assert.equal(integration.kind, "pull");
  Assert.ok(
    ZenIntegrationsManager.isActive(integration),
    "On without any prompt or pref"
  );
  Assert.equal(integration.composeUrl, null);
  forgetContext(integration.contextKey);
  BrowserTestUtils.removeTab(inFolder);

  const plain = addPullTab("https://github.com/zen-browser/desktop/pull/43", {
    inLiveFolder: false,
  });
  Assert.ok(
    !ZenIntegrationsManager.isAnchorTab(plain),
    "A pinned pull request tab on its own gets nothing"
  );
  BrowserTestUtils.removeTab(plain);

  const issue = addPullTab("https://github.com/zen-browser/desktop/issues/42");
  Assert.ok(
    !ZenIntegrationsManager.isAnchorTab(issue),
    "Issues are not pull requests"
  );
  BrowserTestUtils.removeTab(issue);
});

add_task(function test_helpers() {
  Assert.deepEqual(
    parsePullUrl(Services.io.newURI("https://github.com/a/b/pull/7/checks")),
    { repo: "a/b", number: 7 }
  );
  Assert.equal(
    parsePullUrl(Services.io.newURI("https://github.com/a/b/pulls")),
    null
  );
  const item = pullItem(dashboardPull(1, { id: "PR_1", title: "Ship it" }));
  Assert.equal(item.url, "https://github.com/zen-browser/desktop/pull/1");
  Assert.equal(item.avatarUrl, "https://github.com/alice.png?size=40");
  Assert.equal(item.state, "OPEN");
  const bot = pullItem(dashboardPull(4, { author: "dependabot[bot]" }));
  Assert.equal(bot.author, "dependabot", "A bot is named without its [bot]");
  Assert.equal(
    bot.avatarUrl,
    "https://github.com/dependabot.png?size=40",
    "And its avatar is not under one either"
  );
});

add_task(async function test_reads_the_live_folder_without_fetching() {
  const tab = addPullTab("https://github.com/zen-browser/desktop/pull/7");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  registerCleanupFunction(() => forgetContext(contextKey));
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  const fetchStub = sandbox.stub(integration, "fetch");

  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.deepEqual(
    ZenIntegrationsManager.status(contextKey).items,
    [],
    "Nothing until a live folder has it"
  );

  fakeGithubLiveFolder([
    pullItem(dashboardPull(7, { id: "PR_7", title: "From the folder" })),
  ]);
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    ZenIntegrationsManager.status(contextKey).items[0].title,
    "From the folder"
  );
  Assert.equal(fetchStub.callCount, 0, "Never fetches on its own");
  BrowserTestUtils.removeTab(tab);
});
