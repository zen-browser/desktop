// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const PAGE_URL = "chrome://browser/content/zen-history-tree/history-tree.html";

/**
 * about:historytree. The page runs privileged in the parent process so it can
 * read the history tree database directly.
 */
export class AboutHistoryTree {
  QueryInterface = ChromeUtils.generateQI(["nsIAboutModule"]);

  getURIFlags() {
    return (
      Ci.nsIAboutModule.ALLOW_SCRIPT | Ci.nsIAboutModule.IS_SECURE_CHROME_UI
    );
  }

  getChromeURI() {
    return Services.io.newURI(PAGE_URL);
  }

  newChannel(aURI, aLoadInfo) {
    const channel = Services.io.newChannelFromURIWithLoadInfo(
      Services.io.newURI(PAGE_URL),
      aLoadInfo
    );
    channel.originalURI = aURI;
    return channel;
  }
}
