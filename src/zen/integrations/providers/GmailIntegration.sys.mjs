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
  parseInboxFeed: "resource:///modules/zen/integrations/ZenGmailFeed.sys.mjs",
});

/**
 * The unread messages in a Gmail inbox.
 */
export class nsZenGmailIntegration extends nsZenGoogleIntegration {
  static type = "gmail";
  static kind = "messages";
  static app = "mail";

  static matches(uri) {
    return uri.host === "mail.google.com";
  }

  get displayName() {
    return "Gmail";
  }

  get iconURL() {
    return "chrome://browser/content/zen-images/favicons/gmail.svg";
  }

  get #base() {
    return `https://mail.google.com/mail/u/${this.slot}`;
  }

  get homeUrl() {
    return `${this.#base}/#inbox`;
  }

  get composeUrl() {
    return `${this.#base}/#inbox?compose=new`;
  }

  itemUrl(item) {
    return item.id ? `${this.#base}/#inbox/${item.id}` : this.homeUrl;
  }

  async #feed(slot) {
    const { status, text, finalUrl } = await this.fetch(
      `https://mail.google.com/mail/u/${slot}/feed/atom/%5Esq_ig_i_personal`
    );
    if (isSignInPage(finalUrl) || status === 401 || status === 403) {
      // Whoever signs in next may be someone else.
      this.forgetAccounts();
      throw new ZenIntegrationError("sign-in");
    }
    if (status !== 200) {
      throw new ZenIntegrationError("failed", `HTTP ${status} for the feed`);
    }
    const feed = lazy.parseInboxFeed(text);
    if (!feed) {
      throw new ZenIntegrationError("failed", "Not an inbox feed");
    }
    return feed;
  }

  async accountEmailAt(slot) {
    return (await this.#feed(slot)).email;
  }

  async fetchItems() {
    const { slot } = await this.account();
    return (await this.#feed(slot)).messages;
  }
}
