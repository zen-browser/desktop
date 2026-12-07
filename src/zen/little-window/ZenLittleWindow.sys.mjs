// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  PictureInPicture:
    "moz-src:///toolkit/components/pictureinpicture/PictureInPicture.sys.mjs",
  TabStateCache:
    "moz-src:///browser/components/sessionstore/TabStateCache.sys.mjs",
  TabStateFlusher:
    "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs",
  ZenSessionStore: "resource:///modules/zen/ZenSessionManager.sys.mjs",
  ZenWindowSync: "resource:///modules/zen/ZenWindowSync.sys.mjs",
});

const LITTLE_WINDOW_ATTRIBUTE = "zen-little-window";
const LITTLE_WINDOW_URLBAR_ONLY_ATTRIBUTE = "zen-little-window-urlbar-only";
const LITTLE_WINDOW_WIDTH = 1200;
const LITTLE_WINDOW_HEIGHT = 800;
const LITTLE_WINDOW_BAR_WIDTH = 680;
const LITTLE_WINDOW_BAR_HEIGHT = 66;
const LITTLE_WINDOW_MIN_WIDTH = 400;
const LITTLE_WINDOW_MIN_HEIGHT = 300;
const LITTLE_WINDOW_STORE_ID = "zen-little-window";

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

class nsZenLittleWindowService {
  /**
   * The size of a little window that is showing a page: the one the user
   * last left one at, if any.
   */
  get windowSize() {
    const stored = (name, fallback, min) => {
      const value = parseInt(
        Services.xulStore.getValue(
          AppConstants.BROWSER_CHROME_URL,
          LITTLE_WINDOW_STORE_ID,
          name
        ),
        10
      );
      return Number.isFinite(value) ? Math.max(value, min) : fallback;
    };
    return {
      width: stored("width", LITTLE_WINDOW_WIDTH, LITTLE_WINDOW_MIN_WIDTH),
      height: stored("height", LITTLE_WINDOW_HEIGHT, LITTLE_WINDOW_MIN_HEIGHT),
    };
  }

  /**
   * @param {{width: number, height: number}} aSize
   *   The size to open little windows at from now on.
   */
  rememberWindowSize({ width, height }) {
    for (const [name, value] of [
      ["width", width],
      ["height", height],
    ]) {
      Services.xulStore.setValue(
        AppConstants.BROWSER_CHROME_URL,
        LITTLE_WINDOW_STORE_ID,
        name,
        String(Math.round(value))
      );
    }
  }

  /**
   * @param {Window} aWindow
   * @returns {boolean} Whether the given browser window is a little window.
   */
  isLittleWindow(aWindow) {
    return !!aWindow?.document?.documentElement.hasAttribute(
      LITTLE_WINDOW_ATTRIBUTE
    );
  }

  /**
   * Opens a new little window.
   *
   * @param {object} [options]
   * @param {Window} [options.openerWindow]
   *   The window the request came from. Its current space decides the
   *   container of the new window unless one is given.
   * @param {string} [options.url]
   *   The page to load. Without one the window is only as big as its URL
   *   bar, and grows to its regular size once a page is loaded from it.
   * @param {number} [options.userContextId]
   *   The container to open the window with.
   * @param {nsIPrincipal} [options.triggeringPrincipal]
   *   The principal to load the page with, for one that did not come from
   *   the user.
   * @param {boolean} [options.fromAnotherApplication]
   *   Whether the page was sent here by another application, which the
   *   window then goes back to when it closes.
   * @param {boolean} [options.atPointer]
   *   Whether the window opens around the mouse pointer rather than in the
   *   middle of the display. One that loads a page does unless told not to.
   * @returns {Window|null} The new window, which has not loaded yet, or null
   *   when little windows are disabled.
   */
  open({
    openerWindow,
    url,
    userContextId,
    triggeringPrincipal,
    fromAnotherApplication = false,
    atPointer = !!url,
  } = {}) {
    if (typeof userContextId != "number") {
      userContextId = this.isLittleWindow(openerWindow)
        ? openerWindow.gZenLittleWindow?.userContextId
        : openerWindow?.gZenWorkspaces?.getCurrentSpaceContainerId();
    }
    userContextId ??= 0;
    const container = Cc["@mozilla.org/supports-PRUint32;1"].createInstance(
      Ci.nsISupportsPRUint32
    );
    container.data = userContextId;
    const uriToLoad = Cc["@mozilla.org/supports-string;1"].createInstance(
      Ci.nsISupportsString
    );
    uriToLoad.data = url || "about:blank";
    const extraOptions = Cc["@mozilla.org/hash-property-bag;1"].createInstance(
      Ci.nsIWritablePropertyBag2
    );
    extraOptions.setPropertyAsBool(LITTLE_WINDOW_ATTRIBUTE, true);
    if (!url) {
      extraOptions.setPropertyAsBool(LITTLE_WINDOW_URLBAR_ONLY_ATTRIBUTE, true);
    }
    if (fromAnotherApplication) {
      extraOptions.setPropertyAsBool("fromExternal", true);
    }
    const args = Cc["@mozilla.org/array;1"].createInstance(Ci.nsIMutableArray);
    args.appendElement(uriToLoad);
    args.appendElement(extraOptions);
    args.appendElement(null);
    args.appendElement(null);
    args.appendElement(undefined);
    args.appendElement(container);
    args.appendElement(null);
    args.appendElement(null);
    args.appendElement(
      triggeringPrincipal ?? Services.scriptSecurityManager.getSystemPrincipal()
    );
    const { width, height } = url
      ? this.windowSize
      : { width: LITTLE_WINDOW_BAR_WIDTH, height: LITTLE_WINDOW_BAR_HEIGHT };
    let features = `width=${width},height=${height},centerscreen`;
    const position = this.#positionOnPointerScreen(
      width,
      height,
      openerWindow,
      atPointer
    );
    if (position) {
      const { left, top } = position;
      features = `width=${width},height=${height},left=${left},top=${top}`;
    }
    const win = lazy.BrowserWindowTracker.openWindow({
      openerWindow,
      args,
      features,
    });
    win._zenStartupSyncFlag = "unsynced";
    win._zenStartupUnsyncedUserContextId = userContextId;
    win._zenReturnsToPreviousApplication =
      fromAnotherApplication || !Services.focus.activeWindow;
    return win;
  }

  /**
   * On the display under the mouse pointer, either centered on the pointer and
   * kept within that display, or centered on the display.
   *
   * @param {number} width In CSS pixels.
   * @param {number} height In CSS pixels.
   * @param {Window} [openerWindow]
   * @param {boolean} atPointer
   * @returns {{left: number, top: number}|null} For the features of the
   *   window, or null when the pointer position is not known.
   */
  #positionOnPointerScreen(width, height, openerWindow, atPointer) {
    const x = {};
    const y = {};
    // eslint-disable-next-line mozilla/valid-services
    if (!Services.zen.getPointerPosition(x, y)) {
      return null;
    }
    const cssToDesktopScale = ({
      defaultCSSScaleFactor,
      contentsScaleFactor,
    }) => defaultCSSScaleFactor / contentsScaleFactor;

    const screen = lazy.PictureInPicture.getWorkingScreen(x.value, y.value);
    const [availLeft, availTop, availWidth, availHeight] =
      lazy.PictureInPicture.getAvailScreenSize(screen);
    const desktopWidth = width * cssToDesktopScale(screen);
    const desktopHeight = height * cssToDesktopScale(screen);
    const centerX = atPointer ? x.value : availLeft + availWidth / 2;
    const centerY = atPointer ? y.value : availTop + availHeight / 2;
    const left = clamp(
      centerX - desktopWidth / 2,
      availLeft,
      availLeft + availWidth - desktopWidth
    );
    const top = clamp(
      centerY - desktopHeight / 2,
      availTop,
      availTop + availHeight - desktopHeight
    );

    // The window watcher reads left and top in the CSS pixels of the opener,
    // or of the primary screen without one.
    const featuresScale = openerWindow
      ? openerWindow.devicePixelRatio / openerWindow.desktopToDeviceScale
      : cssToDesktopScale(
          Cc["@mozilla.org/gfx/screenmanager;1"].getService(Ci.nsIScreenManager)
            .primaryScreen
        );
    return {
      left: Math.round(left / featuresScale),
      top: Math.round(top / featuresScale),
    };
  }

  /**
   * The space the tabs of a little window go to by default, and the other
   * ones they could go to.
   *
   * @returns {{active: object|null, spaces: object[]}}
   */
  getSpaces() {
    const spaces = lazy.ZenSessionStore.getClonedSpaces();
    const activeId = Services.prefs.getStringPref("zen.workspaces.active", "");
    return {
      active: spaces.find(space => space.uuid == activeId) ?? spaces[0] ?? null,
      spaces,
    };
  }

  /**
   * Moves the tabs of a little window into a space of a regular window and
   * closes the little window.
   *
   * @param {Window} aLittleWindow
   * @param {string} [aSpaceId]
   *   The space to move the tabs to, the active one if omitted.
   * @returns {Promise<Window|null>} The window the tabs ended up in.
   */
  async openInSpace(aLittleWindow, aSpaceId = null) {
    if (!this.isLittleWindow(aLittleWindow) || aLittleWindow.closed) {
      return null;
    }
    const { gBrowser } = aLittleWindow;
    const selectedTab = gBrowser.selectedTab;
    const tabs = gBrowser.tabs.filter(
      tab =>
        !tab.closing &&
        !tab.hasAttribute("zen-empty-tab") &&
        !tab.hasAttribute("zen-glance-tab")
    );
    if (!tabs.length) {
      return null;
    }

    const target =
      lazy.ZenWindowSync.firstSyncedWindow ?? (await this.#openSpacesWindow());
    const workspaces = target.gZenWorkspaces;
    if (aSpaceId && !workspaces.getWorkspaceFromId(aSpaceId)) {
      aSpaceId = null;
    }
    const spaceId = aSpaceId ?? workspaces.activeWorkspace;
    if (workspaces.activeWorkspace !== spaceId) {
      await workspaces.changeWorkspaceWithID(spaceId);
    }

    await lazy.TabStateFlusher.flushWindow(aLittleWindow);
    if (aLittleWindow.closed) {
      return null;
    }

    const spaceContainerId =
      workspaces.getWorkspaceFromId(spaceId)?.containerTabId;
    for (const tab of tabs) {
      if (!tab.isConnected || tab.closing) {
        continue;
      }
      const isPending = tab.hasAttribute("pending");
      const sourceBrowser = tab.linkedBrowser;
      const cachedState = lazy.TabStateCache.get(sourceBrowser.permanentKey);
      const adopted = target.gBrowser.adoptTab(tab, {
        selectTab: tab === selectedTab || tabs.length == 1,
        spaceId,
      });
      if (!adopted) {
        continue;
      }
      if (!isPending) {
        // swapDocShells binds the browsing context to the new browser's key
        // before Tabbrowser swaps permanentKey, so keep that key on the adopted
        // browser where future session updates will land.
        const adoptedBrowser = adopted.linkedBrowser;
        const adoptedKey = adoptedBrowser.permanentKey;
        adoptedBrowser.permanentKey = sourceBrowser.permanentKey;
        sourceBrowser.permanentKey = adoptedKey;
        adoptedBrowser.frameLoader?.requestEpochUpdate(0);
        if (cachedState) {
          lazy.TabStateCache.update(adoptedBrowser.permanentKey, cachedState);
        }
      }
      if (spaceContainerId && adopted.userContextId == spaceContainerId) {
        adopted.setAttribute("zenDefaultUserContextId", "true");
      }
    }
    target.focus();
    aLittleWindow._zenReturnsToPreviousApplication = false;
    if (!aLittleWindow.closed) {
      aLittleWindow.close();
    }
    return target;
  }

  /**
   * Opens a link as a tab of a regular window.
   *
   * @param {string} aUrl
   * @param {object} aParams What openLinkIn() takes.
   */
  async openInRegularWindow(aUrl, aParams) {
    const target = await this.promiseRegularWindow();
    target.openLinkIn(aUrl, "tab", { ...aParams, inBackground: false });
  }

  async promiseRegularWindow() {
    return (
      lazy.ZenWindowSync.firstSyncedWindow ?? (await this.#openSpacesWindow())
    );
  }

  /**
   * Opens a regular window for the tabs of a little window when there is
   * none. It is synced whatever kind of window the user prefers new ones to
   * be, as only a synced window has the spaces.
   *
   * @returns {Promise<Window>}
   */
  async #openSpacesWindow() {
    const win = await lazy.BrowserWindowTracker.promiseOpenWindow({
      zenSyncedWindow: true,
    });
    await win.gZenStartup.promiseInitialized;
    return win;
  }
}

export const ZenLittleWindow = new nsZenLittleWindowService();
