/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  ZenIntegrationsManager:
    "resource:///modules/zen/integrations/ZenIntegrationsManager.sys.mjs",
  ZenLiveFoldersManager:
    "resource:///modules/zen/ZenLiveFoldersManager.sys.mjs",
  findAccountEmail:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  messageIdOf: "resource:///modules/zen/integrations/ZenGmailFeed.sys.mjs",
  nsZenGoogleCalendarIntegration:
    "resource:///modules/zen/integrations/GoogleCalendarIntegration.sys.mjs",
  nsZenIntegration:
    "resource:///modules/zen/integrations/ZenIntegration.sys.mjs",
  parseEvents:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  parseInboxFeed: "resource:///modules/zen/integrations/ZenGmailFeed.sys.mjs",
  parseRecentFiles: "resource:///modules/zen/integrations/ZenFigmaApi.sys.mjs",
  parseRecentPages: "resource:///modules/zen/integrations/ZenNotionApi.sys.mjs",
  pullItem: "resource:///modules/zen/integrations/ZenGithubPulls.sys.mjs",
  workspacesOf: "resource:///modules/zen/integrations/ZenNotionApi.sys.mjs",
  sinon: "resource://testing-common/Sinon.sys.mjs",
});

const DAY_MS = 24 * 60 * 60 * 1000;

// The harness aborts on any connection that leaves the machine, and a tab
// inserted under the pointer can open its panel before a test has stubbed
// the fetch, so every fetch fails until a test answers it.
add_setup(() => {
  // Test builds get no key file; any key turns the calendar on.
  const keyStub = sinon
    .stub(nsZenGoogleCalendarIntegration, "webKey")
    .get(() => "test-calendar-key");
  registerCleanupFunction(() => keyStub.restore());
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

/** A timed event's span, for agendaRow. */
function agendaTime(start, end) {
  return { start, end };
}

/** An event as the Calendar web API lists it; no time makes it all-day. */
function agendaRow(eid, title, time = null) {
  const day = date =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return {
    id: eid,
    status: "confirmed",
    summary: title,
    htmlLink: `https://calendar.google.com/calendar/u/0/r/eventedit/${eid}`,
    start: time ? { dateTime: time.start.toISOString() } : { date: day(today) },
    end: time ? { dateTime: time.end.toISOString() } : { date: day(tomorrow) },
  };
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
    calendars = null,
    signedIn = true,
  } = {}
) {
  if (Object.hasOwn(integration, "fetch")) {
    integration.fetch.restore();
  }
  if (Object.hasOwn(integration, "authorization")) {
    integration.authorization.restore();
  }
  sandbox
    .stub(integration, "authorization")
    .resolves(signedIn ? "SAPISIDHASH 1_test" : "");
  return sandbox.stub(integration, "fetch").callsFake(async (url, options) => {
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
    if (url.includes("/calendar/v3/users/me/calendarList?")) {
      const own = accounts[options.headers["X-Goog-AuthUser"]] ?? accounts[0];
      return {
        status: 200,
        finalUrl: url,
        text: JSON.stringify({
          items: (
            calendars ?? [{ id: own, primary: true, selected: true }]
          ).map(({ rows: _rows, ...calendar }) => calendar),
        }),
      };
    }
    Assert.ok(
      url.startsWith("https://clients6.google.com/calendar/v3/calendars/"),
      `The events are fetched: ${url}`
    );
    const calendarId = new URL(url).searchParams.get("calendarId");
    const listed = calendars?.find(calendar => calendar.id === calendarId);
    return {
      status: 200,
      finalUrl: url,
      text: JSON.stringify({ items: listed?.rows ?? rows }),
    };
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
    const slot = /\/mail\/u\/(\d+)\/feed\/atom\/%5Esq_ig_i_personal$/.exec(
      url
    )?.[1];
    Assert.notEqual(slot, undefined, `An inbox feed is fetched: ${url}`);
    // Google answers an unused slot with the first account's feed.
    const email = accounts[slot] ?? accounts[0];
    return { status: 200, finalUrl: url, text: inboxFeedXml(email, entries) };
  });
}

/** A loadUserContent answer listing the workspaces, in Notion's nested record form. */
function notionUserContent(workspaces) {
  const space = {};
  const space_view = {};
  workspaces.forEach(({ id, name }, index) => {
    space[id] = { value: { value: { id, name, version: 1 }, role: "editor" } };
    space_view[`view-${index}`] = {
      value: { value: { id: `view-${index}`, space_id: id }, role: "editor" },
    };
  });
  return { recordMap: { __version__: 3, space, space_view } };
}

/** A getRecentPageVisits answer. */
function notionRecentPages(pages) {
  return {
    pages: pages.map(({ id, name, icon = "", time = Date.now() }) => ({
      id,
      name,
      iconEmoji: icon,
      visitedAt: time,
    })),
    spaceRole: "editor",
    recordMap: {},
  };
}

/**
 * Answers the Notion integration's POSTs
 *
 * @returns {sinon.SinonStub}
 */
function stubNotionApi(
  sandbox,
  integration,
  {
    workspaces = [{ id: "space-1", name: "Zen" }],
    pages = [],
    signedIn = true,
  } = {}
) {
  if (Object.hasOwn(integration, "fetch")) {
    integration.fetch.restore();
  }
  return sandbox.stub(integration, "fetch").callsFake(async (url, options) => {
    if (!signedIn) {
      return {
        status: 401,
        finalUrl: url,
        text: '{"name":"UnauthorizedError"}',
      };
    }
    const path = /\/api\/v3\/(\w+)$/.exec(url)?.[1];
    Assert.ok(path, `A Notion API call: ${url}`);
    Assert.equal(typeof options.body, "string", "Sent as a POST with a body");
    const request = JSON.parse(options.body);
    let answer;
    if (path === "loadUserContent") {
      answer = notionUserContent(workspaces);
    } else if (path === "getRecentPageVisits") {
      Assert.equal(
        request.spaceId,
        workspaces[0].id,
        "For the first workspace"
      );
      answer = notionRecentPages(pages);
    } else {
      return { status: 400, finalUrl: url, text: "{}" };
    }
    return { status: 200, finalUrl: url, text: JSON.stringify(answer) };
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

function addNotionTab(url = "https://app.notion.com/", options) {
  return addIntegrationTab(url, options);
}

function addFigmaTab(url = "https://www.figma.com/files/recent", options) {
  return addIntegrationTab(url, options);
}

/** A recent_files answer from Figma. */
function figmaRecentFiles(files) {
  return {
    error: false,
    status: 200,
    meta: {
      recent_files: files.map(({ key, name, time = Date.now() }) => ({
        key,
        name,
        touched_at: new Date(time).toISOString(),
        updated_at: new Date(time).toISOString(),
        team_id: "team-1",
        folder_id: "folder-1",
      })),
      recent_repos: [],
    },
    i18n: null,
  };
}

/**
 * Answers the Figma integration's fetch of the recent files.
 *
 * @returns {sinon.SinonStub}
 */
/** A pull request as the GitHub dashboard JSON lists it. */
function dashboardPull(
  number,
  {
    repo = "zen-browser/desktop",
    title = "Change",
    author = "alice",
    id = `PR_${number}`,
    state = "OPEN",
    isDraft = false,
  } = {}
) {
  return {
    id,
    number,
    repoNameWithOwner: repo,
    title,
    author: { displayLogin: author },
    permalink: `https://github.com/${repo}/pull/${number}`,
    state,
    displayState: state,
    isDraft,
    commentCount: 0,
    updatedAt: new Date().toISOString(),
  };
}

/** A pinned pull request tab, marked as a live folder item unless told not to. */
function addPullTab(
  url = "https://github.com/zen-browser/desktop/pull/42",
  { inLiveFolder = true, ...options } = {}
) {
  const tab = addIntegrationTab(url, options);
  if (inLiveFolder) {
    tab.setAttribute("zen-live-folder-item-id", `test:${url}`);
  }
  return tab;
}

/** Pretends a GitHub live folder fetched the given pull request items. */
function fakeGithubLiveFolder(details) {
  const folder = {
    constructor: { type: "github" },
    items: details.map(entry => ({
      id: `${entry.repo}#${entry.number}`,
      details: entry,
    })),
  };
  ZenLiveFoldersManager.liveFolders.set("test-github-folder", folder);
  registerCleanupFunction(() =>
    ZenLiveFoldersManager.liveFolders.delete("test-github-folder")
  );
  return folder;
}

function stubFigmaApi(
  sandbox,
  integration,
  { files = [], signedIn = true } = {}
) {
  if (Object.hasOwn(integration, "fetch")) {
    integration.fetch.restore();
  }
  return sandbox.stub(integration, "fetch").callsFake(async url => {
    if (!signedIn) {
      return { status: 200, finalUrl: "https://www.figma.com/login", text: "" };
    }
    Assert.ok(url.endsWith("/api/recent_files"), `Recent files: ${url}`);
    return {
      status: 200,
      finalUrl: url,
      text: JSON.stringify(figmaRecentFiles(files)),
    };
  });
}

/** Drops everything a test stored for a context. */
function forgetContext(contextKey) {
  const integration = ZenIntegrationsManager.integrations.get(contextKey);
  if (integration) {
    integration.config = {};
    ZenIntegrationsManager.saveConfig(integration);
  }
  ZenIntegrationsManager.integrations.delete(contextKey);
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
