// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import {
  ZenIntegrationError,
  nsZenIntegration,
} from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  parseRecentPages: "resource:///modules/zen/integrations/ZenNotionApi.sys.mjs",
  workspacesOf: "resource:///modules/zen/integrations/ZenNotionApi.sys.mjs",
});

const HOSTS = new Set(["app.notion.com", "www.notion.so", "notion.so"]);

/**
 * The pages recently visited in a Notion workspace.
 */
export class nsZenNotionIntegration extends nsZenIntegration {
  static type = "notion";
  static kind = "pages";

  static matches(uri) {
    return HOSTS.has(uri.host);
  }

  get displayName() {
    return "Notion";
  }

  get iconURL() {
    return "chrome://browser/content/zen-images/favicons/notion.svg";
  }

  /** The app's origin as the tab reaches it, so its cookies apply. */
  get #origin() {
    return HOSTS.has(this.uri.host)
      ? `https://${this.uri.host}`
      : "https://app.notion.com";
  }

  get homeUrl() {
    return `${this.#origin}/`;
  }

  get composeUrl() {
    return `${this.#origin}/new`;
  }

  itemUrl(item) {
    if (!item.id) {
      return this.homeUrl;
    }
    const slug = (item.title ?? "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "");
    const id = item.id.replace(/-/g, "");
    return `${this.#origin}/p/${slug ? `${slug}-${id}` : id}`;
  }

  async #post(path, body) {
    const { status, text } = await this.fetch(
      `${this.#origin}/api/v3/${path}`,
      {
        body: JSON.stringify(body),
      }
    );
    if (status === 401 || status === 403) {
      delete this.config.workspace;
      this.manager.saveConfig(this);
      throw new ZenIntegrationError("sign-in");
    }
    if (status !== 200) {
      throw new ZenIntegrationError("failed", `HTTP ${status} for ${path}`);
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new ZenIntegrationError("failed", `${path} did not answer JSON`);
    }
  }

  /**
   * The workspace to list, looked up once from the account's sidebar.
   *
   * @returns {Promise<{id: string, name: string}>}
   */
  async #workspace() {
    if (this.config.workspace) {
      return this.config.workspace;
    }
    const workspaces = lazy.workspacesOf(
      await this.#post("loadUserContent", {})
    );
    if (!workspaces.length) {
      throw new ZenIntegrationError("sign-in");
    }
    this.config.workspace = workspaces[0];
    this.manager.saveConfig(this);
    return workspaces[0];
  }

  async fetchItems() {
    const { id: spaceId } = await this.#workspace();
    return lazy.parseRecentPages(
      await this.#post("getRecentPageVisits", { spaceId })
    );
  }
}
