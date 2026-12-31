/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Integration of workspace-specific bookmarks into Places
window.ZenWorkspaceBookmarksStorage = {
  lazy: {},

  async init() {
    ChromeUtils.defineESModuleGetters(this.lazy, {
      PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
    });
    this.promiseInitialized = new Promise(resolve => {
      this._resolveInitialized = resolve;
    });
    try {
      // Every browser window runs this. In steady state the schema is already
      // current, so answer that from the shared read-only connection first.
      if (!Services.startup.shuttingDown) {
        const readOnly = await this.lazy.PlacesUtils.promiseDBConnection();
        if (
          !(await this._isSchemaCurrent(readOnly)) &&
          !Services.startup.shuttingDown
        ) {
          await this._ensureTable();
        }
      }
    } finally {
      this._resolveInitialized();
      delete this._resolveInitialized;
    }
  },

  /**
   * Whether the tables are already on the current schema.
   *
   * @param {object} db - A Places connection, read-only is fine.
   * @returns {Promise<boolean>}
   */
  async _isSchemaCurrent(db) {
    const rows = await db.execute(`
      SELECT value FROM moz_meta
      WHERE key = 'zen_bookmarks_workspaces_schema_version'
    `);
    return (
      rows[0]?.getResultByName("value") >= 1 &&
      (await db.tableExists("zen_bookmarks_workspaces")) &&
      (await db.tableExists("zen_bookmarks_workspaces_changes"))
    );
  },

  /**
   * Creates the bookmark space tables, or rebuilds them on the current
   * schema if they come from an older version.
   */
  async _ensureTable() {
    await this.lazy.PlacesUtils.withConnectionWrapper(
      "ZenWorkspaceBookmarksStorage.init",
      async db => {
        await db.executeTransaction(async () => {
          const rows = await db.execute(`
            SELECT value FROM moz_meta
            WHERE key = 'zen_bookmarks_workspaces_schema_version'
          `);
          // Nothing to do once the tables are on version 1. Places can drop
          // them when it recovers a corrupt database, so check they still exist.
          if (
            rows[0]?.getResultByName("value") >= 1 &&
            (await db.tableExists("zen_bookmarks_workspaces")) &&
            (await db.tableExists("zen_bookmarks_workspaces_changes"))
          ) {
            return;
          }

          // A bookmark can be in more than one space. Spaces live in the
          // session store, so workspace_uuid has no foreign key.
          for (const [tableName, columns] of [
            [
              "zen_bookmarks_workspaces",
              "created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL",
            ],
            [
              "zen_bookmarks_workspaces_changes",
              "change_type TEXT NOT NULL, timestamp INTEGER NOT NULL",
            ],
          ]) {
            await db.execute(`
              CREATE TABLE ${tableName}_new (
                id INTEGER PRIMARY KEY,
                bookmark_guid TEXT NOT NULL,
                workspace_uuid TEXT NOT NULL,
                ${columns},
                UNIQUE(bookmark_guid, workspace_uuid),
                FOREIGN KEY(bookmark_guid) REFERENCES moz_bookmarks(guid) ON DELETE CASCADE
              )
            `);
            if (await db.tableExists(tableName)) {
              // Copy the existing rows over. Rows whose bookmark is gone would
              // fail the foreign key, so leave them out.
              await db.execute(`
                INSERT INTO ${tableName}_new
                SELECT * FROM ${tableName}
                WHERE bookmark_guid IN (SELECT guid FROM moz_bookmarks)
              `);
              await db.execute(`DROP TABLE ${tableName}`);
            }
            await db.execute(
              `ALTER TABLE ${tableName}_new RENAME TO ${tableName}`
            );
          }

          // Create indexes for fast lookups
          await db.execute(`
            CREATE INDEX idx_bookmarks_workspaces_lookup
              ON zen_bookmarks_workspaces(workspace_uuid, bookmark_guid)
          `);
          await db.execute(`
            CREATE INDEX idx_bookmarks_workspaces_changes
              ON zen_bookmarks_workspaces_changes(bookmark_guid, workspace_uuid)
          `);
          await db.execute(`
            INSERT OR REPLACE INTO moz_meta (key, value)
            VALUES ('zen_bookmarks_workspaces_schema_version', 1)
          `);
        });
      }
    );
  },

  /**
   * Updates the last change timestamp in the metadata table.
   *
   * @param {object} db - The database connection.
   */
  async updateLastChangeTimestamp(db) {
    const now = Date.now();
    await this.promiseInitialized;
    await db.execute(
      `
      INSERT OR REPLACE INTO moz_meta (key, value)
      VALUES ('zen_bookmarks_workspaces_last_change', :now)
    `,
      { now }
    );
  },

  /**
   * Gets the timestamp of the last change.
   *
   * @returns {Promise<number>} The timestamp of the last change.
   */
  async getLastChangeTimestamp() {
    const db = await this.lazy.PlacesUtils.promiseDBConnection();
    await this.promiseInitialized;
    const result = await db.executeCached(`
      SELECT value FROM moz_meta WHERE key = 'zen_bookmarks_workspaces_last_change'
    `);
    return result.length ? parseInt(result[0].getResultByName("value"), 10) : 0;
  },

  async getBookmarkWorkspaces(bookmarkGuid) {
    await this.promiseInitialized;
    const db = await this.lazy.PlacesUtils.promiseDBConnection();
    let rows = [];
    try {
      rows = await db.execute(
        `
      SELECT workspace_uuid
      FROM zen_bookmarks_workspaces
      WHERE bookmark_guid = :bookmark_guid
    `,
        { bookmark_guid: bookmarkGuid }
      );
    } catch (e) {
      console.error("Error fetching bookmark workspaces:", e);
    }

    return rows.map(row => row.getResultByName("workspace_uuid"));
  },

  /**
   * Get all bookmark GUIDs organized by workspace UUID.
   *
   * @returns {Promise<object>} A dictionary with workspace UUIDs as keys and arrays of bookmark GUIDs as values.
   * @example
   * // Returns:
   * {
   *   "workspace-uuid-1": ["bookmark-guid-1", "bookmark-guid-2"],
   *   "workspace-uuid-2": ["bookmark-guid-3"]
   * }
   */
  async getBookmarkGuidsByWorkspace() {
    await this.promiseInitialized;
    const db = await this.lazy.PlacesUtils.promiseDBConnection();
    const rows = await db.execute(`
      SELECT workspace_uuid, GROUP_CONCAT(bookmark_guid) as bookmark_guids
      FROM zen_bookmarks_workspaces
      GROUP BY workspace_uuid
    `);

    const result = {};
    for (const row of rows) {
      const workspaceUuid = row.getResultByName("workspace_uuid");
      const bookmarkGuids = row.getResultByName("bookmark_guids");
      result[workspaceUuid] = bookmarkGuids ? bookmarkGuids.split(",") : [];
    }

    return result;
  },

  /**
   * Moves every bookmark association from one workspace to another.
   * Existing target associations are kept and duplicates are not created.
   *
   * @param {string} sourceUuid - The workspace being removed.
   * @param {string} targetUuid - The workspace receiving its bookmarks.
   * @returns {Promise<number>} How many bookmark associations were moved.
   */
  async mergeWorkspaceBookmarks(sourceUuid, targetUuid) {
    if (!sourceUuid || !targetUuid || sourceUuid === targetUuid) {
      return 0;
    }
    await this.promiseInitialized;
    let moved = 0;
    await this.lazy.PlacesUtils.withConnectionWrapper(
      "ZenWorkspaceBookmarksStorage.mergeWorkspaceBookmarks",
      async db => {
        await db.executeTransaction(async () => {
          const rows = await db.execute(
            `
              SELECT bookmark_guid
              FROM zen_bookmarks_workspaces
              WHERE workspace_uuid = :source_uuid
            `,
            { source_uuid: sourceUuid }
          );
          const bookmarkGuids = rows.map(row =>
            row.getResultByName("bookmark_guid")
          );
          if (!bookmarkGuids.length) {
            return;
          }
          const now = Date.now();
          for (const bookmarkGuid of bookmarkGuids) {
            const existing = await db.execute(
              `
                SELECT 1
                FROM zen_bookmarks_workspaces
                WHERE bookmark_guid = :bookmark_guid
                  AND workspace_uuid = :target_uuid
              `,
              {
                bookmark_guid: bookmarkGuid,
                target_uuid: targetUuid,
              }
            );
            if (!existing.length) {
              await db.execute(
                `
                  INSERT INTO zen_bookmarks_workspaces (
                    bookmark_guid, workspace_uuid, created_at, updated_at
                  ) VALUES (
                    :bookmark_guid, :workspace_uuid, :now, :now
                  )
                `,
                {
                  bookmark_guid: bookmarkGuid,
                  workspace_uuid: targetUuid,
                  now,
                }
              );
              await this._recordChange(db, bookmarkGuid, targetUuid, "added");
            }
            await db.execute(
              `
                DELETE FROM zen_bookmarks_workspaces
                WHERE bookmark_guid = :bookmark_guid
                  AND workspace_uuid = :source_uuid
              `,
              {
                bookmark_guid: bookmarkGuid,
                source_uuid: sourceUuid,
              }
            );
            await this._recordChange(db, bookmarkGuid, sourceUuid, "removed");
            moved++;
          }
          await db.execute(
            `
              INSERT OR REPLACE INTO moz_meta (key, value)
              VALUES ('zen_bookmarks_workspaces_last_change', :now)
            `,
            { now }
          );
        });
      }
    );
    if (moved) {
      Services.obs.notifyObservers(
        null,
        "workspace-bookmarks-updated",
        JSON.stringify({
          sourceWorkspaceUuid: sourceUuid,
          targetWorkspaceUuid: targetUuid,
        })
      );
    }
    return moved;
  },

  /**
   * Restores workspace bookmark associations after undoing a space merge.
   *
   * @param {string} sourceUuid - The restored source workspace.
   * @param {string} targetUuid - The target workspace that received them.
   * @param {Array<string>} sourceBookmarks - Bookmarks originally in source.
   * @param {Array<string>} targetBookmarksBefore - Bookmarks already in
   *   target before the merge, so they are not removed from target on undo.
   * @returns {Promise<number>} How many source associations were restored.
   */
  async restoreMergedWorkspaceBookmarks(
    sourceUuid,
    targetUuid,
    sourceBookmarks,
    targetBookmarksBefore
  ) {
    if (
      !sourceUuid ||
      !targetUuid ||
      sourceUuid === targetUuid ||
      !sourceBookmarks?.length
    ) {
      return 0;
    }
    await this.promiseInitialized;
    const targetHad = new Set(targetBookmarksBefore || []);
    let restored = 0;
    await this.lazy.PlacesUtils.withConnectionWrapper(
      "ZenWorkspaceBookmarksStorage.restoreMergedWorkspaceBookmarks",
      async db => {
        await db.executeTransaction(async () => {
          const now = Date.now();
          for (const bookmarkGuid of sourceBookmarks) {
            const existingSource = await db.execute(
              `
                SELECT 1
                FROM zen_bookmarks_workspaces
                WHERE bookmark_guid = :bookmark_guid
                  AND workspace_uuid = :source_uuid
              `,
              { bookmark_guid: bookmarkGuid, source_uuid: sourceUuid }
            );
            if (!existingSource.length) {
              await db.execute(
                `
                  INSERT INTO zen_bookmarks_workspaces (
                    bookmark_guid, workspace_uuid, created_at, updated_at
                  ) VALUES (
                    :bookmark_guid, :workspace_uuid, :now, :now
                  )
                `,
                {
                  bookmark_guid: bookmarkGuid,
                  workspace_uuid: sourceUuid,
                  now,
                }
              );
              await this._recordChange(db, bookmarkGuid, sourceUuid, "added");
              restored++;
            }
            if (!targetHad.has(bookmarkGuid)) {
              await db.execute(
                `
                  DELETE FROM zen_bookmarks_workspaces
                  WHERE bookmark_guid = :bookmark_guid
                    AND workspace_uuid = :target_uuid
                `,
                { bookmark_guid: bookmarkGuid, target_uuid: targetUuid }
              );
              await this._recordChange(db, bookmarkGuid, targetUuid, "removed");
            }
          }
          await db.execute(
            `
              INSERT OR REPLACE INTO moz_meta (key, value)
              VALUES ('zen_bookmarks_workspaces_last_change', :now)
            `,
            { now }
          );
        });
      }
    );
    if (restored) {
      Services.obs.notifyObservers(
        null,
        "workspace-bookmarks-updated",
        JSON.stringify({
          sourceWorkspaceUuid: sourceUuid,
          targetWorkspaceUuid: targetUuid,
          restored: true,
        })
      );
    }
    return restored;
  },

  async _recordChange(db, bookmarkGuid, workspaceUuid, changeType) {
    const now = Date.now();
    await db.execute(
      `
        INSERT OR REPLACE INTO zen_bookmarks_workspaces_changes (
          bookmark_guid, workspace_uuid, change_type, timestamp
        ) VALUES (
          :bookmark_guid, :workspace_uuid, :change_type, :timestamp
        )
      `,
      {
        bookmark_guid: bookmarkGuid,
        workspace_uuid: workspaceUuid,
        change_type: changeType,
        timestamp: Math.floor(now / 1000),
      }
    );
  },

  /**
   * Get all changed bookmarks with their change types.
   *
   * @returns {Promise<object>} An object mapping bookmark+workspace pairs to their change data.
   */
  async getChangedIDs() {
    await this.promiseInitialized;
    const db = await this.lazy.PlacesUtils.promiseDBConnection();
    const rows = await db.execute(`
      SELECT bookmark_guid, workspace_uuid, change_type, timestamp
      FROM zen_bookmarks_workspaces_changes
    `);

    const changes = {};
    for (const row of rows) {
      const key = `${row.getResultByName("bookmark_guid")}:${row.getResultByName("workspace_uuid")}`;
      changes[key] = {
        type: row.getResultByName("change_type"),
        timestamp: row.getResultByName("timestamp"),
      };
    }
    return changes;
  },

  /**
   * Clear all recorded changes.
   */
  async clearChangedIDs() {
    await this.promiseInitialized;
    await this.lazy.PlacesUtils.withConnectionWrapper(
      "ZenWorkspaceBookmarksStorage.clearChangedIDs",
      async db => {
        await db.execute(`DELETE FROM zen_bookmarks_workspaces_changes`);
      }
    );
  },
};

ZenWorkspaceBookmarksStorage.init();
