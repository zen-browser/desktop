/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_matching_tabs() {
  await ZenIntegrationsManager.init();
  const cases = [
    ["https://calendar.google.com/calendar/u/0/r", "google-calendar:0:0"],
    ["https://calendar.google.com/calendar/u/2/r/week", "google-calendar:0:2"],
    ["https://calendar.google.com/", "google-calendar:0:0"],
    ["https://outlook.office.com/calendar/view/week", null],
    ["https://example.com/calendar", null],
  ];
  for (const [url, expected] of cases) {
    const tab = addCalendarTab(url);
    const integration = ZenIntegrationsManager.integrationFor(tab);
    Assert.equal(
      integration?.contextKey ?? null,
      expected,
      `${url} resolves to ${expected}`
    );
    Assert.equal(
      ZenIntegrationsManager.isAnchorTab(tab),
      !!expected,
      `${url} is ${expected ? "" : "not "}an anchor tab`
    );
    if (integration) {
      const base = `https://calendar.google.com/calendar/u/${integration.scope}`;
      Assert.equal(
        integration.homeUrl,
        `${base}/r/day`,
        "Day view of that slot"
      );
      Assert.equal(integration.composeUrl, `${base}/r/eventedit`);
      Assert.equal(
        integration.itemUrl({ eid: "abc" }),
        `${base}/r/eventedit/abc`,
        "An event opens on the same account slot"
      );
      forgetContext(integration.contextKey);
    }
    BrowserTestUtils.removeTab(tab);
  }

  const unpinned = BrowserTestUtils.addTab(
    gBrowser,
    "https://calendar.google.com/",
    { createLazyBrowser: true, skipAnimation: true }
  );
  Assert.ok(
    !ZenIntegrationsManager.isAnchorTab(unpinned),
    "A tab that is neither pinned nor essential is not an anchor"
  );
  BrowserTestUtils.removeTab(unpinned);
});

add_task(async function test_provider_pref_disables_matching() {
  const tab = addCalendarTab();
  await SpecialPowers.pushPrefEnv({
    set: [["zen.integrations.google-calendar.enabled", false]],
  });
  Assert.ok(
    !ZenIntegrationsManager.isAnchorTab(tab),
    "The provider pref turns the calendar off"
  );
  await SpecialPowers.popPrefEnv();
  Assert.ok(ZenIntegrationsManager.isAnchorTab(tab), "And back on");
  forgetContext(ZenIntegrationsManager.integrationFor(tab).contextKey);
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_fetch_with_the_tabs_session() {
  const tab = addCalendarTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  await optInPrefs({ prompted: false });
  const idleStub = stubCalendarPages(sandbox, integration);
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    idleStub.callCount,
    0,
    "Nothing is fetched before the user opts in"
  );
  Assert.ok(!ZenIntegrationsManager.isActive(integration));
  await SpecialPowers.popPrefEnv();

  stubCalendarPages(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  let status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(
    status.error,
    "sign-in",
    "Being sent to the Google sign-in page means no session in this container"
  );
  Assert.deepEqual(integration.accounts, [], "No account was kept");

  // The agenda only ever lists today, so a row past the window exists only
  // while the evening leaves room for one.
  const beyond = isToday(inHours(8))
    ? [agendaRow("later", "Beyond", agendaTime(inHours(8), inHours(9)))]
    : [];
  const fetchStub = stubCalendarPages(sandbox, integration, {
    email: "mauro@example.com",
    rows: [
      agendaRow("day", "Holiday"),
      agendaRow("soon", "Soon", agendaTime(inHours(0, 5), inHours(0, 45))),
      ...beyond,
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, null);
  Assert.deepEqual(
    status.items.map(item => item.title),
    ["Holiday", "Soon"],
    "Today's all-day events and those starting inside the window are kept"
  );
  Assert.deepEqual(
    integration.accounts,
    [{ slot: 0, email: "mauro@example.com" }],
    "The signed-in account is learnt from the app page and kept"
  );
  Assert.equal(
    fetchStub.callCount,
    4,
    "The app page for each slot until one repeats, the calendars, then the events"
  );
  const eventsUrl = new URL(fetchStub.lastCall.args[0]);
  Assert.equal(
    eventsUrl.pathname,
    "/calendar/v3/calendars/mauro%40example.com/events",
    "The account's own calendar is read from the API"
  );
  Assert.equal(eventsUrl.searchParams.get("singleEvents"), "true");
  const { start, end } = integration.eventsWindow;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  Assert.equal(
    eventsUrl.searchParams.get("timeMin"),
    new Date(Math.min(start, today.getTime())).toISOString(),
    "From today's start, or the window's when it begins yesterday"
  );
  Assert.equal(
    eventsUrl.searchParams.get("timeMax"),
    new Date(Math.max(end, tomorrow.getTime())).toISOString(),
    "To tomorrow's start, counted in calendar days, or the window's end"
  );

  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    fetchStub.callCount,
    6,
    "The accounts are not looked up again, only the calendars and the agenda"
  );

  fetchStub.callsFake(async url => ({ status: 404, finalUrl: url, text: "" }));
  await ZenIntegrationsManager.refresh(integration, { force: true });
  status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, "failed", "A missing calendar is a failure");
  Assert.equal(status.items.length, 2, "The cached events stay");
  Assert.deepEqual(
    integration.accounts,
    [],
    "And the accounts are looked up again next time"
  );

  stubCalendarPages(sandbox, integration, { signedIn: false });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  status = ZenIntegrationsManager.status(contextKey);
  Assert.equal(status.error, "sign-in");
  Assert.equal(status.items.length, 0, "Signing out drops the cache");
  Assert.deepEqual(
    integration.accounts,
    [],
    "And forgets the accounts, since someone else may sign in"
  );

  await optInPrefs({ enabled: false });
  const disabledStub = stubCalendarPages(sandbox, integration);
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    disabledStub.callCount,
    0,
    "A turned off provider is not fetched"
  );
  await SpecialPowers.popPrefEnv();
  sandbox.restore();
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_accounts_per_tab() {
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/1/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  const fetchStub = stubCalendarPages(sandbox, integration, {
    accounts: { 0: "home@example.com", 1: "work@example.com" },
    rows: [agendaRow("a", "A", agendaTime(inHours(0, 5), inHours(0, 45)))],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.deepEqual(
    integration.accounts,
    [
      { slot: 0, email: "home@example.com" },
      { slot: 1, email: "work@example.com" },
    ],
    "Every signed-in account is found, stopping where slots repeat"
  );
  Assert.equal(
    integration.homeUrl,
    "https://calendar.google.com/calendar/u/1/r/day"
  );
  Assert.equal(
    new URL(fetchStub.lastCall.args[0]).searchParams.get("calendarId"),
    "work@example.com",
    "A /u/1/ tab shows the second account"
  );

  integration.useAccount(0);
  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.equal(
    new URL(fetchStub.lastCall.args[0]).searchParams.get("calendarId"),
    "home@example.com",
    "Choosing another account switches the calendar"
  );
  Assert.equal(
    integration.homeUrl,
    "https://calendar.google.com/calendar/u/0/r/day",
    "And where the tab's pages open"
  );
  Assert.equal(
    new URL(fetchStub.lastCall.args[0]).searchParams.get("calendarId"),
    "home@example.com"
  );
  sandbox.restore();
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_every_shown_calendar_is_read() {
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/0/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  const soon = agendaTime(inHours(0, 5), inHours(0, 45));
  const later = agendaTime(inHours(0, 10), inHours(0, 50));
  const shared = agendaRow("shared", "Shared", soon);
  const fetchStub = stubCalendarPages(sandbox, integration, {
    email: "me@example.com",
    calendars: [
      {
        id: "school@group.calendar.google.com",
        selected: true,
        backgroundColor: "#16a765",
        rows: [agendaRow("study", "Study", later), shared],
      },
      {
        id: "me@example.com",
        primary: true,
        selected: true,
        backgroundColor: "#9fe1e7",
        rows: [agendaRow("standup", "Standup", soon), shared],
      },
      {
        id: "unticked@group.calendar.google.com",
        selected: false,
        rows: [agendaRow("off", "Unticked", soon)],
      },
      {
        id: "hidden@group.calendar.google.com",
        selected: true,
        hidden: true,
        rows: [agendaRow("gone", "Hidden", soon)],
      },
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  const { items } = ZenIntegrationsManager.status(contextKey);
  Assert.deepEqual(
    items.map(item => item.title).sort(),
    ["Shared", "Standup", "Study"],
    "Every calendar ticked in Calendar's sidebar is read, each event once"
  );
  Assert.deepEqual(
    fetchStub.args
      .map(([url]) => new URL(url).searchParams.get("calendarId"))
      .filter(Boolean)
      .sort(),
    ["me@example.com", "school@group.calendar.google.com"],
    "Unticked and hidden calendars are not fetched"
  );
  const colorOf = title => items.find(item => item.title === title).color;
  Assert.equal(
    colorOf("Study"),
    "#16a765",
    "Other calendars keep their colour"
  );
  Assert.equal(colorOf("Standup"), "", "The account's own calendar does not");
  Assert.equal(colorOf("Shared"), "", "A shared event is kept as the own one");
  ZenIntegrationsManager.invalidate(contextKey);
  sandbox.restore();
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_stale_results_are_thrown_away() {
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/2/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));
  const late = [{ id: "late", title: "Late", start: 1, end: 2 }];

  let answer = Promise.withResolvers();
  const fetchStub = sandbox
    .stub(integration, "fetchItems")
    .returns(answer.promise);
  let refreshed = ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.ok(ZenIntegrationsManager.status(contextKey).loading);
  ZenIntegrationsManager.invalidate(contextKey);
  Assert.ok(
    !ZenIntegrationsManager.status(contextKey).loading,
    "Invalidating, as switching account or opting out do, disowns the request"
  );
  answer.resolve(late);
  await refreshed;
  Assert.deepEqual(
    ZenIntegrationsManager.status(contextKey).items,
    [],
    "What it brings back is thrown away"
  );

  answer = Promise.withResolvers();
  fetchStub.returns(answer.promise);
  refreshed = ZenIntegrationsManager.refresh(integration, { force: true });
  await optInPrefs({ enabled: false });
  answer.resolve(late);
  await refreshed;
  Assert.deepEqual(
    ZenIntegrationsManager.status(contextKey).items,
    [],
    "A provider turned off while fetching keeps nothing either"
  );
  await SpecialPowers.popPrefEnv();
  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_private_windows_are_left_alone() {
  const win = await BrowserTestUtils.openNewBrowserWindow({ private: true });
  const tab = BrowserTestUtils.addTab(
    win.gBrowser,
    "https://calendar.google.com/calendar/u/0/r",
    { createLazyBrowser: true, skipAnimation: true }
  );
  win.gBrowser.pinTab(tab);
  Assert.ok(
    !ZenIntegrationsManager.isAnchorTab(tab),
    "A pinned tab in a private window gets no preview, since a fetch would carry the normal session's cookies"
  );
  await BrowserTestUtils.closeWindow(win);
});

add_task(function test_no_previews_without_a_key() {
  const uri = Services.io.newURI("https://calendar.google.com/calendar/u/0/r");
  Assert.ok(nsZenGoogleCalendarIntegration.matches(uri), "With a key");
  Assert.equal(
    nsZenGoogleCalendarIntegration.usableKey("no-google-calendar-api-key"),
    "",
    "A build without the key file gets a placeholder, which is no key"
  );
  Assert.equal(nsZenGoogleCalendarIntegration.usableKey(undefined), "");
  Assert.equal(
    nsZenGoogleCalendarIntegration.usableKey("AIza-test"),
    "AIza-test"
  );
});
