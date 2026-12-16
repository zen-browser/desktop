// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const PAGE_URL = "chrome://browser/content/zen-history-tree/history-tree.html";
const CONTRACT_ID = "@mozilla.org/network/protocol/about;1?what=historytree";
const CLASS_ID = Components.ID("{6d3f2a8e-9c41-4b7e-a5d2-3e8f1c07b9a4}");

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

let gRegistered = false;

/**
 * Registers about:historytree with the component manager. Safe to call more
 * than once. Done from JS at startup so the page needs no compiled
 * components.conf (and so no full rebuild).
 */
export function registerAboutHistoryTree() {
  if (gRegistered) {
    return;
  }
  gRegistered = true;
  const registrar = Components.manager.QueryInterface(Ci.nsIComponentRegistrar);
  if (registrar.isContractIDRegistered(CONTRACT_ID)) {
    return;
  }
  const factory = {
    QueryInterface: ChromeUtils.generateQI(["nsIFactory"]),
    createInstance(iid) {
      return new AboutHistoryTree().QueryInterface(iid);
    },
  };
  registrar.registerFactory(
    CLASS_ID,
    "about:historytree",
    CONTRACT_ID,
    factory
  );
}
