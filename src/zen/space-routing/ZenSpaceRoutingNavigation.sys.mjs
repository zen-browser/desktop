// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { ZenUIComponent } from "resource:///modules/zen/ui/ZenUIComponent.sys.mjs";

/**
 * Per-window listener that re-routes in-place navigations for Space Routing.
 *
 * When any top-level GET navigation (link click, address bar, JS redirect, ...)
 * targets a URL whose rule points at a *different* space than the one the tab
 * currently lives in, the load is cancelled and re-opened in a new tab, which
 * addTab() routing moves into the matching space. A form POST loads in place,
 * since a new tab would lose its data.
 */
export class ZenSpaceRoutingNavigation extends ZenUIComponent {
  init() {
    this.listenBrowserTabsProgress();
    Services.obs.addObserver(this, "http-on-opening-request");
  }

  uninit() {
    Services.obs.removeObserver(this, "http-on-opening-request");
  }

  /**
   * An already-loaded page navigating in place is re-routed here, when the
   * parent opens the channel and the request method is known.
   *
   * @param {nsIHttpChannel} aChannel - The channel being opened
   */
  observe(aChannel) {
    aChannel.QueryInterface(Ci.nsIHttpChannel);
    const { loadInfo } = aChannel;
    if (
      loadInfo.externalContentPolicyType != Ci.nsIContentPolicy.TYPE_DOCUMENT ||
      aChannel.requestMethod != "GET" ||
      !aChannel.isDocument
    ) {
      return;
    }
    const browser = loadInfo.targetBrowsingContext?.embedderElement;
    if (browser) {
      this.#route(browser, aChannel.URI, aChannel);
    }
  }

  /**
   * @param {MozBrowser} aBrowser - The browser the state change happened in
   * @param {nsIWebProgress} aWebProgress - The web progress
   * @param {nsIRequest} aRequest - The request driving the state change
   * @param {number} aStateFlags - The nsIWebProgressListener state flags
   */
  onStateChange(aBrowser, aWebProgress, aRequest, aStateFlags) {
    const wpl = Ci.nsIWebProgressListener;
    if (
      !aWebProgress?.isTopLevel ||
      !(aStateFlags & wpl.STATE_START) ||
      !(aStateFlags & wpl.STATE_IS_DOCUMENT) ||
      aStateFlags & wpl.STATE_RESTORING
    ) {
      return;
    }

    let uri;
    try {
      uri = aRequest.QueryInterface(Ci.nsIChannel).URI;
    } catch (e) {
      return;
    }
    if (!uri || !(uri.schemeIs("http") || uri.schemeIs("https"))) {
      return;
    }
    this.#route(aBrowser, uri, null);
  }

  /**
   * @param {MozBrowser} aBrowser - The browser that is navigating
   * @param {nsIURI} uri - The URL it is navigating to
   * @param {nsIHttpChannel|null} aChannel - The channel of an in-place
   *   navigation, or null for a progress notification
   */
  #route(aBrowser, uri, aChannel) {
    // Don't disturb a tab that is merely (re)loading the page it already shows.
    let currentURI = null;
    try {
      currentURI = aBrowser.currentURI;
    } catch (e) {
      currentURI = null;
    }
    if (currentURI?.equals(uri)) {
      return;
    }

    const win = this.window;
    const gBrowser = win.gBrowser;
    const tab = gBrowser.getTabForBrowser(aBrowser);
    if (
      !tab ||
      tab.pinned ||
      tab.hasAttribute("zen-empty-tab") ||
      tab.hasAttribute("zen-glance-tab")
    ) {
      return;
    }

    const currentWorkspaceId = tab.getAttribute("zen-workspace-id");
    const targetWorkspaceId =
      win.gZenSpaceRoutingManager.getRedirectTargetWorkspaceId(
        uri.spec,
        currentWorkspaceId,
        win
      );
    if (!targetWorkspaceId) {
      return;
    }

    // A brand-new tab whose very first real navigation this is (a
    // target="_blank" link, window.open(), or a freshly opened tab) is still
    // showing its initial about:blank document.
    const isInitialDocument =
      (aBrowser.browsingContext?.currentWindowGlobal?.isInitialDocument ??
        false) ||
      (currentURI?.spec === "about:blank" && !aBrowser.canGoBack);
    if (isInitialDocument) {
      if (aChannel) {
        return;
      }
      const wasSelected = tab.selected;
      // Defer so we don't mutate the tab strip from inside a progress notification.
      win.setTimeout(() => {
        if (!tab.isConnected) {
          return;
        }
        const owner = tab.owner;
        if (owner?.isConnected && !owner.hasAttribute("zen-empty-tab")) {
          gBrowser.selectedTab = owner;
        }
        win.gZenWorkspaces.moveTabToWorkspace(tab, targetWorkspaceId);
        if (wasSelected) {
          const targetWorkspace =
            win.gZenWorkspaces.getWorkspaceFromId(targetWorkspaceId);
          if (targetWorkspace) {
            win.gZenWorkspaces.lastSelectedWorkspaceTabs[targetWorkspaceId] =
              tab;
            win.gZenWorkspaces.changeWorkspace(targetWorkspace);
          }
        }
      }, 0);
      return;
    }

    // An already-loaded page is navigating in place. Preserve it in its current
    // tab and re-open the destination in a new routed tab instead.
    if (!aChannel) {
      return;
    }
    aChannel.cancel(Cr.NS_BINDING_ABORTED);

    const urlToOpen = uri.spec;
    const principal = aChannel.loadInfo.triggeringPrincipal;

    // Defer so we don't mutate the tab strip from inside the observer.
    win.setTimeout(() => {
      gBrowser.addTab(urlToOpen, {
        triggeringPrincipal: principal,
        ownerTab: tab.isConnected ? tab : null,
        // The user was actively navigating this tab, so follow the navigation
        // into the routed tab instead of opening it in the background (addTab
        // defaults inBackground to true).
        inBackground: false,
      });
    }, 0);
  }
}
