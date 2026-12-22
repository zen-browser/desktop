/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const lazy = {};

ChromeUtils.defineLazyGetter(
  lazy,
  "l10n",
  () => new Localization(["branding/brand.ftl", "browser/zen-workspaces.ftl"])
);

const LOCK_TOPICS = [
  "screen_lock_notification",
  "screensaver_start_notification",
  "sleep_notification",
];

const IDLE_PREF = "zen.spaces.lock.idle-minutes";

/**
 * Keeps spaces marked as locked hidden until the user authenticates with
 * their OS account.
 *
 * Spaces opt in through the `locked` field of their space data. One
 * successful authentication unlocks every locked space in every window.
 */
class nsZenSpaceLock {
  #initialized = false;
  #unlockedSpaces = new Set();
  #pendingAuth = null;
  #idleSeconds = 0;
  #windowStates = new WeakMap();
  authError = false;

  /**
   * Goes up every time the spaces lock, so a window can tell whether it
   * already asked to unlock since the last lock.
   */
  lockGeneration = 0;

  get supported() {
    return (
      ["macosx", "win"].includes(AppConstants.platform) &&
      Services.prefs.getBoolPref("zen.spaces.lock.enabled", false)
    );
  }

  init() {
    if (this.#initialized || !this.supported) {
      return;
    }
    this.#initialized = true;
    for (let topic of LOCK_TOPICS) {
      Services.obs.addObserver(this, topic);
    }
    Services.prefs.addObserver(IDLE_PREF, this);
    this.#updateIdleObserver();
  }

  uninit() {
    if (!this.#initialized) {
      return;
    }
    this.#initialized = false;
    for (let topic of LOCK_TOPICS) {
      Services.obs.removeObserver(this, topic);
    }
    Services.prefs.removeObserver(IDLE_PREF, this);
    this.#setIdleSeconds(0);
  }

  observe(_subject, topic) {
    if (LOCK_TOPICS.includes(topic) || topic == "idle") {
      this.lockAll();
    } else if (topic == "active") {
      const win = Services.wm.getMostRecentWindow("navigator:browser");
      const state = win && this.#windowStates.get(win);
      if (state?.unlockPending) {
        this.#askToUnlock(win, state);
      }
    } else if (topic == "nsPref:changed") {
      this.#updateIdleObserver();
    }
  }

  #updateIdleObserver() {
    this.#setIdleSeconds(
      Math.max(0, Services.prefs.getIntPref(IDLE_PREF, 5)) * 60
    );
  }

  #setIdleSeconds(aSeconds) {
    if (aSeconds === this.#idleSeconds) {
      return;
    }
    const idleService = Cc["@mozilla.org/widget/useridleservice;1"].getService(
      Ci.nsIUserIdleService
    );
    if (this.#idleSeconds) {
      idleService.removeIdleObserver(this, this.#idleSeconds);
    }
    this.#idleSeconds = aSeconds;
    if (aSeconds) {
      idleService.addIdleObserver(this, aSeconds);
    }
  }

  /**
   * @param {object|null} aSpace - The space data.
   * @returns {boolean} Whether the space hides its tabs right now.
   */
  isLocked(aSpace) {
    return (
      this.supported &&
      !!aSpace?.locked &&
      !this.#unlockedSpaces.has(aSpace.uuid)
    );
  }

  /**
   * Keeps a space that just turned its lock on open until the next lock.
   *
   * @param {string} aSpaceId
   */
  markUnlocked(aSpaceId) {
    this.#unlockedSpaces.add(aSpaceId);
  }

  /**
   * @returns {boolean} Whether a locked space is unlocked right now, so
   * there is something "Lock Now" can lock.
   */
  hasUnlockedSpaces() {
    return this.#unlockedSpaces.size > 0;
  }

  lockAll() {
    if (!this.#unlockedSpaces.size && !this.authError) {
      return;
    }
    this.#unlockedSpaces.clear();
    this.authError = false;
    this.lockGeneration++;
    this.#refreshWindows();
  }

  /**
   * Asks for the OS account credentials and unlocks every locked space once
   * the user authenticates.
   *
   * @param {Window} aWindow - The window to parent the OS prompt to.
   * @returns {Promise<boolean>} Whether the spaces are unlocked.
   */
  async unlock(aWindow) {
    if (!this.#pendingAuth) {
      this.#setAuthError(false);
      this.#pendingAuth = this.#authenticate(aWindow).finally(() => {
        this.#pendingAuth = null;
      });
    }
    if (!(await this.#pendingAuth)) {
      return false;
    }
    for (let space of aWindow.gZenWorkspaces.getWorkspaces()) {
      if (space.locked) {
        this.#unlockedSpaces.add(space.uuid);
      }
    }
    this.#refreshWindows();
    return true;
  }

  async #authenticate(aWindow) {
    let [message, caption] = await lazy.l10n.formatValues([
      AppConstants.platform == "win"
        ? "zen-space-lock-os-auth-message-win"
        : "zen-space-lock-os-auth-message-macosx",
      "zen-space-lock-os-auth-caption",
    ]);
    try {
      let [authenticated] = await Cc[
        "@mozilla.org/security/osreauthenticator;1"
      ]
        .getService(Ci.nsIOSReauthenticator)
        .asyncReauthenticateUser(message, caption, aWindow);
      return !!authenticated;
    } catch (ex) {
      console.error(ex);
      this.#setAuthError(true);
      return false;
    }
  }

  #setAuthError(aShown) {
    if (this.authError === aShown) {
      return;
    }
    this.authError = aShown;
    this.#refreshWindows();
  }

  #refreshWindows() {
    for (let win of Services.wm.getEnumerator("navigator:browser")) {
      if (!win.closed) {
        this.updateWindow(win);
      }
    }
  }

  /**
   * Blurs the tabs of locked spaces and keeps the empty tab selected while
   * the active space is locked, bringing back the space's tab once it
   * unlocks.
   *
   * @param {Window} aWindow
   * @param {object} [options]
   * @param {boolean} [options.askToUnlock] - Ask for the OS credentials when
   *   the active space just became locked. Otherwise the user is asked once
   *   they are back at the computer.
   * @param {boolean} [options.waitToSettle] - Only ask once the user stops
   *   cycling through spaces, so swiping past a locked space never prompts.
   */
  updateWindow(aWindow, { askToUnlock = false, waitToSettle = false } = {}) {
    const { gZenWorkspaces } = aWindow;
    if (
      !gZenWorkspaces?.workspaceEnabled ||
      gZenWorkspaces.privateWindowOrDisabled
    ) {
      return;
    }
    let state = this.#windowStates.get(aWindow);
    if (!state) {
      state = {
        lockedSpaceId: null,
        lastUnlockedSpaceId: null,
        lockGeneration: 0,
        unlockPending: false,
        settleTimer: null,
      };
      this.#windowStates.set(aWindow, state);
    }
    let changed = false;
    for (const space of gZenWorkspaces.getWorkspaces()) {
      const element = gZenWorkspaces.workspaceElement(space.uuid);
      if (element && element.locked !== this.isLocked(space)) {
        element.locked = !element.locked;
        changed = true;
      }
    }
    if (changed) {
      aWindow.dispatchEvent(new aWindow.CustomEvent("ZenSpaceLockChanged"));
    }
    const activeSpace = gZenWorkspaces.getActiveWorkspaceFromCache();
    if (!this.isLocked(activeSpace)) {
      this.#cancelSettle(aWindow, state);
      state.unlockPending = false;
      if (state.lockedSpaceId === activeSpace?.uuid) {
        this.#restoreSelection(aWindow);
      }
      state.lockedSpaceId = null;
      state.lastUnlockedSpaceId = activeSpace?.uuid ?? null;
      return;
    }
    const relocked =
      state.lockedSpaceId !== activeSpace.uuid ||
      state.lockGeneration !== this.lockGeneration;
    state.lockedSpaceId = activeSpace.uuid;
    state.lockGeneration = this.lockGeneration;
    this.#hideSelection(aWindow);
    if (!relocked) {
      return;
    }
    this.#cancelSettle(aWindow, state);
    if (!askToUnlock) {
      state.unlockPending = true;
    } else if (waitToSettle) {
      this.#askToUnlockOnceSettled(aWindow, state);
    } else {
      this.#askToUnlock(aWindow, state);
    }
  }

  #hideSelection(aWindow) {
    const { gBrowser, gZenWorkspaces, gZenGlanceManager } = aWindow;
    const selected = gZenGlanceManager.getTabOrGlanceParent(
      gBrowser.selectedTab
    );
    const emptyTab = gZenWorkspaces._emptyTab;
    if (
      !emptyTab ||
      emptyTab.closing ||
      selected === emptyTab ||
      selected.hasAttribute("zen-essential") ||
      selected.getAttribute("zen-workspace-id") !==
        gZenWorkspaces.activeWorkspace
    ) {
      return;
    }
    gZenWorkspaces.lastSelectedWorkspaceTabs[gZenWorkspaces.activeWorkspace] =
      selected;
    gBrowser.selectedTab = emptyTab;
  }

  #restoreSelection(aWindow) {
    const { gBrowser, gZenWorkspaces } = aWindow;
    const spaceId = gZenWorkspaces.activeWorkspace;
    const tab = gZenWorkspaces.lastSelectedWorkspaceTabs[spaceId];
    if (
      gBrowser.selectedTab === gZenWorkspaces._emptyTab &&
      tab?.isConnected &&
      !tab.closing &&
      tab.getAttribute("zen-workspace-id") === spaceId
    ) {
      gBrowser.selectedTab = tab;
    }
  }

  #askToUnlockOnceSettled(aWindow, state) {
    const spaceId = aWindow.gZenWorkspaces.activeWorkspace;
    const delay = Services.prefs.getIntPref(
      "zen.spaces.lock.settle-delay-ms",
      800
    );
    state.settleTimer = aWindow.setTimeout(() => {
      state.settleTimer = null;
      const { gZenWorkspaces } = aWindow;
      if (
        gZenWorkspaces.activeWorkspace !== spaceId ||
        !gZenWorkspaces.isSpaceLocked(spaceId)
      ) {
        return;
      }
      if (gZenWorkspaces._swipeManager?.isGestureActive) {
        this.#askToUnlockOnceSettled(aWindow, state);
        return;
      }
      this.#askToUnlock(aWindow, state);
    }, delay);
  }

  #cancelSettle(aWindow, state) {
    if (state.settleTimer) {
      aWindow.clearTimeout(state.settleTimer);
      state.settleTimer = null;
    }
  }

  async #askToUnlock(aWindow, state) {
    state.unlockPending = false;
    const { gZenWorkspaces } = aWindow;
    const spaceId = gZenWorkspaces.activeWorkspace;
    if (await this.unlock(aWindow)) {
      return;
    }
    const fallbackId = state.lastUnlockedSpaceId;
    if (
      this.authError ||
      gZenWorkspaces.activeWorkspace !== spaceId ||
      !gZenWorkspaces.isSpaceLocked(spaceId) ||
      !fallbackId ||
      !gZenWorkspaces.getWorkspaceFromId(fallbackId) ||
      gZenWorkspaces.isSpaceLocked(fallbackId)
    ) {
      return;
    }
    await gZenWorkspaces.changeWorkspaceWithID(fallbackId);
  }
}

export const ZenSpaceLock = new nsZenSpaceLock();
