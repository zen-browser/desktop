// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";
import { ZenIntegrationError } from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";
import {
  isSignInPage,
  nsZenGoogleIntegration,
} from "resource:///modules/zen/integrations/GoogleIntegration.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  findAccountEmail:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  parseEvents:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
});

// Google Calendar's own web client reads events from this first-party endpoint
// with its web key and the session's SAPISIDHASH over the calendar origin.
// The key comes from a key file at build time, like Mozilla's keys.
const CALENDAR_ORIGIN = "https://calendar.google.com";

/**
 * Today's Google Calendar events.
 */
export class nsZenGoogleCalendarIntegration extends nsZenGoogleIntegration {
  static type = "google-calendar";
  static kind = "events";
  static app = "calendar";

  static get webKey() {
    return this.usableKey(AppConstants.MOZ_GOOGLE_CALENDAR_API_KEY);
  }

  /**
   * @param {string} [key] - What the build substituted for the key.
   * @returns {string} The key, or an empty string for the placeholder a
   *   build without the key file gets.
   */
  static usableKey(key = "") {
    return key.startsWith("no-") && key.endsWith("-key") ? "" : key;
  }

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

  #signedOut() {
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
   * The Authorization header Google's web client signs its calendar
   * requests with, from the session cookies of this container.
   *
   * @returns {Promise<string>} Empty when the container has no session.
   */
  async authorization() {
    const cookies = Services.cookies.getCookiesFromHost("google.com", {
      userContextId: this.userContextId,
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

  async fetchItems() {
    await this.account();
    const { start, end } = this.eventsWindow;
    const calendars = await this.#calendars();
    const lists = await Promise.all(
      calendars.map(async calendar => {
        const items = await this.#fetchEvents(calendar.id, start, end);
        if (!calendar.primary && calendar.backgroundColor) {
          for (const item of items) {
            item.color = calendar.backgroundColor;
          }
        }
        return items;
      })
    );
    const seen = new Set();
    const now = Date.now();
    return lists
      .flat()
      .filter(item => !seen.has(item.id) && seen.add(item.id))
      .filter(item => (item.allDay ? item.end > now : item.start < end))
      .sort(
        (a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start
      );
  }

  /**
   * A call to the Calendar web API, signed the way Google's web client does.
   *
   * @param {string} url
   * @param {string} what - Names the call in errors.
   * @returns {Promise<object>} The parsed answer.
   */
  async #api(url, what) {
    const auth = await this.authorization();
    if (!auth) {
      throw this.#signedOut();
    }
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
    if (status === 404) {
      // The accounts changed under the tab; look them up again next time.
      this.forgetAccounts();
      throw new ZenIntegrationError("failed", "Calendar not found");
    }
    if (status !== 200) {
      throw new ZenIntegrationError("failed", `HTTP ${status} for ${what}`);
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new ZenIntegrationError("failed", `The ${what} were not JSON`);
    }
  }

  /**
   * The calendars ticked in the account's Calendar sidebar, its own first.
   *
   * @returns {Promise<object[]>}
   */
  async #calendars() {
    const params = new URLSearchParams({ key: this.constructor.webKey });
    const { items = [] } = await this.#api(
      `https://clients6.google.com/calendar/v3/users/me/calendarList?${params}`,
      "calendars"
    );
    const shown = items.filter(calendar => calendar.selected && !calendar.hidden);
    if (!shown.length) {
      return [{ id: (await this.account()).email, primary: true }];
    }
    return shown.sort(
      (a, b) => Number(!!b.primary) - Number(!!a.primary)
    );
  }

  /**
   * Today's events of one calendar.
   *
   * @param {string} calendarId
   * @param {number} start - The window's start, in ms.
   * @param {number} end - The window's end, in ms.
   * @returns {Promise<object[]>}
   */
  async #fetchEvents(calendarId, start, end) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayStart = Math.min(start, today.getTime());
    const dayEnd = new Date(Math.max(end, tomorrow.getTime()));
    const params = new URLSearchParams({
      calendarId,
      singleEvents: "true",
      maxResults: "400",
      sanitizeHtml: "true",
      key: this.constructor.webKey,
      timeMin: new Date(dayStart).toISOString(),
      timeMax: dayEnd.toISOString(),
    });
    for (const type of ["default", "focusTime", "outOfOffice"]) {
      params.append("eventTypes", type);
    }
    return lazy.parseEvents(
      await this.#api(
        `https://clients6.google.com/calendar/v3/calendars/` +
          `${encodeURIComponent(calendarId)}/events?${params}`,
        "events"
      )
    );
  }
}
