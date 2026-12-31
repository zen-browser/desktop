/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { JSONFile } from "resource://gre/modules/JSONFile.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ZenLiveFoldersManager:
    "resource:///modules/zen/ZenLiveFoldersManager.sys.mjs",
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  SessionFile: "moz-src:///browser/components/sessionstore/SessionFile.sys.mjs",
  SessionStore:
    "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  SessionStartup:
    "moz-src:///browser/components/sessionstore/SessionStartup.sys.mjs",
  TabStateFlusher:
    "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs",
  gWindowSyncEnabled: "resource:///modules/zen/ZenWindowSync.sys.mjs",
  gSyncOnlyPinnedTabs: "resource:///modules/zen/ZenWindowSync.sys.mjs",
  DeferredTask: "resource://gre/modules/DeferredTask.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "gShouldLog",
  "zen.session-store.log",
  false
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "gMaxSessionBackups",
  "zen.session-store.max-backups",
  20
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "gBackupHourSpan",
  "zen.session-store.backup-hour-span",
  3
);

const SHOULD_BACKUP_FILE = Services.prefs.getBoolPref(
  "zen.session-store.backup-file",
  true
);
const FILE_NAME = "zen-sessions.jsonlz4";

const LAST_BUILD_ID_PREF = "zen.session-store.last-build-id";

// 'browser.startup.page' preference value to resume the previous session.
const BROWSER_STARTUP_RESUME_SESSION = 3;

// The amount of time (in milliseconds) to wait for our backup regeneration
// debouncer to kick off a regeneration.
const REGENERATION_DEBOUNCE_RATE_MS = 10 * 60 * 1000; // 10 minutes

export function keepCurrentTabHistory(tabs) {
  let changed = false;
  for (const tab of tabs ?? []) {
    const entries = tab?.entries;
    if (entries?.length > 1) {
      const index = Math.max(
        0,
        Math.min(lazy.SessionStore.historyIndex(tab), entries.length - 1)
      );
      tab.entries = [entries[index]];
      tab.index = 1;
      delete tab.requestedIndex;
      changed = true;
    }
  }
  return changed;
}

/**
 * Class representing the sidebar object stored in the session file.
 * This object holds all the data related to tabs, groups, folders
 * and split view state.
 */
class nsZenSidebarObject {
  #sidebar = {};

  get data() {
    return Cu.cloneInto(this.#sidebar, {});
  }

  get dataWithoutCloning() {
    return this.#sidebar;
  }

  set data(data) {
    if (typeof data !== "object") {
      throw new Error("Sidebar data must be an object");
    }
    this.#sidebar = data;
  }
}

export class nsZenSessionManager {
  /**
   * The JSON file instance used to read/write session data.
   *
   * @type {JSONFile}
   */
  #file = null;
  /**
   * The sidebar object holding tabs, groups, folders and split view data.
   *
   * @type {nsZenSidebarObject}
   */
  #sidebarObject = new nsZenSidebarObject();
  /**
   * A deferred task to create backups of the session file.
   */
  #deferredBackupTask = null;

  #historyCleanup = null;

  init() {
    this.log("Initializing session manager");
    let backupTo = null;
    if (SHOULD_BACKUP_FILE) {
      backupTo = PathUtils.join(this.#backupFolderPath, "recovery.baklz4");
    }
    this.#file = new JSONFile({
      path: this.#storeFilePath,
      compression: "lz4",
      backupTo,
      beforeSave: () => this.#historyCleanup,
      useSizeHints: Services.prefs.getBoolPref(
        "zen.session-store.use-size-hints",
        true
      ),
    });
    this.log("Session file path:", this.#file.path);
    this.#deferredBackupTask = new lazy.DeferredTask(async () => {
      await this.#createBackupsIfNeeded();
    }, REGENERATION_DEBOUNCE_RATE_MS);
  }

  log(...args) {
    if (lazy.gShouldLog) {
      // eslint-disable-next-line no-console
      console.debug("ZenSessionManager:", ...args);
    }
  }

  get #storeFilePath() {
    return PathUtils.join(PathUtils.profileDir, FILE_NAME);
  }

  get #backupFolderPath() {
    return PathUtils.join(PathUtils.profileDir, "zen-sessions-backup");
  }

  async #getBackupRecoveryOrder() {
    let backupFiles = [
      PathUtils.join(this.#backupFolderPath, "clean.jsonlz4"),
      PathUtils.join(this.#backupFolderPath, "recovery.baklz4"),
    ];
    let prefix = PathUtils.join(this.#backupFolderPath, "zen-sessions-");
    try {
      let files = await IOUtils.getChildren(this.#backupFolderPath);
      files = files
        .filter(file => file.startsWith(prefix))
        .sort()
        .reverse();
      backupFiles.push(...files);
    } catch {
      /* ignore errors reading backup folder */
    }
    return backupFiles;
  }

  /**
   * Gets the spaces data from the Places database for migration.
   * This is only called once during the first run after updating
   * to a version that uses the new session manager.
   */
  async #getDataFromDBForMigration() {
    try {
      const { PlacesUtils } = ChromeUtils.importESModule(
        "resource://gre/modules/PlacesUtils.sys.mjs"
      );
      const db = await PlacesUtils.promiseDBConnection();
      let data = {};
      let rows = [];
      try {
        rows = await db.execute(
          "SELECT * FROM zen_workspaces ORDER BY created_at ASC"
        );
        data.spaces = rows.map(row => ({
          uuid: row.getResultByName("uuid"),
          name: row.getResultByName("name"),
          icon: row.getResultByName("icon"),
          containerTabId: row.getResultByName("container_id") ?? 0,
          position: row.getResultByName("position"),
          theme: row.getResultByName("theme_type")
            ? {
                type: row.getResultByName("theme_type"),
                gradientColors: JSON.parse(row.getResultByName("theme_colors")),
                opacity: row.getResultByName("theme_opacity"),
                rotation: row.getResultByName("theme_rotation"),
                texture: row.getResultByName("theme_texture"),
              }
            : null,
        }));
      } catch (e) {
        /* ignore errors reading spaces data, as it is not critical and we want to migrate even if we fail to read it */
        console.error(
          "Failed to read spaces data from database during migration",
          e
        );
      }
      try {
        rows = await db.execute("SELECT * FROM zen_pins ORDER BY position ASC");
        data.pins = rows.map(row => ({
          uuid: row.getResultByName("uuid"),
          title: row.getResultByName("title"),
          url: row.getResultByName("url"),
          containerTabId: row.getResultByName("container_id"),
          workspaceUuid: row.getResultByName("workspace_uuid"),
          position: row.getResultByName("position"),
          isEssential: Boolean(row.getResultByName("is_essential")),
          isGroup: Boolean(row.getResultByName("is_group")),
          parentUuid: row.getResultByName("folder_parent_uuid"),
          editedTitle: Boolean(row.getResultByName("edited_title")),
          folderIcon: row.getResultByName("folder_icon"),
          isFolderCollapsed: Boolean(
            row.getResultByName("is_folder_collapsed")
          ),
        }));
      } catch (e) {
        /* ignore errors reading pins data, as it is not critical and we want to migrate even if we fail to read it */
        console.error(
          "Failed to read pins data from database during migration",
          e
        );
      }
      const options = { decompress: true };
      if (
        Services.prefs.getBoolPref(
          "browser.sessionstore.encryption.available",
          false
        )
      ) {
        options.decrypt = "sessionstore";
      }
      for (const key of lazy.SessionFile.Paths.loadOrder) {
        const path = lazy.SessionFile.Paths[key];
        if (!path) {
          continue;
        }
        try {
          data.recoveryData = await IOUtils.readJSON(path, options);
          this.log(`Recovered session data for migration from ${key}`);
          break;
        } catch {
          /* ignore this candidate and try the next one */
        }
      }
      this._migrationData = data;
    } catch (e) {
      /* ignore errors during migration */
      console.error(e);
    }
  }

  async #readDataFromFile() {
    try {
      await this.#file.load();
      this._dataFromFile = this.#file.data;
      if (!this._dataFromFile?.spaces?.length) {
        // Go to the catch block to try to recover from backup files
        // if the file is empty or has invalid data, as it can happen if the app
        // crashes while writing the session file.
        throw new Error("No data in session file");
      }
    } catch {
      for (const backupFile of await this.#getBackupRecoveryOrder()) {
        try {
          let data = await IOUtils.readJSON(backupFile, { decompress: true });
          if (!data?.spaces?.length) {
            this.log(`Backup file ${backupFile} has no spaces, skipping`);
            continue;
          }
          this.log(`Recovered data from backup file ${backupFile}`);
          this._dataFromFile = data;
          break;
        } catch (e) {
          this.log(`Failed to read backup file ${backupFile}`, e);
        }
      }
    }
  }

  /**
   * Reads the session file and populates the sidebar object.
   * This should be only called once at startup.
   *
   * @see SessionFileInternal.read
   */
  async readFile() {
    this.init();
    try {
      this.log("Reading Zen session file from disk");
      await this.#readDataFromFile();
    } catch (e) {
      console.error("ZenSessionManager: Failed to read session file", e);
    }
    this.#sidebar = this._dataFromFile || {};
    if (
      !this.#sidebarWithoutCloning.spaces?.length &&
      !this._shouldRunMigration
    ) {
      this.log(
        "No spaces data found in session file, running migration",
        this.#sidebarWithoutCloning
      );
      // If we have no spaces data, we should run migration
      // to restore them from the database. Note we also do a
      // check if we already planned to run migration for optimization.
      this._shouldRunMigration = true;
      await this.#getDataFromDBForMigration();
    }
    if (
      Services.prefs.getBoolPref("zen.session-store.log-tab-entries", false)
    ) {
      for (const tab of this.#sidebarWithoutCloning.tabs || []) {
        this.log("Tab entry in session file:", tab);
      }
    }
    delete this._dataFromFile;
  }

  /**
   * Whether the user asked for only the pinned tabs to come back.
   */
  get #shouldRestoreOnlyPinned() {
    return (
      Services.prefs.getIntPref("browser.startup.page", 1) !==
        BROWSER_STARTUP_RESUME_SESSION ||
      lazy.PrivateBrowsingUtils.permanentPrivateBrowsing
    );
  }

  get #shouldRestoreFromCrash() {
    return (
      lazy.SessionStartup.previousSessionCrashed &&
      Services.prefs.getBoolPref("browser.sessionstore.resume_from_crash")
    );
  }

  /**
   * Whether this is the first startup of a new build. This stores the current
   * build ID, so it must only be called once per startup.
   *
   * @returns {boolean}
   */
  #checkForUpdatedBuild() {
    const buildId = Services.appinfo.platformBuildID;
    const lastBuildId = Services.prefs.getStringPref(LAST_BUILD_ID_PREF, "");
    if (buildId === lastBuildId) {
      return false;
    }
    this.log("Build ID has changed since last session", {
      buildId,
      lastBuildId,
    });
    Services.prefs.setStringPref(LAST_BUILD_ID_PREF, buildId);
    return true;
  }

  /**
   * Called when the session file is read. Restores the sidebar data
   * into all windows.
   *
   * @param {object} initialState
   *        The initial session state read from the session file.
   */
  onFileRead(initialState) {
    // For the first time after migration, we restore the tabs
    // That where going to be restored by SessionStore. The sidebar
    // object will always be empty after migration because we haven't
    // gotten the opportunity to save the session yet.
    if (this._shouldRunMigration) {
      initialState = this.#runStateMigration(initialState);
    }
    // Clear the memory of the groups saved in the session file,
    // as we don't really need them anyways.
    if (initialState?.savedGroups) {
      initialState.savedGroups = [];
    }
    if (!lazy.gWindowSyncEnabled) {
      return initialState;
    }
    const allowRestoreUnsynced = Services.prefs.getBoolPref(
      "zen.session-store.restore-unsynced-windows",
      true
    );
    if (initialState?.windows?.length && !allowRestoreUnsynced) {
      initialState.windows = initialState.windows.filter(win => {
        if (win.isZenUnsynced) {
          this.log("Skipping unsynced window during restore");
        }
        return !win.isZenUnsynced;
      });
    }
    // If there are no windows, we create an empty one. By default,
    // firefox would create simply a new empty window, but we want
    // to make sure that the sidebar object is properly initialized.
    // This would happen on first run after having a single private window
    // open when quitting the app, for example.
    let normalWindowsExist = initialState?.windows?.some(
      win =>
        !win.isPrivate &&
        !win.isPopup &&
        !win.isTaskbarTab &&
        !win.isZenUnsynced
    );
    if (!initialState?.windows?.length || !normalWindowsExist) {
      this.log("No windows found in initial state, creating an empty one");
      initialState ||= {};
      initialState.windows ||= [];
      // SessionStartup reads savedGroups off whatever we hand back.
      initialState.savedGroups ||= [];
      initialState.windows.push({
        tabs: [],
      });
    }
    return initialState;
  }

  /**
   * Called after @onFileRead, when session startup has crash checkpoint information available.
   * Restores the sidebar data into all windows, and runs any crash checkpoint related logic,
   * such as restoring only pinned tabs if the previous session was not crashed and the user
   * preference is set to do so.
   *
   * @param {object} initialState
   *        The initial session state read from the session file, possibly modified by onFileRead.
   */
  onCrashCheckpoints(initialState) {
    // When we don't have browser.startup.page set to resume session,
    // we only want to restore the pinned tabs into the new windows. Users
    // might still want their unpinned tabs after an update or a crash.
    // The build check goes first, as it always has to store the build ID.
    const restoreOnlyPinned =
      !this.#checkForUpdatedBuild() &&
      this.#shouldRestoreOnlyPinned &&
      !this.#shouldRestoreFromCrash;
    if (!lazy.gWindowSyncEnabled) {
      if (restoreOnlyPinned) {
        this.log("Window sync disabled, restoring only pinned tabs");
        for (const winData of initialState?.windows || []) {
          winData.tabs = (winData.tabs || []).filter(tab => tab.pinned);
        }
      }
      return;
    }
    if (restoreOnlyPinned && this.#sidebarWithoutCloning?.tabs) {
      this.log("Restoring only pinned tabs into windows");
      const sidebar = this.#sidebarWithoutCloning;
      sidebar.tabs = (sidebar.tabs || []).filter(tab => tab.pinned);
      this.#sidebar = sidebar;
    }
    // Restore all windows with the same sidebar object, this will
    // guarantee that all tabs, groups, folders and split view data
    // are properly synced across all windows.
    if (!this._shouldRunMigration) {
      this.log(
        `Restoring Zen session data into ${initialState.windows?.length || 0} windows`
      );
      for (let i = 0; i < initialState.windows.length; i++) {
        let winData = initialState.windows[i];
        if (
          winData.isZenUnsynced ||
          winData.isPrivate ||
          winData.isPopup ||
          winData.isTaskbarTab
        ) {
          continue;
        }
        if (restoreOnlyPinned) {
          winData.tabs = (winData.tabs || []).filter(tab => tab.pinned);
        }
        this.#restoreWindowData(winData);
      }
    } else if (initialState) {
      this.log("Saving windata state after migration");
      this.saveState(Cu.cloneInto(initialState, {}), true);
    }
    delete this._shouldRunMigration;
  }

  get #sidebar() {
    return this.#sidebarObject.data;
  }

  get #sidebarWithoutCloning() {
    return this.#sidebarObject.dataWithoutCloning;
  }

  set #sidebar(data) {
    this.#sidebarObject.data = data;
  }

  /**
   * Runs the state migration to restore spaces and pinned tabs
   * from the Places database into the initial session state.
   *
   * @param {object} initialState
   *        The initial session state read from the session file.
   */
  // eslint-disable-next-line complexity
  #runStateMigration(initialState) {
    this.log(
      "Restoring tabs from Places DB after migration",
      initialState,
      initialState?.lastSessionState,
      this._migrationData
    );
    if (!initialState?.windows?.length && this._migrationData?.recoveryData) {
      this.log("Using recovery data for migration");
      initialState = this._migrationData.recoveryData;
    }
    delete this._migrationData?.recoveryData;
    // Restore spaces into the sidebar object if we don't
    // have any yet.
    if (!this.#sidebarWithoutCloning.spaces?.length) {
      this.#sidebar = {
        ...this.#sidebar,
        spaces: this._migrationData?.spaces || [],
      };
    }
    if (
      !initialState?.windows?.length &&
      (initialState?.lastSessionState || initialState?.deferredInitialState)
    ) {
      initialState = {
        ...(initialState.lastSessionState || initialState.deferredInitialState),
      };
    }
    // There might be cases where there are no windows in the
    // initial state, for example if the user had 'restore previous
    // session' disabled before migration. In that case, we try
    // to restore the last closed normal window.
    if (!initialState?.windows?.length) {
      let normalClosedWindow = initialState?._closedWindows?.find(
        win => !win.isPopup && !win.isTaskbarTab && !win.isPrivate
      );
      if (normalClosedWindow) {
        initialState.windows = [Cu.cloneInto(normalClosedWindow, {})];
        this.log("Restoring tabs from last closed normal window");
      }
    }
    if (!initialState?.windows?.length) {
      initialState ||= {};
      initialState.windows = [
        {
          tabs: [],
        },
      ];
    }
    for (const winData of initialState?.windows || []) {
      winData.spaces =
        (winData.spaces?.length
          ? winData.spaces
          : this._migrationData?.spaces) || [];
      if (winData.tabs) {
        for (const tabData of winData.tabs) {
          let storeId = tabData.zenSyncId || tabData.zenPinnedId;
          const pinData = this._migrationData?.pins?.find(
            pin => pin.uuid === storeId
          );
          // We need to migrate the static label from the pin data as this information
          // was not stored in the session file before.
          if (pinData) {
            tabData.zenStaticLabel = pinData.editedTitle
              ? pinData.title
              : undefined;
          }
        }
      }
    }
    return initialState;
  }

  onRestoringClosedWindow(aWinData) {
    // We only want to save all pinned tabs if the user preference allows it.
    // See https://github.com/zen-browser/desktop/issues/12307
    if (this.#shouldRestoreOnlyPinned && aWinData?.tabs?.length) {
      this.log("Restoring only pinned tabs for closed window");
      this.#filterUnpinnedTabs(aWinData);
    }
  }

  /**
   * Filters out all unpinned tabs and groups from the given window data object.
   *
   * @param {object} aWindow - The window data object to filter.
   */
  #filterUnpinnedTabs(aWindow) {
    aWindow.tabs = aWindow.tabs.filter(tab => tab.pinned);
    aWindow.groups = aWindow.groups?.filter(group => group.pinned);
  }

  /**
   * Determines if a given window data object is saveable.
   *
   * @param {object} aWinData - The window data object to check.
   * @returns {boolean} True if the window is saveable, false otherwise.
   */
  #isWindowSaveable(aWinData) {
    return (
      !aWinData.isPopup &&
      !aWinData.isTaskbarTab &&
      !aWinData.isZenUnsynced &&
      // Still starting up or already tearing down.
      !!aWinData.spaces?.length
    );
  }

  /**
   * Saves the current session state. Collects data and writes to disk.
   *
   * @param {object} state The current session state.
   * @param {boolean} soon Whether to save the file soon or immediately.
   *        If true, the file will be saved asynchronously or when quitting
   *        the app. If false, the file will be saved immediately.
   * @param {object} options
   * @param {boolean} options.clearHistory Whether to clear existing backups
   *        before saving the already-sanitized shutdown state.
   */
  saveState(state, soon = false, { clearHistory = false } = {}) {
    if (clearHistory && !this.#historyCleanup) {
      this.#historyCleanup = this.#clearBackupHistory();
      IOUtils.profileBeforeChange.addBlocker(
        "ZenSessionManager: Clear history before saving the session",
        this.#historyCleanup
      );
    }

    let windows = state?.windows || [];
    windows = windows.filter(win => this.#isWindowSaveable(win));
    if (!windows.length) {
      // Don't save (or even collect) anything in permanent private
      // browsing mode. We also don't want to save if there are no windows.
      if (clearHistory && this.#file?.dataReady) {
        keepCurrentTabHistory(this.#file.data.tabs);
      }
      return;
    }
    if (!clearHistory && this.#sidebarWithoutCloning?.spaces?.length) {
      const cleanPath = PathUtils.join(this.#backupFolderPath, "clean.jsonlz4");
      IOUtils.copy(this.#storeFilePath, cleanPath, { recursive: true }).catch(
        () => {
          /* ignore errors creating clean backup, as it is not critical and
           * we want to save the session even if we fail to create it */
        }
      );
    }
    this.#collectWindowData(windows);
    // Let interested consumers (e.g. Firefox Sync) know fresh sidebar data
    // is available, without this module knowing anything about them.
    Services.obs.notifyObservers(null, "zen-sidebar-data-collected");
    // This would save the data to disk asynchronously or when quitting the app.
    let sidebar = this.#sidebarWithoutCloning;
    this.#file.data = sidebar;
    if (soon || clearHistory) {
      this.#file.saveSoon();
    } else {
      this.#file._save();
    }
    lazy.ZenLiveFoldersManager.saveState(soon);
    if (!clearHistory) {
      this.#debounceRegeneration();
    }
    this.log(`Saving Zen session data with ${sidebar.tabs?.length || 0} tabs`);
  }

  /**
   * Returns the sidebar data object.
   *
   * @returns {object}
   */
  getSidebarData() {
    return this.#sidebarWithoutCloning;
  }

  async #clearBackupHistory() {
    this.#deferredBackupTask?.disarm();
    await this.#deferredBackupTask?.finalize();

    // JSONFile uses the previous main file as the recovery backup on save.
    const paths = [
      this.#storeFilePath,
      ...(await this.#getBackupRecoveryOrder()),
    ];
    for (const path of paths) {
      try {
        const sidebar = await IOUtils.readJSON(path, { decompress: true });
        if (keepCurrentTabHistory(sidebar?.tabs)) {
          await IOUtils.writeJSON(path, sidebar, {
            compress: true,
            tmpPath: path + ".tmp",
          });
        }
      } catch (error) {
        if (error.name !== "NotFoundError") {
          console.error(
            "ZenSessionManager: Failed to clear backup history",
            error
          );
        }
      }
    }
  }

  /**
   * Called when the last known backup should be deleted and a new one
   * created. This uses the #deferredBackupTask to debounce clusters of
   * events that might cause such a regeneration to occur.
   */
  #debounceRegeneration() {
    this.#deferredBackupTask.arm();
  }

  /**
   * Creates backups of the session file if needed. We only keep
   * a limited number of backups to avoid using too much disk space.
   * The way we are doing this is by replacing the file for today's
   * date if it already exists, otherwise we create a new one.
   * We then delete the oldest backups if we exceed the maximum
   * number of backups allowed.
   *
   * We run the next backup creation after a delay or when idling,
   * to avoid blocking the main thread during session saves.
   */
  async #createBackupsIfNeeded() {
    if (!SHOULD_BACKUP_FILE) {
      return;
    }
    if (!this.#sidebarWithoutCloning?.spaces?.length) {
      this.log("Session file has no spaces, skipping backup");
      return;
    }
    try {
      const today = new Date();
      const backupFolder = this.#backupFolderPath;
      await IOUtils.makeDirectory(backupFolder, {
        ignoreExisting: true,
        createAncestors: true,
      });
      // Since backups from days ago are not that useful compared to more
      // recent ones, we would ideally want to keep more backups for recent days
      // and less for older ones. To achieve this, we create backups only
      // every few hours (configurable via gBackupHourSpan), so that we
      // can have multiple backups per day for recent days, but only
      // one backup per day for older days.
      // Use the local date, since the hour below is local too. Otherwise the
      // file names don't sort in the order the backups were made.
      const pad = n => String(n).padStart(2, "0");
      const year = today.getFullYear();
      const month = pad(today.getMonth() + 1);
      let dateToUse = `${year}-${month}-${pad(today.getDate())}`; // YYYY-MM-DD
      const hourSpan = Math.min(Math.max(1, lazy.gBackupHourSpan), 24);
      const backupHour = Math.floor(today.getHours() / hourSpan) * hourSpan;
      dateToUse += `-${String(backupHour).padStart(2, "0")}`;
      const todayFileName = `zen-sessions-${dateToUse}.jsonlz4`;
      const todayFilePath = PathUtils.join(backupFolder, todayFileName);
      const sessionFilePath = this.#file.path;
      this.log(`Backing up session file to ${todayFileName}`);
      await IOUtils.copy(sessionFilePath, todayFilePath, {
        noOverwrite: false,
      });
      // Now we need to check if we have exceeded the maximum
      // number of backups allowed, and delete the oldest ones
      // if needed.
      let prefix = PathUtils.join(backupFolder, "zen-sessions-");
      let files = await IOUtils.getChildren(backupFolder);
      files = files.filter(file => file.startsWith(prefix)).sort();
      for (let i = 0; i < files.length - lazy.gMaxSessionBackups; i++) {
        this.log(`Deleting old backup file ${files[i]}`);
        await IOUtils.remove(files[i]);
      }
    } catch (e) {
      console.error(
        "ZenSessionManager: Failed to create session file backups",
        e
      );
    }
  }

  /**
   * Saves the session data for a closed window if it meets the criteria.
   * See SessionStoreInternal.maybeSaveClosedWindow for more details.
   *
   * @param {object} aWinData - The window data object to save.
   * @param {boolean} isLastWindow - Whether this is the last saveable window.
   */
  maybeSaveClosedWindow(aWinData, isLastWindow) {
    // We only want to save the *last* normal window that is closed.
    // If its not the last window, we can still update the sidebar object
    // based on other open windows.
    if (
      aWinData.isPopup ||
      aWinData.isTaskbarTab ||
      aWinData.isZenUnsynced ||
      !isLastWindow
    ) {
      return;
    }
    this.log("Saving closed window session data into Zen session store");
    this.saveState({ windows: [aWinData] }, true);
  }

  /**
   * Collects session data for a given window.
   *
   * @param {object} aStateWindows The array of window state objects.
   */
  #collectWindowData(aStateWindows) {
    // We only want to collect the sidebar data once from
    // a single window, as all windows share the same
    // sidebar data.
    let sidebarData = {};

    sidebarData.lastCollected = Date.now();
    this.#collectTabsData(sidebarData, aStateWindows);
    this.#sidebar = sidebarData;
  }

  /**
   * Determines whether a tab should be collected based on its data.
   *
   * @param {object} tabData - The tab data object to evaluate.
   * @returns {boolean} True if the tab should be collected, false otherwise.
   */
  #shouldCollectTab(tabData) {
    if (!tabData || (tabData.zenIsEmpty && !tabData.groupId)) {
      return false;
    }
    // See gh-12152.
    return !!tabData.zenSyncId || !this.#isBlankTabData(tabData);
  }

  /**
   * Whether a tab's data holds nothing.
   *
   * @param {object} aTabData - A tab's collected data
   * @returns {boolean} Whether it is one of those stand-ins
   */
  #isBlankTabData(aTabData) {
    const entries = aTabData.entries || [];
    return (
      !entries.length ||
      (entries.length === 1 &&
        (() => {
          const entryUrl = entries[0].url;
          const aTabState = aTabData;
          return (
            entryUrl == "about:blank" ||
            (entryUrl == "about:home" && !aTabState.splitViewId) ||
            (entryUrl == "about:newtab" && !aTabState.splitViewId) ||
            entryUrl == "about:privatebrowsing"
          );
        })())
    );
  }

  /**
   * Decides which of a tab's two copies to keep for the session.
   *
   * @param {object} aCandidate - The copy just come across
   * @param {object} aKept - The copy held so far
   * @returns {boolean} Whether the candidate should take its place
   */
  #isBetterTabData(aCandidate, aKept) {
    // See gh-14004.
    const candidateIsBlank = this.#isBlankTabData(aCandidate);
    if (candidateIsBlank !== this.#isBlankTabData(aKept)) {
      return !candidateIsBlank;
    }
    return !!aCandidate._zenIsActiveTab;
  }

  #collectUsedTabsFromWindows(aStateWindows) {
    const tabIdRelationMap = new Map();
    for (const window of aStateWindows) {
      // Only accept the tabs with `_zenIsActiveTab` set to true from
      // every window. We do this to avoid collecting tabs with invalid
      // state when multiple windows are open. Note that if we a tab without
      // this flag set in any other window, we just add it anyway.
      for (const tabData of window.tabs || []) {
        if (!this.#shouldCollectTab(tabData)) {
          continue;
        }
        const kept = tabIdRelationMap.get(tabData.zenSyncId);
        if (!kept || this.#isBetterTabData(tabData, kept)) {
          tabIdRelationMap.set(tabData.zenSyncId, tabData);
        }
      }
    }
    return Array.from(tabIdRelationMap.values());
  }

  /**
   * Collects session data for all tabs in a given window.
   *
   * @param {object} sidebarData The sidebar data object to populate.
   * @param {object} aStateWindows The array of window state objects.
   */
  #collectTabsData(sidebarData, aStateWindows) {
    sidebarData.tabs = this.#collectUsedTabsFromWindows(aStateWindows);

    let firstWindow = aStateWindows[0];
    sidebarData.folders = firstWindow.folders;
    sidebarData.splitViewData = firstWindow.splitViewData;
    sidebarData.groups = firstWindow.groups;
    sidebarData.spaces = firstWindow.spaces;
  }

  /**
   * Restores the sidebar data into a given window data object.
   * We do this in order to make sure all new window objects
   * have the same sidebar data.
   *
   * @param {object} aWindowData The window data object to restore into.
   */
  #restoreWindowData(aWindowData) {
    const sidebar = this.#sidebar;
    if (!sidebar) {
      return;
    }
    // If we should only sync the pinned tabs, we should only edit the unpinned
    // tabs in the window data and keep the pinned tabs from the window data,
    // as they should be the same as the ones in the sidebar.
    if (lazy.gSyncOnlyPinnedTabs) {
      let pinnedTabs = (sidebar.tabs || []).filter(tab => tab.pinned);
      let unpinedWindowTabs = (aWindowData.tabs || []).filter(
        tab => !tab.pinned
      );
      aWindowData.tabs = [...pinnedTabs, ...unpinedWindowTabs];

      // We restore ALL the split view data in the sidebar, if the group doesn't exist in the window,
      // it should be a no-op anyways.
      aWindowData.splitViewData = [
        ...(sidebar.splitViewData || []),
        ...(aWindowData.splitViewData || []),
      ];
      // Same thing with groups, we restore all the groups from the sidebar, if they don't have any
      // existing tabs in the window, they should be a no-op.
      aWindowData.groups = [
        ...(sidebar.groups || []),
        ...(aWindowData.groups || []),
      ];
    } else {
      aWindowData.tabs = sidebar.tabs || [];
      aWindowData.splitViewData = sidebar.splitViewData;
      aWindowData.groups = sidebar.groups;
    }

    // Folders are always pinned, so we dont need to check for the pinned state here.
    aWindowData.folders = sidebar.folders;
    if (sidebar.spaces?.length) {
      aWindowData.spaces = sidebar.spaces;
    }
    this.log("Restored sidebar data into window", {
      tabs: aWindowData.tabs?.length || 0,
      groups: aWindowData.groups?.length || 0,
      folders: aWindowData.folders?.length || 0,
      spaces: aWindowData.spaces?.length || 0,
    });
  }

  /**
   * Restores a new window with Zen session data. This should be called
   * not at startup, but when a new window is opened by the user.
   *
   * @param {Window} aWindow
   *        The window to restore.
   * @param {object} SessionStoreInternal
   *        The SessionStore module instance.
   * @param {boolean} fromClosedWindow
   *        Whether this new window is being restored from a closed window.
   */
  restoreNewWindow(aWindow, SessionStoreInternal, fromClosedWindow = false) {
    if (aWindow.gZenWorkspaces?.privateWindowOrDisabled) {
      return;
    }
    this.log("Restoring new window with Zen session data");
    void lazy.SessionStore.getCurrentState(true);
    // We want to iterate all windows except from aWindow's own ID (string).
    // SessionStoreInternal._windows is an object, with the ID as key and the
    // window data as value, so we need to filter out the values that have the
    // same ID as aWindow's. but lets filter it into an array to make it easier to work with.
    let windows = [];
    const currentWindowId = SessionStoreInternal.getWindowId(aWindow);
    for (const winKey of Object.keys(SessionStoreInternal._windows)) {
      const winData = SessionStoreInternal._windows[winKey];
      if (
        winData &&
        winKey !== currentWindowId &&
        !winData.isPrivate &&
        !winData.isPopup &&
        !winData.isTaskbarTab &&
        !winData.isZenUnsynced
      ) {
        windows.push(winData);
      }
    }
    // Tabs come from all synced windows below. Don't clone the first
    // window's entire tab history just to discard it.
    const newWindow = Cu.cloneInto({ ...windows[0], tabs: null }, {});
    newWindow.tabs = this.#collectUsedTabsFromWindows(windows);
    let shouldRestoreOnlyPinned =
      !lazy.gWindowSyncEnabled || lazy.gSyncOnlyPinnedTabs;
    if (windows.length < 1) {
      // We only want to restore the sidebar object if we found
      // only one normal window to clone from (which is the one
      // we are opening).
      this.log("Restoring sidebar data into new window");
      this.#restoreWindowData(newWindow);
      shouldRestoreOnlyPinned ||= this.#shouldRestoreOnlyPinned;
    }
    if (shouldRestoreOnlyPinned) {
      // Don't bring over any unpinned tabs if window sync is disabled or if syncing only pinned tabs.
      this.#filterUnpinnedTabs(newWindow);
    }

    // These are window-specific from the previous window state that
    // we don't want to restore into the new window. Otherwise, new
    // windows would appear overlapping the previous one, or with
    // the same size and position, which should be decided by the
    // window manager.
    if (!fromClosedWindow) {
      delete newWindow.selected;
      delete newWindow.screenX;
      delete newWindow.screenY;
      delete newWindow.width;
      delete newWindow.height;
      delete newWindow.sizemode;
      delete newWindow.sizemodeBeforeMinimized;
      delete newWindow.zIndex;
      delete newWindow.workspaceID;
    }

    const newState = { windows: [newWindow] };
    this.log(`Cloning window with ${newWindow.tabs.length} tabs`);

    SessionStoreInternal._deferredInitialState = newState;
    SessionStoreInternal.initializeWindow(aWindow, newState);
    this.#refreshRestoredTabsState(aWindow, SessionStoreInternal).catch(e =>
      console.error("ZenSessionManager: Failed to refresh restored tabs", e)
    );
  }

  /**
   * The state we clone into a new window comes from the parent process
   * cache, which may lag behind the content processes (e.g. for a tab that
   * was opened or navigated right before opening the new window). After the
   * new window has been restored, flush the previous window and update each
   * counterpart tab that hasn't started loading yet.
   *
   * @param {Window} aWindow
   *        The newly restored window.
   * @param {object} SessionStoreInternal
   *        The SessionStore module instance.
   */
  async #refreshRestoredTabsState(aWindow, SessionStoreInternal) {
    // Wait until the tabs have actually been created in the new window.
    await aWindow.gZenWorkspaces.promiseInitialized;
    if (aWindow.closed) {
      return;
    }
    // Only refresh from the most recently used window: any other window
    // already reported its state when it lost focus, so the cloned data
    // is up to date for it.
    let previousWindow = null;
    for (const win of SessionStoreInternal._browserWindows) {
      if (win !== aWindow && !win.closed) {
        previousWindow = win;
        break;
      }
    }
    if (!previousWindow) {
      return;
    }
    for (const tab of previousWindow.gZenWorkspaces.allStoredTabs) {
      const syncId = tab.getAttribute("id");
      // A tab that has never loaded has no state in the content process,
      // so there's nothing newer to flush out of it.
      if (!syncId || tab.closing || !tab.linkedPanel) {
        continue;
      }
      const targetTab = aWindow.document.getElementById(syncId);
      // Only refresh a tab that hasn't started loading: setting the state
      // of a loaded tab would reload it.
      if (
        !aWindow.gBrowser.isTab(targetTab) ||
        targetTab.linkedPanel ||
        targetTab.closing
      ) {
        continue;
      }
      lazy.TabStateFlusher.flush(tab.linkedBrowser)
        .then(() => {
          // Things may have changed while the flush was in flight.
          if (
            aWindow.closed ||
            tab.closing ||
            targetTab.linkedPanel ||
            targetTab.closing
          ) {
            return;
          }
          lazy.SessionStore.setTabState(
            targetTab,
            lazy.SessionStore.getTabState(tab)
          );
        })
        .catch(e =>
          console.error("ZenSessionManager: Failed to refresh tab state", e)
        );
    }
  }

  /**
   * Called when a new empty session is created. For example,
   * when creating a new profile or when the user installed it for
   * the first time.
   *
   * @param {Window} aWindow
   */
  onNewEmptySession(aWindow) {
    this.log("Restoring empty session with Zen session data");
    aWindow.gZenWorkspaces.restoreWorkspacesFromSessionStore({
      spaces: this.#sidebarWithoutCloning.spaces || [],
    });
    // There is no restore coming for this window, so nothing else is going to
    // tell the spaces their tabs are in place.
    aWindow.gZenWorkspaces.onWindowRestored();
  }

  /**
   * Gets the cloned spaces data from the sidebar object.
   * This is used during migration to restore spaces into
   * the initial session state.
   *
   * @returns {Array} The cloned spaces data.
   */
  getClonedSpaces() {
    const sidebar = this.#sidebarWithoutCloning;
    if (!sidebar || !sidebar.spaces) {
      return [];
    }
    return Cu.cloneInto(sidebar.spaces, {});
  }
}

export const ZenSessionStore = new nsZenSessionManager();
