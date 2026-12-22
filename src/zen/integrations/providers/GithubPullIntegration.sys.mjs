// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenIntegration } from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  ZenLiveFoldersManager:
    "resource:///modules/zen/ZenLiveFoldersManager.sys.mjs",
  parsePullUrl: "resource:///modules/zen/integrations/ZenGithubPulls.sys.mjs",
});

/**
 * Shows, for a pull request tab inside a GitHub live folder, what the folder
 * fetched about it.
 */
export class nsZenGithubPullIntegration extends nsZenIntegration {
  static type = "github-pull";
  static kind = "pull";
  static alwaysOn = true;

  static matches(uri) {
    return uri.host === "github.com" && !!lazy.parsePullUrl(uri);
  }

  static anchorsTab(tab) {
    return tab.hasAttribute("zen-live-folder-item-id");
  }

  static scope(uri) {
    const { repo, number } = lazy.parsePullUrl(uri);
    return `${repo}#${number}`;
  }

  get displayName() {
    return "GitHub";
  }

  get homeUrl() {
    const { repo, number } = lazy.parsePullUrl(this.uri);
    return `https://github.com/${repo}/pull/${number}`;
  }

  itemUrl(item) {
    return item.url || this.homeUrl;
  }

  async fetchItems() {
    const { repo, number } = lazy.parsePullUrl(this.uri);
    for (const liveFolder of lazy.ZenLiveFoldersManager.liveFolders.values()) {
      if (liveFolder.constructor.type !== "github") {
        continue;
      }
      const item = (liveFolder.items ?? []).find(
        entry =>
          entry.details?.repo === repo && entry.details?.number === number
      );
      if (item) {
        return [item.details];
      }
    }
    return [];
  }
}
