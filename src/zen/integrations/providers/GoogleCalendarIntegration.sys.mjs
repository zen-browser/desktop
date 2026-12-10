// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { ZenIntegrationError } from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";
import {
  isSignInPage,
  nsZenGoogleIntegration,
} from "resource:///modules/zen/integrations/GoogleIntegration.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  findAccountEmail:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  parseAgenda:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  parseEvents:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
});

// Google Calendar's own web client reads events from this first-party endpoint
// with its public web key and the session's SAPISIDHASH over the calendar
// origin.
const CALENDAR_ORIGIN = "https://calendar.google.com";
const CALENDAR_WEB_KEY = "AIzaSyBNlYH01_9Hc5S1J9vuFmu2nUqBZJNAXxs";

async function sapisidHashHeader(userContextId) {
  const cookies = Services.cookies.getCookiesFromHost("google.com", {
    userContextId,
  });
  const cookieValue = name => cookies.find(c => c.name === name)?.value;
  const ts = Date.now();
  const hashOf = async value => {
    const digest = await crypto.subtle.digest(
      "SHA-1",
      new TextEncoder().encode(`${ts} ${value} ${CALENDAR_ORIGIN}`)
    );
    return Array.from(new Uint8Array(digest), byte =>
      byte.toString(16).padStart(2, "0")
    ).join("");
  };
  const parts = [];
  for (const [scheme, name] of [
    ["SAPISIDHASH", "SAPISID"],
    ["SAPISID1PHASH", "__Secure-1PAPISID"],
    ["SAPISID3PHASH", "__Secure-3PAPISID"],
  ]) {
    const value = cookieValue(name);
    if (value) {
      parts.push(`${scheme} ${ts}_${await hashOf(value)}`);
    }
  }
  return parts.join(" ");
}

function dateParam(ms) {
  const date = new Date(ms);
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * Today's Google Calendar events.
 */
export class nsZenGoogleCalendarIntegration extends nsZenGoogleIntegration {
  static type = "google-calendar";
  static kind = "events";
  static app = "calendar";

  static matches(uri) {
    return uri.host === "calendar.google.com";
  }

  get displayName() {
    return "Google Calendar";
  }

  get iconURL() {
    return "chrome://browser/content/zen-images/favicons/calendar.svg";
  }

  get #base() {
    return `https://calendar.google.com/calendar/u/${this.slot}`;
  }

  get homeUrl() {
    return `${this.#base}/r/day`;
  }

  get composeUrl() {
    return `${this.#base}/r/eventedit`;
  }

  itemUrl(item) {
    if (item.htmlLink) {
      return item.htmlLink;
    }
    return item.eid ? `${this.#base}/r/eventedit/${item.eid}` : this.homeUrl;
  }

  useAccount(slot) {
    delete this.config.source;
    super.useAccount(slot);
  }

  #signedOut() {
    delete this.config.source;
    this.forgetAccounts();
    return new ZenIntegrationError("sign-in");
  }

  /**
   * The account is named in the app page's account menu.
   *
   * @param {number} slot
   */
  async accountEmailAt(slot) {
    const { status, text, finalUrl } = await this.fetch(
      `https://calendar.google.com/calendar/u/${slot}/r`,
      { maxContentLength: 8 * 1024 * 1024 }
    );
    if (isSignInPage(finalUrl) || status === 401 || status === 403) {
      throw this.#signedOut();
    }
    if (status !== 200) {
      throw new ZenIntegrationError("failed", `HTTP ${status} for the app`);
    }
    return lazy.findAccountEmail(text);
  }

  /**
   * The calendar to list: the chosen account's own.
   *
   * @returns {Promise<string>}
   */
  async #source() {
    if (!this.config.source) {
      this.config.source = (await this.account()).email;
      this.manager.saveConfig(this);
    }
    return this.config.source;
  }

  async fetchItems() {
    const source = await this.#source();
    const { start, end } = this.eventsWindow;
    const items = await this.#fetchFromApi(source, start, end);
    if (items) {
      return items.filter(item => item.allDay || item.start < end);
    }
    return this.#fetchFromAgenda(source, end);
  }

  /**
   * Today's events from the Calendar web API.
   *
   * @param {string} source - The calendar to read, the account's own.
   * @param {number} start - The window's start, in ms.
   * @returns {Promise<object[] | null>}
   */
  async #fetchFromApi(source, start) {
    const auth = await sapisidHashHeader(this.userContextId);
    if (!auth) {
      return null;
    }
    const dayStart = new Date(start).setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const params = new URLSearchParams({
      calendarId: source,
      singleEvents: "true",
      maxResults: "400",
      sanitizeHtml: "true",
      key: CALENDAR_WEB_KEY,
      timeMin: new Date(dayStart).toISOString(),
      timeMax: dayEnd.toISOString(),
    });
    for (const type of ["default", "focusTime", "outOfOffice"]) {
      params.append("eventTypes", type);
    }
    const url =
      `https://clients6.google.com/calendar/v3/calendars/` +
      `${encodeURIComponent(source)}/events?${params}`;
    const { status, text, finalUrl } = await this.fetch(url, {
      headers: {
        Authorization: auth,
        Origin: CALENDAR_ORIGIN,
        "X-Goog-AuthUser": String(this.slot),
      },
    });
    if (isSignInPage(finalUrl) || status === 401) {
      throw this.#signedOut();
    }
    if (status !== 200) {
      return null;
    }
    try {
      return lazy.parseEvents(JSON.parse(text));
    } catch (error) {
      return null;
    }
  }

  /**
   * Today's events from the embeddable agenda page, the fallback with start
   * times only.
   *
   * @param {string} source - The calendar to read.
   * @param {number} end - The window's end, in ms.
   * @returns {Promise<object[]>}
   */
  async #fetchFromAgenda(source, end) {
    const dayStart = new Date().setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const dates = `${dateParam(dayStart)}/${dateParam(dayEnd.getTime())}`;
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const url =
      `${this.#base}/htmlembed?mode=AGENDA&hl=en&dates=${dates}` +
      `&ctz=${encodeURIComponent(timeZone)}&src=${encodeURIComponent(source)}`;
    const { status, text, finalUrl } = await this.fetch(url);
    if (isSignInPage(finalUrl) || status === 401 || status === 403) {
      throw this.#signedOut();
    }
    if (status === 404) {
      // The accounts changed under the tab; look them up again next time.
      delete this.config.source;
      this.forgetAccounts();
      throw new ZenIntegrationError("failed", "Calendar not found");
    }
    if (status !== 200) {
      throw new ZenIntegrationError("failed", `HTTP ${status} for the agenda`);
    }
    return lazy
      .parseAgenda(text, dayStart)
      .filter(item => item.allDay || item.start < end);
  }
}
