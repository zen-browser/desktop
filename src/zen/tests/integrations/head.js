/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  ZenIntegrationsManager:
    "resource:///modules/zen/integrations/ZenIntegrationsManager.sys.mjs",
  findAccountEmail:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  messageIdOf: "resource:///modules/zen/integrations/ZenGmailFeed.sys.mjs",
  nsZenGoogleCalendarIntegration:
    "resource:///modules/zen/integrations/GoogleCalendarIntegration.sys.mjs",
  nsZenIntegration:
    "resource:///modules/zen/integrations/ZenIntegration.sys.mjs",
  parseAgenda:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  parseInboxFeed: "resource:///modules/zen/integrations/ZenGmailFeed.sys.mjs",
  parseTimeRange:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  sinon: "resource://testing-common/Sinon.sys.mjs",
});

const DAY_MS = 24 * 60 * 60 * 1000;

// The harness aborts on any connection that leaves the machine, and a tab
// inserted under the pointer can open its panel before a test has stubbed
// the fetch, so every fetch fails until a test answers it.
add_setup(() => {
  const { prototype } = nsZenIntegration;
  const realFetch = prototype.fetch;
  prototype.fetch = async () => {
    throw new Error("No network in tests");
  };
  registerCleanupFunction(() => {
    prototype.fetch = realFetch;
  });
});

function todayAt(hours, minutes = 0) {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function inHours(hours, minutes = 0) {
  const date = new Date();
  date.setMinutes(0, 0, 0);
  date.setTime(date.getTime() + (hours * 60 + minutes) * 60000);
  return date;
}

function inMinutes(minutes) {
  return new Date(Date.now() + minutes * 60000);
}

/** Whether a time still falls on today, for rows meant to sit past the window. */
function isToday(date) {
  return date.getDate() === new Date().getDate();
}

/** "9:30am – 10:15am", as the English agenda page prints a time column. */
function agendaTime(start, end) {
  const clock = date =>
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })
      .format(date)
      .toLowerCase()
      .replace(" ", "");
  return `${clock(start)} – ${clock(end)}`;
}

function agendaRow(eid, title, time = "") {
  return { eid, title, time };
}

/** The agenda page with one day holding the rows. */
function agendaHtml(rows) {
  const events = rows
    .map(
      ({ eid, title, time }) =>
        `<tr class="event"><td class="event-time">${time}</td>` +
        `<td class="event-eventInfo"><div class="event-summary">` +
        `<a class="event-link" href="event?eid=${eid}&amp;ctz=Europe/Madrid" target="_blank">` +
        `<span class="event-summary">${title}</span></a></div></td></tr>`
    )
    .join("");
  return (
    `<html><body><div class="view-container">` +
    `<div class="date-section date-section-even date-section-0"><div class="date">Today</div>` +
    `<table class="events">${events}</table></div></div></body></html>`
  );
}

function appPageHtml(email) {
  return (
    `<html><body><a aria-label="Google Account: Mauro (${email})" href="#"></a>` +
    `<img src="https://lh3.googleusercontent.com/a/x"/></body></html>`
  );
}

function stubCalendarPages(
  sandbox,
  integration,
  {
    email = "me@example.com",
    accounts = { 0: email },
    rows = [],
    signedIn = true,
  } = {}
) {
  if (Object.hasOwn(integration, "fetch")) {
    integration.fetch.restore();
  }
  return sandbox.stub(integration, "fetch").callsFake(async url => {
    if (!signedIn) {
      return {
        status: 200,
        finalUrl: "https://accounts.google.com/ServiceLogin",
        text: "",
      };
    }
    const slot = /\/calendar\/u\/(\d+)\/r$/.exec(url)?.[1];
    if (slot !== undefined) {
      // Google answers an unused slot with the first account's page.
      const page = appPageHtml(accounts[slot] ?? accounts[0]);
      return { status: 200, finalUrl: url, text: page };
    }
    Assert.ok(url.includes("/htmlembed?"), `An agenda page is fetched: ${url}`);
    return { status: 200, finalUrl: url, text: agendaHtml(rows) };
  });
}

/** An unread message in the inbox feed. */
function feedEntry(
  id,
  {
    sender = "Someone",
    email = "someone@example.com",
    subject = "Hello",
    snippet = "",
    time = new Date(),
  } = {}
) {
  return { id, sender, email, subject, snippet, time };
}

function escapeXml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inboxFeedXml(email, entries) {
  const items = entries
    .map(
      ({ id, sender, email: from, subject, snippet, time }) =>
        `<entry><title>${escapeXml(subject)}</title>` +
        `<summary>${escapeXml(snippet)}</summary>` +
        `<link rel="alternate" href="https://mail.google.com/mail?account_id=${email}&amp;message_id=${id}&amp;view=conv&amp;extsrc=atom" type="text/html"/>` +
        `<modified>${time.toISOString()}</modified><issued>${time.toISOString()}</issued>` +
        `<id>tag:gmail.google.com,2004:${id}</id>` +
        `<author><name>${escapeXml(sender)}</name><email>${from}</email></author></entry>`
    )
    .join("");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<feed version="0.3" xmlns="http://purl.org/atom/ns#">` +
    `<title>Gmail - Inbox for ${email}</title>` +
    `<tagline>New messages in your Gmail Inbox</tagline>` +
    `<fullcount>${entries.length}</fullcount>` +
    `<link rel="alternate" href="https://mail.google.com/mail/u/0" type="text/html"/>` +
    `<modified>${new Date().toISOString()}</modified>${items}</feed>`
  );
}

function stubGmailFeeds(
  sandbox,
  integration,
  { accounts = { 0: "me@example.com" }, entries = [], signedIn = true } = {}
) {
  if (Object.hasOwn(integration, "fetch")) {
    integration.fetch.restore();
  }
  return sandbox.stub(integration, "fetch").callsFake(async url => {
    if (!signedIn) {
      return { status: 401, finalUrl: url, text: "" };
    }
    const slot = /\/mail\/u\/(\d+)\/feed\/atom$/.exec(url)?.[1];
    Assert.notEqual(slot, undefined, `An inbox feed is fetched: ${url}`);
    // Google answers an unused slot with the first account's feed.
    const email = accounts[slot] ?? accounts[0];
    return { status: 200, finalUrl: url, text: inboxFeedXml(email, entries) };
  });
}

/** A pinned lazy tab, removed when the test file ends. */
function addIntegrationTab(url, { essential = false } = {}) {
  const tab = BrowserTestUtils.addTab(gBrowser, url, {
    createLazyBrowser: true,
    skipAnimation: true,
  });
  if (essential) {
    gZenPinnedTabManager.addToEssentials(tab);
  } else {
    gBrowser.pinTab(tab);
  }
  registerCleanupFunction(() => {
    if (!tab.closing && tab.isConnected) {
      BrowserTestUtils.removeTab(tab);
    }
  });
  return tab;
}

function addCalendarTab(
  url = "https://calendar.google.com/calendar/u/0/r",
  options = {}
) {
  return addIntegrationTab(url, options);
}

function addGmailTab(url = "https://mail.google.com/mail/u/0/#inbox", options) {
  return addIntegrationTab(url, options);
}

/** Drops everything a test stored for a context. */
function forgetContext(contextKey) {
  const integration = ZenIntegrationsManager.integrations.get(contextKey);
  if (integration) {
    integration.config = {};
    ZenIntegrationsManager.saveConfig(integration);
  }
  ZenIntegrationsManager.integrations.delete(contextKey);
  ZenIntegrationsManager.setPillEnabled(contextKey, true);
}

function optInPrefs({
  type = "google-calendar",
  enabled = true,
  prompted = true,
} = {}) {
  return SpecialPowers.pushPrefEnv({
    set: [
      [`zen.integrations.${type}.enabled`, enabled],
      [`zen.integrations.${type}.prompted`, prompted],
    ],
  });
}
