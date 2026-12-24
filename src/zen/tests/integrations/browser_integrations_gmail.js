/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_matching_tabs() {
  await ZenIntegrationsManager.init();
  const cases = [
    ["https://mail.google.com/mail/u/0/#inbox", "gmail:0:0"],
    ["https://mail.google.com/mail/u/1/#inbox/18c", "gmail:0:1"],
    ["https://mail.google.com/", "gmail:0:0"],
    ["https://outlook.live.com/mail/", null],
  ];
  for (const [url, expected] of cases) {
    const tab = addGmailTab(url);
    const integration = ZenIntegrationsManager.integrationFor(tab);
    Assert.equal(
      integration?.contextKey ?? null,
      expected,
      `${url} resolves to ${expected}`
    );
    if (integration) {
      const base = `https://mail.google.com/mail/u/${integration.scope}`;
      Assert.equal(integration.displayName, "Gmail");
      Assert.equal(integration.kind, "messages");
      Assert.equal(integration.homeUrl, `${base}/#inbox`);
      Assert.equal(integration.composeUrl, `${base}/#inbox?compose=new`);
      Assert.equal(
        integration.itemUrl({ id: "18c" }),
        `${base}/#inbox/18c`,
        "A conversation opens on the same account slot"
      );
      forgetContext(integration.contextKey);
    }
    BrowserTestUtils.removeTab(tab);
  }
});

add_task(async function test_follows_the_tabs_account() {
  const lazy = addGmailTab("https://mail.google.com/mail/u/0/#inbox");
  Assert.equal(
    ZenIntegrationsManager.integrationFor(lazy).contextKey,
    "gmail:0:0",
    "An unloaded tab stands for its pinned page"
  );
  Assert.ok(!lazy.linkedPanel, "Without loading it to ask where it is");
  forgetContext("gmail:0:0");
  BrowserTestUtils.removeTab(lazy);

  const tab = BrowserTestUtils.addTab(gBrowser, "about:blank", {
    skipAnimation: true,
  });
  tab._zenPinnedInitialState = {
    entry: { url: "https://mail.google.com/mail/u/0/#inbox" },
  };
  const showing = spec => {
    Object.defineProperty(tab.linkedBrowser, "currentURI", {
      value: Services.io.newURI(spec),
      configurable: true,
    });
  };
  const cases = [
    ["https://mail.google.com/mail/u/1/#inbox", "gmail:0:1"],
    ["https://mail.google.com/mail/u/2/#search/zen", "gmail:0:2"],
    ["https://accounts.google.com/signin", "gmail:0:0"],
    ["https://calendar.google.com/calendar/u/3/r", "gmail:0:0"],
  ];
  for (const [spec, expected] of cases) {
    showing(spec);
    Assert.equal(
      ZenIntegrationsManager.integrationFor(tab).contextKey,
      expected,
      `A tab showing ${spec} stands for ${expected}`
    );
    forgetContext(expected);
  }
  delete tab.linkedBrowser.currentURI;
  BrowserTestUtils.removeTab(tab);
});

add_task(function test_feed_parsing() {
  const newer = new Date("2026-12-09T10:00:00Z");
  const older = new Date("2026-12-08T10:00:00Z");
  const feed = parseInboxFeed(
    inboxFeedXml("me@example.com", [
      feedEntry("b", {
        sender: "Older",
        email: "older@example.com",
        subject: "Second",
        snippet: "Later",
        time: older,
      }),
      feedEntry("a", {
        sender: "Newer",
        email: "newer@example.com",
        subject: "First & foremost",
        snippet: "Soon",
        time: newer,
      }),
    ])
  );
  Assert.equal(feed.email, "me@example.com", "The feed names its account");
  Assert.deepEqual(
    feed.messages,
    [
      {
        id: "a",
        title: "First & foremost",
        snippet: "Soon",
        sender: "Newer",
        senderEmail: "newer@example.com",
        time: newer.getTime(),
      },
      {
        id: "b",
        title: "Second",
        snippet: "Later",
        sender: "Older",
        senderEmail: "older@example.com",
        time: older.getTime(),
      },
    ],
    "Messages come newest first with their entities decoded"
  );
  Assert.deepEqual(
    parseInboxFeed(inboxFeedXml("me@example.com", [])).messages,
    [],
    "An empty inbox is an empty list"
  );
  Assert.equal(
    parseInboxFeed("<html><body>Sign in</body></html>"),
    null,
    "A page that is not a feed is rejected"
  );
  Assert.equal(
    messageIdOf(
      "https://mail.google.com/mail?account_id=x&message_id=18c5&view=conv"
    ),
    "18c5"
  );
});

add_task(async function test_fetch_flow() {
  const tab = addGmailTab("https://mail.google.com/mail/u/1/#inbox");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  stubGmailFeeds(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  let status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(
    status.error,
    "sign-in",
    "The feed answering 401 means no session in this container"
  );
  Assert.deepEqual(status.items, []);

  const fetchStub = stubGmailFeeds(sandbox, integration, {
    accounts: { 0: "home@example.com", 1: "work@example.com" },
    entries: [feedEntry("18c", { subject: "Hi" })],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, null);
  Assert.deepEqual(
    status.items.map(item => item.title),
    ["Hi"],
    "The unread messages are kept"
  );
  Assert.deepEqual(
    integration.accounts,
    [
      { slot: 0, email: "home@example.com" },
      { slot: 1, email: "work@example.com" },
    ],
    "Every signed-in account is found, stopping where slots repeat"
  );
  Assert.equal(
    fetchStub.callCount,
    4,
    "Three slots to find the accounts, then the chosen inbox"
  );
  Assert.ok(
    fetchStub.lastCall.args[0].includes("/mail/u/1/feed/atom"),
    "A /u/1/ tab reads the second account's inbox"
  );
  Assert.ok(
    fetchStub.lastCall.args[0].endsWith("/feed/atom/%5Esq_ig_i_personal"),
    "Only the Primary category, so promotions and social mail stay out"
  );

  fetchStub.resetHistory();
  integration.useAccount(0);
  Assert.deepEqual(
    ZenIntegrationsManager.status(contextKey).items,
    [],
    "Switching account drops the other account's messages at once"
  );
  await TestUtils.waitForCondition(
    () =>
      fetchStub.called && !ZenIntegrationsManager.status(contextKey).loading,
    "Choosing another account fetches at once"
  );
  Assert.equal(integration.slot, 0);
  Assert.ok(
    fetchStub.lastCall.args[0].includes("/mail/u/0/feed/atom"),
    "And reads that account's inbox from then on"
  );
  Assert.equal(
    integration.itemUrl({ id: "18c" }),
    "https://mail.google.com/mail/u/0/#inbox/18c",
    "Conversations open on the chosen account"
  );

  stubGmailFeeds(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(ZenIntegrationsManager.status(contextKey).error, "sign-in");
  Assert.deepEqual(
    integration.accounts,
    [],
    "Signing out forgets the accounts, since someone else may sign in"
  );
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_account_signed_in_later_is_found() {
  const tab = addGmailTab("https://mail.google.com/mail/u/2/#inbox");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  let fetchStub = stubGmailFeeds(sandbox, integration, {
    accounts: { 0: "home@example.com" },
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.ok(
    fetchStub.lastCall.args[0].includes("/mail/u/0/feed/atom"),
    "With one account signed in, the tab falls back to it"
  );

  fetchStub = stubGmailFeeds(sandbox, integration, {
    accounts: {
      0: "home@example.com",
      1: "work@example.com",
      2: "side@example.com",
    },
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.ok(
    fetchStub.lastCall.args[0].includes("/mail/u/2/feed/atom"),
    "Once its account signs in, the tab reads its own inbox"
  );
  Assert.equal(integration.slot, 2);
});

add_task(async function test_accounts_named_in_the_url() {
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  const accounts = {
    0: "home@example.com",
    1: "work@example.com",
    2: "side@example.com",
  };
  const home = ZenIntegrationsManager.integrationFor(
    addGmailTab("https://mail.google.com/mail/u/0/#inbox")
  );
  for (const [url, slot] of [
    ["https://mail.google.com/mail/u/Work@example.com/#inbox", 1],
    ["https://mail.google.com/mail/?authuser=2#inbox", 2],
  ]) {
    const integration = ZenIntegrationsManager.integrationFor(addGmailTab(url));
    registerCleanupFunction(() => forgetContext(integration.contextKey));
    Assert.notEqual(
      integration.contextKey,
      home.contextKey,
      `${url} gets a panel of its own`
    );
    const fetchStub = stubGmailFeeds(sandbox, integration, { accounts });
    await ZenIntegrationsManager.refresh(integration, { force: true });
    Assert.ok(
      fetchStub.lastCall.args[0].includes(`/mail/u/${slot}/feed/atom`),
      `${url} reads its own account's inbox`
    );
  }
});
