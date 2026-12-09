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
});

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
    const dayStart = new Date(start).setHours(0, 0, 0, 0);
    // The range's end is exclusive, so one day is asked for as today/tomorrow,
    // counted in calendar days since a clock-change day is not 24 hours.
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
