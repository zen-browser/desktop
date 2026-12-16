// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import {
  ZenIntegrationError,
  nsZenIntegration,
} from "resource:///modules/zen/integrations/ZenIntegration.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  parseRecentFiles: "resource:///modules/zen/integrations/ZenFigmaApi.sys.mjs",
});

/**
 * The files recently opened in Figma.
 */
export class nsZenFigmaIntegration extends nsZenIntegration {
  static type = "figma";
  static kind = "files";

  static matches(uri) {
    return uri.host === "www.figma.com" || uri.host === "figma.com";
  }

  get displayName() {
    return "Figma";
  }

  get iconURL() {
    return "chrome://browser/content/zen-images/favicons/figma.svg";
  }

  get homeUrl() {
    return "https://www.figma.com/files/recent";
  }

  get composeUrl() {
    return "https://www.figma.com/new";
  }

  itemUrl(item) {
    return item.id ? `https://www.figma.com/file/${item.id}` : this.homeUrl;
  }

  async fetchItems() {
    const { status, text, finalUrl } = await this.fetch(
      "https://www.figma.com/api/recent_files"
    );
    if (
      status === 401 ||
      status === 403 ||
      new URL(finalUrl).pathname.startsWith("/login")
    ) {
      throw new ZenIntegrationError("sign-in");
    }
    if (status !== 200) {
      throw new ZenIntegrationError(
        "failed",
        `HTTP ${status} for recent files`
      );
    }
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      throw new ZenIntegrationError("failed", "Recent files were not JSON");
    }
    const files = lazy.parseRecentFiles(json);
    if (!files) {
      throw new ZenIntegrationError("failed", "No recent files in the answer");
    }
    return files;
  }
}
