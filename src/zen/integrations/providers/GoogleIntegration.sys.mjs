// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import {
  ZenIntegrationError,
  nsZenIntegration,
} from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";

export function isSignInPage(finalUrl) {
  return finalUrl.startsWith("https://accounts.google.com/");
}

/**
 * Shared ground for Google services, whose URLs carry the account as a
 * `/u/N/` slot.
 */
export class nsZenGoogleIntegration extends nsZenIntegration {
  #matchedSlot = null;

  /** The path segment before `/u/N/`, for example "calendar". */
  static app = "";

  /**
   * The account the tab is on, so two accounts in one container stay apart
   * and pages open on the right one.
   *
   * @param {nsIURI} uri
   * @returns {string} A slot number or an email address.
   */
  static scope(uri) {
    const inPath = new RegExp(`/${this.app}/u/([^/]+)`).exec(uri.filePath)?.[1];
    const authuser = new URLSearchParams(uri.query).get("authuser");
    return decodeURIComponent(inPath || authuser || "0").toLowerCase();
  }

  /**
   * The account slot in use: the one chosen in the panel, else the one the
   * tab is on.
   *
   * @returns {number | string}
   */
  get slot() {
    return this.config.chosenSlot ?? this.#matchedSlot ?? this.scope;
  }

  /** The Google accounts signed in to this container, once looked up. */
  get accounts() {
    return this.config.accounts || [];
  }

  /**
   * Switches this tab's panel to another of the container's accounts.
   *
   * @param {number} slot
   */
  useAccount(slot) {
    this.config.chosenSlot = slot;
    this.manager.saveConfig(this);
    this.manager.invalidate(this.contextKey);
    this.manager.refresh(this, { force: true });
  }

  /**
   * @param {number} _slot
   * @returns {Promise<string | null>} The account signed in at the slot, or
   *   null when the slot is empty.
   * @throws {ZenIntegrationError} When there is no session at all.
   */
  async accountEmailAt(_slot) {
    throw new Error("Unimplemented");
  }

  /**
   * Reads each slot until one repeats the first account, and keeps the
   * result so it is not looked up again on the next start.
   *
   * @returns {Promise<{slot: number, email: string}[]>}
   */
  async lookupAccounts() {
    const accounts = [];
    for (let slot = 0; slot < 5; slot++) {
      let email;
      try {
        email = await this.accountEmailAt(slot);
      } catch (error) {
        if (!accounts.length) {
          throw error;
        }
        break;
      }
      if (!email || accounts.some(account => account.email === email)) {
        break;
      }
      accounts.push({ slot, email });
    }
    if (!accounts.length) {
      throw new ZenIntegrationError("failed", "No account found");
    }
    this.config.accounts = accounts;
    this.manager.saveConfig(this);
    return accounts;
  }

  #accountIn(accounts) {
    const wanted = String(this.config.chosenSlot ?? this.scope);
    return accounts.find(
      ({ slot, email }) =>
        String(slot) === wanted || email.toLowerCase() === wanted
    );
  }

  /**
   * The account to show. One missing from the accounts found earlier may
   * have signed in since, so they are looked up again before settling on
   * the first.
   *
   * @returns {Promise<{slot: number, email: string}>}
   */
  async account() {
    let account = this.#accountIn(this.accounts);
    if (!account) {
      const accounts = await this.lookupAccounts();
      account = this.#accountIn(accounts) || accounts[0];
    }
    this.#matchedSlot = account.slot;
    return account;
  }

  /** Drops what was learnt about the accounts, for the next look-up. */
  forgetAccounts() {
    delete this.config.accounts;
    this.manager.saveConfig(this);
  }
}
