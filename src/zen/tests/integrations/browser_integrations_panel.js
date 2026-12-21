/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function hoverTab(tab) {
  EventUtils.synthesizeMouseAtCenter(tab, { type: "mousemove" });
  EventUtils.synthesizeMouseAtCenter(tab, { type: "mouseover" });
}

function leaveTab() {
  const anchor = document.getElementById("urlbar");
  EventUtils.synthesizeMouseAtCenter(anchor, { type: "mousemove" });
  EventUtils.synthesizeMouseAtCenter(anchor, { type: "mouseover" });
}

async function settleLayout() {
  for (let i = 0; i < 3; i++) {
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
}

async function openPanelFor(tab) {
  const { panel } = gZenIntegrationsUI;
  for (let attempt = 0; attempt < 10 && panel.state !== "open"; attempt++) {
    await settleLayout();
    hoverTab(tab);
    await Promise.race([
      BrowserTestUtils.waitForEvent(panel, "popupshown"),
      // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
      new Promise(resolve => setTimeout(resolve, 300)),
    ]);
  }
  Assert.equal(panel.state, "open", "The panel opened on hover");
}

async function closePanel() {
  const hidden = BrowserTestUtils.waitForEvent(
    gZenIntegrationsUI.panel,
    "popuphidden"
  );
  leaveTab();
  await hidden;
}

add_task(async function test_panel_shows_events() {
  const ui = gZenIntegrationsUI;
  const tab = addCalendarTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  await optInPrefs({ prompted: false });
  stubCalendarPages(sandbox, integration, { signedIn: false });
  await openPanelFor(tab);
  Assert.equal(
    ui.panel.querySelector(".zen-integrations-message-text")?.dataset.l10nId,
    "zen-integrations-prompt-events",
    "Until the user has answered, the panel offers to enable previews"
  );
  Assert.ok(
    ui.panel.querySelector(".zen-integrations-compose").hidden &&
      ui.panel.querySelector(".zen-integrations-settings").hidden,
    "Without the action buttons"
  );
  Assert.equal(
    ui.panel.querySelector(".zen-integrations-message-icon")?.src,
    "chrome://browser/content/zen-images/favicons/calendar.svg",
    "Under the service's icon"
  );
  const enable = ui.panel.querySelector(".zen-raised-button");
  Assert.equal(enable?.dataset.action, "enable");
  Assert.equal(
    ui.panel.querySelector(".zen-ghost-button")?.dataset.action,
    "dismiss",
    "With a quiet way to say never"
  );
  EventUtils.synthesizeMouseAtCenter(enable, {});
  await TestUtils.waitForCondition(
    () =>
      ui.panel.querySelector(".zen-integrations-message-text")?.dataset
        .l10nId === "zen-integrations-sign-in-events",
    "Enabling fetches at once; without a Google session the panel asks to sign in"
  );
  Assert.ok(ZenIntegrationsManager.isActive(integration), "And it stays on");
  Assert.equal(
    ui.panel.querySelector(".zen-raised-button")?.dataset.action,
    "home",
    "With a raised button that opens the calendar"
  );
  const tabRect = tab.getBoundingClientRect();
  const panelRect = ui.panel.getBoundingClientRect();
  Assert.ok(
    panelRect.left > tabRect.right &&
      panelRect.top < tabRect.top &&
      panelRect.bottom > tabRect.bottom,
    `A pinned tab's panel sits a little off its middle (tab ${tabRect.right},${tabRect.top}-${tabRect.bottom}; panel ${panelRect.left},${panelRect.top}-${panelRect.bottom})`
  );
  await closePanel();

  stubCalendarPages(sandbox, integration, {
    rows: [
      agendaRow("a", "Design review", agendaTime(inMinutes(5), inMinutes(45))),
      agendaRow(
        "b",
        "Overlapping call",
        agendaTime(inMinutes(25), inMinutes(55))
      ),
      agendaRow("c", "Offsite"),
    ],
  });

  await openPanelFor(tab);
  await TestUtils.waitForCondition(
    () => ui.panel.querySelectorAll(".zen-integrations-event").length === 2,
    "Opening the panel fetches the agenda and draws the two events in the window"
  );
  const events = [...ui.panel.querySelectorAll(".zen-integrations-event")];
  Assert.deepEqual(
    events.map(event =>
      event.style.getPropertyValue("--zen-integrations-event-columns")
    ),
    ["2", "2"],
    "Overlapping events share the width"
  );
  Assert.equal(
    ui.panel.querySelectorAll(".zen-integrations-hour").length,
    integration.eventsWindow.hours,
    "One row per hour of the window"
  );
  Assert.equal(
    ui.panel.querySelectorAll(".zen-integrations-chip").length,
    1,
    "The all-day event is a chip"
  );
  Assert.ok(
    !ui.panel.querySelector(".zen-integrations-compose").hidden &&
      !ui.panel.querySelector(".zen-integrations-settings").hidden,
    "The new event and options buttons show"
  );
  for (const button of ui.panel.querySelectorAll(".zen-integrations-action")) {
    const box = button.getBoundingClientRect();
    const icon = button
      .querySelector(".toolbarbutton-icon")
      .getBoundingClientRect();
    Assert.less(
      Math.abs(box.left + box.width / 2 - (icon.left + icon.width / 2)),
      1,
      "The icon is centred horizontally"
    );
    Assert.less(
      Math.abs(box.top + box.height / 2 - (icon.top + icon.height / 2)),
      1,
      "And vertically"
    );
  }
  const fill = getComputedStyle(events[0]).backgroundColor;
  Assert.notEqual(
    fill,
    "rgba(0, 0, 0, 0)",
    "An event without a calendar color is tinted with the accent"
  );
  Assert.ok(
    tab.hasAttribute("zen-integrations-open"),
    "The anchor tab is marked while the panel is open"
  );

  const switchStub = sandbox
    .stub(gZenWorkspaces, "switchTabIfNeeded")
    .resolves();
  const loadStub = sandbox.stub(integration, "loadInTab");
  let hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  EventUtils.synthesizeMouseAtCenter(events[0], {});
  await hidden;
  await TestUtils.waitForCondition(
    () => loadStub.called,
    "Clicking an event opens it in the tab"
  );
  Assert.ok(
    switchStub.calledWith(tab),
    "The calendar tab is selected first, switching space if needed"
  );
  Assert.deepEqual(
    loadStub.firstCall.args,
    [tab, "https://calendar.google.com/calendar/u/0/r/eventedit/a"],
    "Then the event's page loads on the tab's account"
  );
  Assert.ok(
    !tab.hasAttribute("zen-integrations-open"),
    "The mark goes with the panel"
  );

  await openPanelFor(tab);
  loadStub.resetHistory();
  hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  EventUtils.synthesizeMouseAtCenter(
    ui.panel.querySelector(".zen-integrations-compose"),
    {}
  );
  await hidden;
  await TestUtils.waitForCondition(
    () => loadStub.called,
    "The plus button opens a new event"
  );
  Assert.deepEqual(loadStub.firstCall.args, [
    tab,
    "https://calendar.google.com/calendar/u/0/r/eventedit",
  ]);

  await openPanelFor(tab);
  const menu = document.getElementById("zen-integrations-menu");
  const menuShown = BrowserTestUtils.waitForEvent(menu, "popupshown");
  EventUtils.synthesizeMouseAtCenter(
    ui.panel.querySelector(".zen-integrations-settings"),
    {}
  );
  await menuShown;
  Assert.ok(
    menu.querySelector(".zen-integrations-account").hidden,
    "One account means no account submenu"
  );
  const updated = menu.querySelector(".zen-integrations-updated");
  await TestUtils.waitForCondition(
    () => updated.dataset.l10nId === "zen-integrations-menu-updated-now",
    "The options say the items were just fetched"
  );
  Assert.ok(
    !updated.hidden && updated.getAttribute("disabled") === "true",
    "As a disabled item"
  );
  const meetings = menu.querySelector(".zen-integrations-meetings");
  Assert.ok(
    !meetings.hidden && meetings.getAttribute("checked") === "true",
    "A calendar's options offer the meeting reminder, on by default"
  );
  const menuHidden = BrowserTestUtils.waitForEvent(menu, "popuphidden");
  menu.activateItem(meetings);
  await menuHidden;
  Assert.ok(
    !Services.prefs.getBoolPref("zen.integrations.meeting-reminder.enabled"),
    "Unchecking it turns the reminder off"
  );
  Services.prefs.clearUserPref("zen.integrations.meeting-reminder.enabled");
  const menuReshown = BrowserTestUtils.waitForEvent(menu, "popupshown");
  EventUtils.synthesizeMouseAtCenter(
    ui.panel.querySelector(".zen-integrations-settings"),
    {}
  );
  await menuReshown;
  hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  menu.querySelector('[data-action="disable"]').doCommand();
  await hidden;
  Assert.ok(
    !ZenIntegrationsManager.isActive(integration),
    "The options menu turns calendar previews off"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_essential_pill() {
  // The agenda only ever lists today, and the pill needs events a few
  // minutes either side of now.
  if (!isToday(inMinutes(-10)) || !isToday(inMinutes(35))) {
    info("Skipping around midnight");
    return;
  }
  const ui = gZenIntegrationsUI;
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/7/r", {
    essential: true,
  });
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  stubCalendarPages(sandbox, integration, {
    rows: [
      agendaRow("soon", "Stand-up", agendaTime(inMinutes(5), inMinutes(35))),
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await TestUtils.waitForCondition(
    () => tab.querySelector(".zen-integrations-pill"),
    "An event five minutes away puts a pill on the Essential"
  );
  let pill = tab.querySelector(".zen-integrations-pill");
  Assert.equal(pill.dataset.l10nId, "zen-integrations-pill-in");
  Assert.ok(
    [4, 5].includes(JSON.parse(pill.dataset.l10nArgs).minutes),
    "The pill counts down to the event"
  );

  stubCalendarPages(sandbox, integration, {
    rows: [
      agendaRow(
        "started",
        "Stand-up",
        agendaTime(inMinutes(-9), inMinutes(21))
      ),
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  pill = tab.querySelector(".zen-integrations-pill");
  Assert.equal(pill.dataset.l10nId, "zen-integrations-pill-ago");
  Assert.ok(
    [9, 10].includes(JSON.parse(pill.dataset.l10nArgs).minutes),
    "The pill counts up from the start"
  );

  Services.prefs.setBoolPref(
    "zen.integrations.meeting-countdown.enabled",
    false
  );
  ui.updatePills();
  Assert.ok(
    !tab.querySelector(".zen-integrations-pill"),
    "Show Time to Next Meeting can be turned off on its own"
  );
  Services.prefs.clearUserPref("zen.integrations.meeting-countdown.enabled");
  ui.updatePills();
  Assert.ok(tab.querySelector(".zen-integrations-pill"), "And back on");

  await optInPrefs({ enabled: false });
  ui.updatePills();
  Assert.ok(
    !tab.querySelector(".zen-integrations-pill") &&
      !tab.hasAttribute("zen-integrations-pill"),
    "Turning previews off removes the pill"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_tab_tooltip_yields_to_the_panel() {
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/6/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));
  stubCalendarPages(sandbox, integration);
  const tooltip = document.getElementById("tabbrowser-tab-tooltip");

  await openPanelFor(tab);
  tooltip.openPopup(tab);
  Assert.equal(
    tooltip.state,
    "closed",
    "No tab tooltip while the panel speaks for the tab"
  );
  await closePanel();

  await optInPrefs({ enabled: false });
  await settleLayout();
  hoverTab(tab);
  const tooltipShown = BrowserTestUtils.waitForEvent(tooltip, "popupshown");
  tooltip.openPopup(tab);
  await tooltipShown;
  Assert.equal(tooltip.state, "open", "With previews off the tooltip is back");
  tooltip.hidePopup();
  leaveTab();
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_dismissed_prompt_stays_quiet() {
  const ui = gZenIntegrationsUI;
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/5/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  registerCleanupFunction(() => forgetContext(integration.contextKey));
  await optInPrefs({ prompted: false });

  await openPanelFor(tab);
  const hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  ui.panel.querySelector('[data-action="dismiss"]').click();
  await hidden;
  Assert.ok(
    !Services.prefs.getBoolPref("zen.integrations.google-calendar.enabled") &&
      Services.prefs.getBoolPref("zen.integrations.google-calendar.prompted"),
    "Don’t ask again turns previews off for good"
  );
  await settleLayout();
  hoverTab(tab);
  // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
  await new Promise(resolve => setTimeout(resolve, 300));
  Assert.notEqual(ui.panel.state, "open", "And the panel stays quiet");
  leaveTab();
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_panel_shows_messages() {
  const ui = gZenIntegrationsUI;
  const tab = addGmailTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(contextKey));

  await optInPrefs({ type: "gmail" });
  stubGmailFeeds(sandbox, integration, {
    entries: [
      feedEntry("18c1", {
        sender: "Ali Partovi",
        subject: "Neo & Noteworthy",
        snippet: "Enjoy our monthly recap!",
        time: inMinutes(-5),
      }),
      feedEntry("18c0", {
        sender: "Canada Running Series",
        subject: "",
        time: new Date(Date.now() - 26 * 60 * 60 * 1000),
      }),
    ],
  });
  await openPanelFor(tab);
  await TestUtils.waitForCondition(
    () => ui.panel.querySelectorAll(".zen-integrations-mail").length === 2,
    "Opening the panel fetches the inbox feed and lists the messages"
  );
  const [first, second] = ui.panel.querySelectorAll(".zen-integrations-mail");
  Assert.equal(
    first.querySelector(".zen-integrations-mail-sender").textContent,
    "Ali Partovi"
  );
  Assert.equal(
    first.querySelector(".zen-integrations-mail-age").dataset.l10nId,
    "zen-integrations-age-minutes",
    "A fresh message shows its age in minutes"
  );
  Assert.equal(
    first.querySelector(".zen-integrations-mail-subject").textContent,
    "Neo & Noteworthy"
  );
  Assert.equal(
    first.querySelector(".zen-integrations-mail-snippet").textContent,
    "Enjoy our monthly recap!"
  );
  Assert.equal(
    second.querySelector(".zen-integrations-mail-age").dataset.l10nId,
    "zen-integrations-age-days",
    "An older one in days"
  );
  Assert.equal(
    second.querySelector(".zen-integrations-mail-subject").dataset.l10nId,
    "zen-integrations-mail-no-subject",
    "A message without a subject says so"
  );
  Assert.ok(
    !second.querySelector(".zen-integrations-mail-snippet"),
    "And no snippet row without a snippet"
  );
  Assert.ok(
    !ui.panel.querySelector(".zen-integrations-compose").hidden,
    "The new message button shows"
  );
  Assert.equal(
    document
      .getElementById("zen-integrations-menu")
      .querySelector('[data-action="disable"]').dataset.l10nId,
    "zen-integrations-menu-disable-messages",
    "The options menu speaks of inbox previews"
  );

  // The events task's stub lives until the file ends.
  gZenWorkspaces.switchTabIfNeeded.restore?.();
  const switchStub = sandbox
    .stub(gZenWorkspaces, "switchTabIfNeeded")
    .resolves();
  const loadStub = sandbox.stub(integration, "loadInTab");
  let hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  EventUtils.synthesizeMouseAtCenter(
    ui.panel.querySelector(".zen-integrations-compose"),
    {}
  );
  await hidden;
  await TestUtils.waitForCondition(
    () => loadStub.called,
    "The plus button opens a new message"
  );
  Assert.deepEqual(loadStub.firstCall.args, [
    tab,
    "https://mail.google.com/mail/u/0/#inbox?compose=new",
  ]);

  await openPanelFor(tab);
  loadStub.resetHistory();
  hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  EventUtils.synthesizeMouseAtCenter(
    ui.panel.querySelector(".zen-integrations-mail"),
    {}
  );
  await hidden;
  await TestUtils.waitForCondition(
    () => loadStub.called,
    "Clicking a message opens it in the tab"
  );
  Assert.ok(switchStub.calledWith(tab));
  Assert.deepEqual(
    loadStub.firstCall.args,
    [tab, "https://mail.google.com/mail/u/0/#inbox/18c1"],
    "The conversation opens on the tab's account"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_no_pill_for_mail() {
  const ui = gZenIntegrationsUI;
  const tab = addGmailTab("https://mail.google.com/mail/u/3/#inbox", {
    essential: true,
  });
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(integration.contextKey));

  await optInPrefs({ type: "gmail" });
  stubGmailFeeds(sandbox, integration, {
    entries: [feedEntry("18c2", { time: inMinutes(-1) })],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  ui.updatePills();
  Assert.ok(
    !tab.querySelector(".zen-integrations-pill"),
    "Mail never puts a countdown pill on an Essential"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_pinned_tab_sublabels() {
  const ui = gZenIntegrationsUI;
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());

  await optInPrefs({ type: "gmail" });
  const mail = addGmailTab("https://mail.google.com/mail/u/4/#inbox");
  const mailIntegration = ZenIntegrationsManager.integrationFor(mail);
  registerCleanupFunction(() => forgetContext(mailIntegration.contextKey));
  stubGmailFeeds(sandbox, mailIntegration, {
    entries: [feedEntry("a"), feedEntry("b")],
  });
  await ZenIntegrationsManager.refresh(mailIntegration, { force: true });
  await TestUtils.waitForCondition(
    () => mail.getAttribute("zen-show-sublabel") === "2 unread",
    "A pinned mail tab counts its unread messages under its title"
  );
  Assert.equal(
    mail.querySelector(".zen-tab-sublabel").dataset.l10nArgs,
    JSON.stringify({ tabSubtitle: "2 unread" })
  );

  stubGmailFeeds(sandbox, mailIntegration, { entries: [] });
  await ZenIntegrationsManager.refresh(mailIntegration, { force: true });
  await TestUtils.waitForCondition(
    () => !mail.hasAttribute("zen-show-sublabel"),
    "An empty inbox takes the sublabel away"
  );
  Assert.equal(
    mail.querySelector(".zen-tab-sublabel").dataset.l10nArgs,
    JSON.stringify({ tabSubtitle: "zen-default-pinned" }),
    "Leaving the default hint behind"
  );
  await SpecialPowers.popPrefEnv();

  if (!isToday(inMinutes(60))) {
    info("Skipping the events part around midnight");
    return;
  }
  const calendar = addCalendarTab("https://calendar.google.com/calendar/u/5/r");
  const integration = ZenIntegrationsManager.integrationFor(calendar);
  const { contextKey } = integration;
  registerCleanupFunction(() => forgetContext(contextKey));
  stubCalendarPages(sandbox, integration, {
    rows: [
      agendaRow("later", "Retro", agendaTime(inMinutes(50), inMinutes(60))),
      agendaRow("soon", "Stand-up", agendaTime(inMinutes(25), inMinutes(40))),
      agendaRow("day", "Holiday"),
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await TestUtils.waitForCondition(
    () =>
      /^Stand-up in 2[45]m$/.test(calendar.getAttribute("zen-show-sublabel")),
    "A pinned calendar tab names the next timed event and when it starts"
  );
  Assert.ok(
    !calendar.querySelector(".zen-integrations-pill"),
    "Only Essentials get the pill"
  );

  Services.prefs.setBoolPref(
    "zen.integrations.meeting-countdown.enabled",
    false
  );
  ui.updatePills();
  await TestUtils.waitForCondition(
    () => !calendar.hasAttribute("zen-show-sublabel"),
    "Show Time to Next Meeting turns the sublabel off too"
  );
  Services.prefs.clearUserPref("zen.integrations.meeting-countdown.enabled");
});

add_task(async function test_panel_shows_pages() {
  const ui = gZenIntegrationsUI;
  const tab = addNotionTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(integration.contextKey));

  stubNotionApi(sandbox, integration, {
    pages: [
      { id: "p1", name: "Roadmap", icon: "🗺️", time: inMinutes(-3).getTime() },
      { id: "p2", name: "Notes", time: inMinutes(-90).getTime() },
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await openPanelFor(tab);
  const rows = ui.panel.querySelectorAll(".zen-integrations-page");
  Assert.equal(rows.length, 2, "The recent pages are listed");
  Assert.equal(rows[0].localName, "button");
  Assert.equal(
    rows[0].querySelector(".zen-integrations-page-icon").textContent,
    "🗺️"
  );
  Assert.ok(
    rows[1].querySelector(".zen-integrations-page-icon").hasAttribute("empty"),
    "A page without an emoji gets the default icon"
  );
  Assert.equal(
    rows[0].querySelector(".zen-integrations-page-title").textContent,
    "Roadmap"
  );
  Assert.equal(
    rows[0].querySelector(".zen-integrations-page-age").dataset.l10nId,
    "zen-integrations-age-minutes-ago",
    "Pages spell their age out"
  );
  Assert.equal(
    rows[1].querySelector(".zen-integrations-page-age").dataset.l10nId,
    "zen-integrations-age-hours-ago"
  );
  Assert.ok(
    !ui.panel.querySelector(".zen-integrations-compose").hidden,
    "The new page button shows"
  );
  Assert.ok(
    !tab.hasAttribute("zen-show-sublabel"),
    "Pages put nothing under the tab title"
  );

  gZenWorkspaces.switchTabIfNeeded.restore?.();
  sandbox.stub(gZenWorkspaces, "switchTabIfNeeded").resolves();
  const loadStub = sandbox.stub(integration, "loadInTab");
  const hidden = BrowserTestUtils.waitForEvent(ui.panel, "popuphidden");
  EventUtils.synthesizeMouseAtCenter(rows[0], {});
  await hidden;
  await TestUtils.waitForCondition(() => loadStub.called);
  Assert.deepEqual(loadStub.firstCall.args, [
    tab,
    "https://app.notion.com/p/Roadmap-p1",
  ]);
});

add_task(async function test_context_menu_toggle_survives_native_order() {
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/9/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const { contextKey } = integration;
  registerCleanupFunction(() => forgetContext(contextKey));
  const menu = document.getElementById("tabContextMenu");
  const item = document.getElementById("context_zenIntegrationsPill");

  const openMenu = async () => {
    const shown = BrowserTestUtils.waitForEvent(menu, "popupshown");
    EventUtils.synthesizeMouseAtCenter(tab, { type: "contextmenu" });
    await shown;
  };
  const closeMenu = async () => {
    const hidden = BrowserTestUtils.waitForEvent(menu, "popuphidden");
    menu.hidePopup();
    await hidden;
  };

  await openMenu();
  Assert.ok(!item.hidden, "The option shows for a pinned calendar tab");
  Assert.equal(item.getAttribute("checked"), "true", "And starts on");
  await closeMenu();
  Assert.equal(TabContextMenu.contextTab, null);
  item.removeAttribute("checked");
  item.doCommand();
  Assert.ok(
    !Services.prefs.getBoolPref("zen.integrations.meeting-countdown.enabled"),
    "Unchecking after the menu closed still turns it off"
  );

  await openMenu();
  Assert.ok(!item.hasAttribute("checked"), "The menu shows it off");
  await closeMenu();
  item.setAttribute("checked", "true");
  item.doCommand();
  await openMenu();
  Assert.equal(
    item.getAttribute("checked"),
    "true",
    "Turned back on, the menu shows it on, as a native menu needs"
  );
  await closeMenu();
  item.setAttribute("checked", "true");
  item.doCommand();
  Assert.ok(
    Services.prefs.getBoolPref("zen.integrations.meeting-countdown.enabled"),
    "And back on"
  );
});

add_task(async function test_panel_shows_files() {
  const ui = gZenIntegrationsUI;
  const tab = addFigmaTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  registerCleanupFunction(() => forgetContext(integration.contextKey));

  stubFigmaApi(sandbox, integration, {
    files: [
      { key: "k1", name: "Recents and Sharing", time: inMinutes(-2).getTime() },
      { key: "k2", name: "Drafts", time: inMinutes(-3).getTime() },
    ],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await openPanelFor(tab);
  const rows = ui.panel.querySelectorAll(".zen-integrations-page");
  Assert.equal(rows.length, 2, "The recent files are listed");
  Assert.ok(
    !rows[0].querySelector(".zen-integrations-page-icon"),
    "Files have no icon column"
  );
  Assert.equal(
    rows[0].querySelector(".zen-integrations-page-title").textContent,
    "Recents and Sharing"
  );
  Assert.equal(
    rows[0].querySelector(".zen-integrations-page-age").dataset.l10nId,
    "zen-integrations-age-minutes-ago"
  );
  Assert.ok(
    !ui.panel.querySelector(".zen-integrations-compose").hidden,
    "The new file button shows"
  );
  await closePanel();
});

add_task(async function test_panel_shows_a_pull_request() {
  const ui = gZenIntegrationsUI;
  const tab = addPullTab();
  const integration = ZenIntegrationsManager.integrationFor(tab);
  registerCleanupFunction(() => forgetContext(integration.contextKey));

  fakeGithubLiveFolder([
    {
      ...pullItem(
        dashboardPull(42, {
          id: "PR_42",
          title: "gh-1058: Stay in the current space",
          author: "lolcatatonia",
        })
      ),
      avatarUrl: "",
    },
  ]);
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await openPanelFor(tab);
  const card = ui.panel.querySelector(".zen-integrations-pull");
  Assert.ok(card, "The pull request card is drawn");
  Assert.equal(card.localName, "button");
  Assert.equal(
    card.querySelector(".zen-integrations-pull-title").textContent,
    "gh-1058: Stay in the current space"
  );
  Assert.ok(
    !card.querySelector(".zen-integrations-pull-avatar"),
    "No avatar without a URL for one"
  );
  Assert.ok(
    card
      .querySelector(".zen-integrations-pull-meta")
      .textContent.includes("lolcatatonia")
  );
  Assert.equal(
    card.querySelector(".zen-integrations-pull-status").dataset.l10nId,
    "zen-integrations-pull-open"
  );
  Assert.ok(
    card
      .querySelector(".zen-integrations-pull-meta")
      .textContent.includes("#42")
  );
  Assert.ok(
    ui.panel.querySelector(".zen-integrations-compose").hidden,
    "Nothing to compose"
  );
  Assert.ok(
    ui.panel.querySelector(".zen-integrations-settings").hidden,
    "And no options, there is nothing to set"
  );
  await closePanel();
});

add_task(async function test_hovering_another_tab_reopens_the_panel() {
  const ui = gZenIntegrationsUI;
  const first = addCalendarTab("https://calendar.google.com/calendar/u/11/r");
  const second = addCalendarTab("https://calendar.google.com/calendar/u/12/r");
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  for (const tab of [first, second]) {
    const integration = ZenIntegrationsManager.integrationFor(tab);
    registerCleanupFunction(() => forgetContext(integration.contextKey));
    stubCalendarPages(sandbox, integration, {
      rows: [
        agendaRow(
          tab === first ? "a" : "b",
          tab === first ? "First" : "Second"
        ),
      ],
    });
    await ZenIntegrationsManager.refresh(integration, { force: true });
  }
  await settleLayout();
  await openPanelFor(first);
  Assert.equal(
    ui.panel.querySelector(".zen-integrations-chip").textContent,
    "First"
  );

  let hidden = false;
  ui.panel.addEventListener("popuphidden", () => (hidden = true), {
    once: true,
  });
  const shown = BrowserTestUtils.waitForEvent(ui.panel, "popupshown");
  hoverTab(second);
  await shown;
  Assert.ok(hidden, "Hovering another tab closes the panel first");
  Assert.ok(!first.hasAttribute("zen-integrations-open"));
  Assert.ok(second.hasAttribute("zen-integrations-open"), "Then reopens it");
  Assert.equal(
    ui.panel.querySelector(".zen-integrations-chip").textContent,
    "Second",
    "And redraws it for that tab"
  );
  await TestUtils.waitForCondition(() => {
    const panel = ui.panel.getBoundingClientRect();
    const tab = second.getBoundingClientRect();
    return panel.top < tab.bottom && panel.bottom > tab.top;
  }, "Sitting beside the new tab");
  await closePanel();
});

add_task(async function test_no_panel_for_a_pull_request_without_data() {
  const ui = gZenIntegrationsUI;
  const tab = addPullTab("https://github.com/zen-browser/desktop/pull/99");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  registerCleanupFunction(() => forgetContext(integration.contextKey));

  await ZenIntegrationsManager.refresh(integration, { force: true });
  Assert.deepEqual(
    ZenIntegrationsManager.status(integration.contextKey).items,
    []
  );
  await settleLayout();
  hoverTab(tab);
  // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
  await new Promise(resolve => setTimeout(resolve, 300));
  Assert.equal(
    ui.panel.state,
    "closed",
    "Until the live folder has fetched the pull request, hovering shows nothing"
  );
  leaveTab();
});

add_task(async function test_join_button_shows_before_the_meeting() {
  const ui = gZenIntegrationsUI;
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/13/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  registerCleanupFunction(() => forgetContext(integration.contextKey));
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  const meeting = (minutes, id) => ({
    ...agendaRow(
      id,
      "Sync with the whole hardware and software team about the launch plan",
      agendaTime(inMinutes(minutes), inMinutes(minutes + 30))
    ),
    hangoutLink: "https://meet.google.com/abc-defg-hij",
  });

  stubCalendarPages(sandbox, integration, { rows: [meeting(8, "soon")] });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await openPanelFor(tab);
  Assert.ok(
    ui.panel.querySelector(".zen-integrations-join-meeting"),
    "A meeting starting in a few minutes can already be joined"
  );
  Assert.deepEqual(
    JSON.parse(
      ui.panel.querySelector(".zen-integrations-join-meeting").dataset.l10nArgs
    ),
    {
      title:
        "Sync with the whole hardware and software team about the launch plan",
    },
    "The button names the meeting it joins"
  );
  const banner = ui.panel.querySelector(".zen-integrations-join-meeting");
  Assert.lessOrEqual(
    banner.getBoundingClientRect().right,
    ui.panel.querySelector(".zen-integrations-body").getBoundingClientRect()
      .right,
    "The meeting's name fits in the panel"
  );
  await closePanel();

  stubCalendarPages(sandbox, integration, { rows: [meeting(40, "later")] });
  await ZenIntegrationsManager.refresh(integration, { force: true });
  await openPanelFor(tab);
  Assert.ok(
    !ui.panel.querySelector(".zen-integrations-join-meeting"),
    "One further out cannot yet"
  );
  await closePanel();
});

add_task(async function test_meeting_shows_under_the_essentials() {
  if (!isToday(inMinutes(-15)) || !isToday(inMinutes(45))) {
    info("Skipping around midnight");
    return;
  }
  const ui = gZenIntegrationsUI;
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/15/r", {
    essential: true,
  });
  const integration = ZenIntegrationsManager.integrationFor(tab);
  registerCleanupFunction(() => forgetContext(integration.contextKey));
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  // The test server answers example.com, so the meeting's tab really loads.
  const MEET_URL = "https://example.com/browser/zen/tests/meet-room";
  const meeting = (minutes, id, link = true) => ({
    ...agendaRow(
      id,
      "Cybertruck call",
      agendaTime(inMinutes(minutes), inMinutes(minutes + 30))
    ),
    ...(link ? { hangoutLink: MEET_URL } : {}),
  });
  const space = gZenWorkspaces.workspaceElement(gZenWorkspaces.activeWorkspace);
  const row = () =>
    space.querySelector(":scope > .zen-integrations-meeting:not([leaving])");
  const refreshWith = async rows => {
    stubCalendarPages(sandbox, integration, { rows });
    await ZenIntegrationsManager.refresh(integration, { force: true });
  };

  await refreshWith([meeting(4, "later")]);
  Assert.ok(!row(), "A meeting more than two minutes away is not offered");

  await refreshWith([meeting(1, "nolink", false)]);
  Assert.ok(!row(), "An event with nothing to join is not offered");

  await refreshWith([meeting(1, "soon")]);
  await TestUtils.waitForCondition(row, "A meeting about to start shows");
  Assert.equal(
    row().nextElementSibling,
    space.indicator,
    "It sits above the space's name, under the Essentials"
  );
  Assert.equal(
    row().querySelector(".zen-integrations-meeting-title").textContent,
    "Cybertruck call"
  );
  const shown = row();
  ui.updatePills();
  Assert.equal(row(), shown, "Updating again keeps the row it showed");

  Services.prefs.setBoolPref(
    "zen.integrations.meeting-countdown.enabled",
    false
  );
  ui.updatePills();
  Assert.equal(row(), shown, "Turning the Essential's countdown off keeps it");
  Services.prefs.clearUserPref("zen.integrations.meeting-countdown.enabled");

  await SpecialPowers.pushPrefEnv({
    set: [["zen.integrations.meeting-reminder.enabled", false]],
  });
  Assert.ok(!row(), "The reminder can be turned off");
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(row, "Turned back on, it shows again");

  const rows = () => space.querySelectorAll(".zen-integrations-meeting");
  await TestUtils.waitForCondition(
    () => rows().length === 1,
    "The row hidden by the pref has folded away"
  );
  const kept = row();
  await refreshWith([meeting(1.5, "next")]);
  Assert.equal(row(), kept, "Another meeting takes over the row in place");
  Assert.equal(
    rows().length,
    1,
    "Without a row folding away and another growing in its place"
  );

  row().querySelector(".zen-integrations-meeting-dismiss").click();
  Assert.ok(!row(), "The X dismisses the meeting");
  ui.updatePills();
  Assert.ok(!row(), "And it stays dismissed");

  await refreshWith([meeting(-12, "started")]);
  Assert.ok(!row(), "Ten minutes in, the meeting is no longer offered");

  await refreshWith([meeting(-3, "ongoing")]);
  await TestUtils.waitForCondition(row, "A meeting that just began shows");
  const openLinkIn = sandbox.spy(window, "openLinkIn");
  let fetchSite = null;
  const observer = subject => {
    const channel = subject.QueryInterface(Ci.nsIHttpChannel);
    if (channel.URI.spec === MEET_URL) {
      channel.visitRequestHeaders({
        visitHeader(name, value) {
          if (name.toLowerCase() === "sec-fetch-site") {
            fetchSite = value;
          }
        },
      });
    }
  };
  Services.obs.addObserver(observer, "http-on-examine-response");
  const opened = BrowserTestUtils.waitForNewTab(gBrowser, MEET_URL);
  row().querySelector(".zen-integrations-meeting-join").click();
  const meetTab = await opened;
  await TestUtils.waitForCondition(() => fetchSite, "The meeting was fetched");
  Services.obs.removeObserver(observer, "http-on-examine-response");
  const { triggeringPrincipal } = openLinkIn.lastCall.args[2];
  Assert.ok(
    !triggeringPrincipal.isSystemPrincipal &&
      triggeringPrincipal.origin === "https://calendar.google.com",
    "Join opens the meeting as a link from the calendar, not as a trusted load"
  );
  Assert.equal(
    fetchSite,
    "cross-site",
    "So the meeting's site sees a cross-site navigation, not a typed one"
  );
  openLinkIn.restore();
  await TestUtils.waitForCondition(
    () => !space.querySelector(".zen-integrations-meeting"),
    "Once its tab has the meeting open, the row leaves"
  );

  BrowserTestUtils.removeTab(meetTab);
  ui.updatePills();
  Assert.ok(!row(), "Once its row went away, the meeting is not offered again");
});

add_task(async function test_tab_hover_preview_yields_to_the_panel() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.tabs.hoverPreview.enabled", true],
      ["ui.tooltip.delay_ms", 0],
    ],
  });
  const ui = gZenIntegrationsUI;
  const tab = addCalendarTab("https://calendar.google.com/calendar/u/14/r");
  const integration = ZenIntegrationsManager.integrationFor(tab);
  registerCleanupFunction(() => forgetContext(integration.contextKey));
  const sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
  stubCalendarPages(sandbox, integration, {
    rows: [agendaRow("a", "Holiday")],
  });
  await ZenIntegrationsManager.refresh(integration, { force: true });

  const preview = document.getElementById("tab-preview-panel");
  let previewShown = false;
  const onShown = () => (previewShown = true);
  preview.addEventListener("popupshown", onShown);
  await openPanelFor(tab);
  // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
  await new Promise(resolve => setTimeout(resolve, 500));
  preview.removeEventListener("popupshown", onShown);
  Assert.ok(!previewShown, "Firefox's tab preview stays away from the panel");
  Assert.equal(preview.state, "closed");
  Assert.equal(ui.panel.state, "open");
  await closePanel();
  await SpecialPowers.popPrefEnv();
});
