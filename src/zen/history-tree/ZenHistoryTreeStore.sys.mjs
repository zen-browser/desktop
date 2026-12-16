// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  Sqlite: "resource://gre/modules/Sqlite.sys.mjs",
});

const DB_FILE_NAME = "zen-history-tree.sqlite";
const SCHEMA_VERSION = 1;

// How long after a visit Places may still tell us how it was made (typed,
// bookmark, ...). Places writes visits asynchronously, so its event can land
// a little before or after our own location change.
const TRANSITION_MATCH_WINDOW_MS = 5000;

/**
 * The kinds of edges the history tree records. Every visit node has exactly
 * one incoming "creation" edge (stored as its parent), which keeps the visits
 * a forest. Tab switches are extra edges between existing visits: in the
 * graph view they are what makes the history cyclic.
 */
export const EDGE_TYPES = Object.freeze({
  // First page of a space in this browser session.
  ROOT: "root",
  // Same-tab navigations.
  LINK: "link",
  TYPED: "typed",
  BOOKMARK: "bookmark",
  BACK: "back",
  FORWARD: "forward",
  RELOAD: "reload",
  IN_PAGE: "in-page",
  // A page loaded in a tab that was just created.
  NEW_TAB: "new-tab",
  OPENED: "opened",
  GLANCE: "glance",
  RESTORE: "restore",
  // Tab switches between existing visits (no new node).
  SWITCH: "switch",
  NEWTAB_SWITCH: "newtab-switch",
  CLOSE_SWITCH: "close-switch",
  SPACE_SWITCH: "space-switch",
});

/** Edge types that never create a node: they link two existing visits. */
export const SWITCH_EDGE_TYPES = Object.freeze(
  new Set([
    EDGE_TYPES.SWITCH,
    EDGE_TYPES.NEWTAB_SWITCH,
    EDGE_TYPES.CLOSE_SWITCH,
    EDGE_TYPES.SPACE_SWITCH,
  ])
);

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS sessions (
     id INTEGER PRIMARY KEY,
     started INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS nodes (
     id INTEGER PRIMARY KEY,
     session_id INTEGER NOT NULL,
     space_id TEXT NOT NULL DEFAULT '',
     tab_id INTEGER,
     url TEXT NOT NULL,
     host TEXT NOT NULL DEFAULT '',
     title TEXT,
     time INTEGER NOT NULL,
     parent_id INTEGER,
     edge_type TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS edges (
     id INTEGER PRIMARY KEY,
     session_id INTEGER NOT NULL,
     space_id TEXT NOT NULL DEFAULT '',
     from_node INTEGER NOT NULL,
     to_node INTEGER NOT NULL,
     type TEXT NOT NULL,
     time INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS nodes_space_time ON nodes (space_id, time)`,
  `CREATE INDEX IF NOT EXISTS nodes_url ON nodes (url)`,
  `CREATE INDEX IF NOT EXISTS edges_space_time ON edges (space_id, time)`,
  `CREATE INDEX IF NOT EXISTS edges_to ON edges (to_node)`,
];

function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

/**
 * Stores the history tree in its own SQLite file in the profile, next to
 * places.sqlite. Places only knows "visit B came from visit A" for some
 * link clicks; it has no idea about tabs, spaces or tab switches, so we keep
 * those here and only borrow titles and transition types from Places.
 *
 * All writes go through one promise queue so that node ids handed out as
 * promises are always resolved in the order the events happened.
 */
class ZenHistoryTreeStoreImpl {
  #connPromise = null;
  #closed = false;
  #sessionIdPromise = null;
  #queue = Promise.resolve();
  #roots = new Map();
  #recentTransitions = new Map();
  #placesListenerAdded = false;
  #placesListener = events => this.#onPlacesEvents(events);

  init() {
    if (this.#placesListenerAdded) {
      return;
    }
    this.#placesListenerAdded = true;
    lazy.PlacesUtils.observers.addListener(
      ["page-visited", "page-title-changed", "page-removed", "history-cleared"],
      this.#placesListener
    );
    const retentionDays = Services.prefs.getIntPref(
      "zen.history-tree.retention-days",
      0
    );
    if (retentionDays > 0) {
      this.prune(Date.now() - retentionDays * 24 * 60 * 60 * 1000).catch(
        console.error
      );
    }
  }

  // --- connection ---------------------------------------------------------

  #getConnection() {
    if (this.#closed) {
      return Promise.reject(new Error("ZenHistoryTree: database is closed"));
    }
    if (!this.#connPromise) {
      this.#connPromise = this.#openConnection();
      this.#connPromise.catch(e => {
        console.error("ZenHistoryTree: could not open database", e);
        this.#connPromise = null;
      });
    }
    return this.#connPromise;
  }

  async #openConnection() {
    const path = PathUtils.join(PathUtils.profileDir, DB_FILE_NAME);
    const conn = await lazy.Sqlite.openConnection({ path });
    lazy.AsyncShutdown.profileBeforeChange.addBlocker(
      "ZenHistoryTreeStore: closing database",
      async () => {
        this.#closed = true;
        await this.#queue.catch(() => {});
        await conn.close();
      }
    );
    await conn.execute("PRAGMA journal_mode = WAL");
    const version = await conn.getSchemaVersion();
    if (version < SCHEMA_VERSION) {
      await conn.executeTransaction(async () => {
        for (const statement of SCHEMA) {
          await conn.execute(statement);
        }
        await conn.setSchemaVersion(SCHEMA_VERSION);
      });
    }
    return conn;
  }

  /**
   * Runs `fn(conn)` after every write queued before it.
   *
   * @param {Function} fn - Receives the open connection.
   * @returns {Promise<any>} What `fn` returns.
   */
  #enqueue(fn) {
    const run = this.#queue.then(async () => fn(await this.#getConnection()));
    // Keep the queue alive after a failed write.
    this.#queue = run.catch(e => console.error("ZenHistoryTree:", e));
    return run;
  }

  #getSessionId() {
    if (!this.#sessionIdPromise) {
      this.#sessionIdPromise = this.#getConnection().then(async conn => {
        await conn.execute("INSERT INTO sessions (started) VALUES (:started)", {
          started: Date.now(),
        });
        const rows = await conn.execute("SELECT last_insert_rowid() AS id");
        return rows[0].getResultByName("id");
      });
      this.#sessionIdPromise.catch(() => {
        this.#sessionIdPromise = null;
      });
    }
    return this.#sessionIdPromise;
  }

  // --- writes ---------------------------------------------------------------

  /**
   * The root visit of a space in this browser session, if it has one yet.
   *
   * @param {string} spaceId - Zen space (workspace) uuid.
   * @returns {Promise<number>|null} The root node id.
   */
  getSessionRoot(spaceId) {
    return this.#roots.get(spaceId) ?? null;
  }

  /**
   * Records one page visit as a node.
   *
   * @param {object} visit
   * @param {string} visit.spaceId - Space the tab lives in.
   * @param {number} visit.tabId - Per-session tab number.
   * @param {string} visit.url - Exact URL of the page.
   * @param {string} [visit.title] - Title, if known already.
   * @param {Promise<number>|number|null} visit.parent - The node this visit
   *   came from. Null makes this the space's root for the session.
   * @param {string} visit.edgeType - One of EDGE_TYPES.
   * @param {number} [visit.time] - Milliseconds since the epoch.
   * @returns {Promise<number>} The new node's id.
   */
  recordVisit({ spaceId, tabId, url, title = null, parent, edgeType, time }) {
    time ??= Date.now();
    if (edgeType === EDGE_TYPES.LINK) {
      edgeType = this.#takeRecentTransition(url, time) ?? edgeType;
    }
    const isRoot = parent === null || parent === undefined;
    if (isRoot) {
      edgeType = EDGE_TYPES.ROOT;
    }
    const promise = this.#enqueue(async conn => {
      const sessionId = await this.#getSessionId();
      const parentId = isRoot ? null : await parent;
      await conn.executeCached(
        `INSERT INTO nodes
           (session_id, space_id, tab_id, url, host, title, time, parent_id, edge_type)
         VALUES
           (:sessionId, :spaceId, :tabId, :url, :host, :title, :time, :parentId, :edgeType)`,
        {
          sessionId,
          spaceId,
          tabId,
          url,
          host: hostOf(url),
          title,
          time,
          parentId,
          edgeType,
        }
      );
      const rows = await conn.executeCached("SELECT last_insert_rowid() AS id");
      const id = rows[0].getResultByName("id");
      if (parentId !== null) {
        await this.#insertEdge(conn, {
          sessionId,
          spaceId,
          fromId: parentId,
          toId: id,
          type: edgeType,
          time,
        });
      }
      return id;
    });
    if (isRoot && !this.#roots.has(spaceId)) {
      this.#roots.set(spaceId, promise);
      promise.catch(() => this.#roots.delete(spaceId));
    }
    return promise;
  }

  /**
   * Records an edge between two visits that already exist (a tab switch).
   *
   * @param {object} edge
   * @param {string} edge.spaceId - Space of the tab switched to.
   * @param {Promise<number>|number} edge.from - Node switched away from.
   * @param {Promise<number>|number} edge.to - Node switched to.
   * @param {string} edge.type - One of SWITCH_EDGE_TYPES.
   * @param {number} [edge.time] - Milliseconds since the epoch.
   * @returns {Promise<void>}
   */
  recordEdge({ spaceId, from, to, type, time }) {
    time ??= Date.now();
    return this.#enqueue(async conn => {
      const sessionId = await this.#getSessionId();
      const fromId = await from;
      const toId = await to;
      if (fromId === null || toId === null || fromId === toId) {
        return;
      }
      await this.#insertEdge(conn, {
        sessionId,
        spaceId,
        fromId,
        toId,
        type,
        time,
      });
    });
  }

  async #insertEdge(conn, { sessionId, spaceId, fromId, toId, type, time }) {
    await conn.executeCached(
      `INSERT INTO edges (session_id, space_id, from_node, to_node, type, time)
       VALUES (:sessionId, :spaceId, :fromId, :toId, :type, :time)`,
      { sessionId, spaceId, fromId, toId, type, time }
    );
  }

  // --- Places --------------------------------------------------------------

  #takeRecentTransition(url, time) {
    const recent = this.#recentTransitions.get(url);
    if (!recent) {
      return null;
    }
    this.#recentTransitions.delete(url);
    return Math.abs(time - recent.time) <= TRANSITION_MATCH_WINDOW_MS
      ? recent.type
      : null;
  }

  #edgeTypeForTransition(transition) {
    const { TRANSITIONS } = lazy.PlacesUtils.history;
    switch (transition) {
      case TRANSITIONS.TYPED:
        return EDGE_TYPES.TYPED;
      case TRANSITIONS.BOOKMARK:
        return EDGE_TYPES.BOOKMARK;
      default:
        return null;
    }
  }

  #onPlacesEvents(events) {
    for (const event of events) {
      switch (event.type) {
        case "page-visited": {
          const type = this.#edgeTypeForTransition(event.transitionType);
          if (type) {
            this.#applyTransition(event.url, type, event.visitTime);
          }
          break;
        }
        case "page-title-changed":
          this.#updateTitle(event.url, event.title);
          break;
        case "page-removed":
          if (event.isRemovedFromStore) {
            this.removeUrl(event.url).catch(console.error);
          }
          break;
        case "history-cleared":
          this.clearAll().catch(console.error);
          break;
      }
    }
  }

  /**
   * Places told us how a visit was made. Upgrade the matching "link" visit
   * we recorded, or remember it in case our own visit hasn't arrived yet.
   *
   * @param {string} url The visited URL.
   * @param {string} type The edge type the transition maps to.
   * @param {number} time The visit time in milliseconds.
   */
  #applyTransition(url, type, time) {
    this.#recentTransitions.set(url, { type, time });
    // Don't let this grow if we never see the matching visit.
    if (this.#recentTransitions.size > 50) {
      const oldest = this.#recentTransitions.keys().next().value;
      this.#recentTransitions.delete(oldest);
    }
    if (!this.#connPromise) {
      return;
    }
    this.#enqueue(async conn => {
      const rows = await conn.executeCached(
        `SELECT id FROM nodes
         WHERE url = :url AND edge_type = :link AND time >= :since
         ORDER BY time DESC LIMIT 1`,
        {
          url,
          link: EDGE_TYPES.LINK,
          since: time - TRANSITION_MATCH_WINDOW_MS,
        }
      );
      if (!rows.length) {
        return;
      }
      this.#recentTransitions.delete(url);
      const id = rows[0].getResultByName("id");
      await conn.executeCached(
        "UPDATE nodes SET edge_type = :type WHERE id = :id",
        { type, id }
      );
      await conn.executeCached(
        "UPDATE edges SET type = :type WHERE to_node = :id AND type = :link",
        { type, id, link: EDGE_TYPES.LINK }
      );
    });
  }

  #updateTitle(url, title) {
    if (!this.#connPromise || !title) {
      return;
    }
    this.#enqueue(conn =>
      conn.executeCached(
        `UPDATE nodes SET title = :title
         WHERE url = :url AND (title IS NULL OR time >= :since)`,
        { url, title, since: Date.now() - 24 * 60 * 60 * 1000 }
      )
    );
  }

  // --- reads ----------------------------------------------------------------

  /**
   * Loads the nodes and edges of one space between two times.
   *
   * @param {object} options
   * @param {string} options.spaceId - Space uuid.
   * @param {number} [options.since] - Earliest time, ms since epoch.
   * @param {number} [options.until] - Latest time, ms since epoch.
   * @param {number} [options.limit] - Most nodes to return (newest kept).
   * @returns {Promise<{nodes: object[], edges: object[], sessions: object[], truncated: boolean}>}
   */
  async query({ spaceId, since = 0, until = Date.now(), limit = 5000 }) {
    await this.#queue;
    const conn = await this.#getConnection();
    const params = { spaceId, since, until };
    const nodeRows = await conn.execute(
      `SELECT id, session_id, tab_id, url, host, title, time, parent_id, edge_type
       FROM nodes
       WHERE space_id = :spaceId AND time BETWEEN :since AND :until
       ORDER BY time DESC LIMIT :limit`,
      { ...params, limit: limit + 1 }
    );
    const truncated = nodeRows.length > limit;
    const nodes = nodeRows
      .slice(0, limit)
      .reverse()
      .map(row => ({
        id: row.getResultByName("id"),
        sessionId: row.getResultByName("session_id"),
        tabId: row.getResultByName("tab_id"),
        url: row.getResultByName("url"),
        host: row.getResultByName("host"),
        title: row.getResultByName("title"),
        time: row.getResultByName("time"),
        parentId: row.getResultByName("parent_id"),
        edgeType: row.getResultByName("edge_type"),
      }));
    const since2 = nodes.length ? nodes[0].time : since;
    const edgeRows = await conn.execute(
      `SELECT id, session_id, from_node, to_node, type, time
       FROM edges
       WHERE space_id = :spaceId AND time BETWEEN :since AND :until`,
      { spaceId, since: since2, until }
    );
    const edges = edgeRows.map(row => ({
      id: row.getResultByName("id"),
      sessionId: row.getResultByName("session_id"),
      from: row.getResultByName("from_node"),
      to: row.getResultByName("to_node"),
      type: row.getResultByName("type"),
      time: row.getResultByName("time"),
    }));
    const sessionRows = await conn.execute(
      `SELECT id, started FROM sessions WHERE id IN
         (SELECT DISTINCT session_id FROM nodes
          WHERE space_id = :spaceId AND time BETWEEN :since AND :until)`,
      params
    );
    const sessions = sessionRows.map(row => ({
      id: row.getResultByName("id"),
      started: row.getResultByName("started"),
    }));
    return { nodes, edges, sessions, truncated };
  }

  /**
   * Spaces that have recorded history, with their visit counts.
   *
   * @returns {Promise<{spaceId: string, visits: number, lastVisit: number}[]>}
   */
  async listSpaces() {
    await this.#queue;
    const conn = await this.#getConnection();
    const rows = await conn.execute(
      `SELECT space_id, COUNT(*) AS visits, MAX(time) AS last_visit
       FROM nodes GROUP BY space_id ORDER BY last_visit DESC`
    );
    return rows.map(row => ({
      spaceId: row.getResultByName("space_id"),
      visits: row.getResultByName("visits"),
      lastVisit: row.getResultByName("last_visit"),
    }));
  }

  // --- deletion -------------------------------------------------------------

  removeUrl(url) {
    return this.#enqueue(conn =>
      conn.executeTransaction(async () => {
        const ids = `SELECT id FROM nodes WHERE url = :url`;
        // Keep the tree connected: children of a removed visit move up.
        await conn.execute(
          `UPDATE nodes SET parent_id =
             (SELECT p.parent_id FROM nodes p WHERE p.id = nodes.parent_id)
           WHERE parent_id IN (${ids})`,
          { url }
        );
        await conn.execute(
          `DELETE FROM edges WHERE from_node IN (${ids}) OR to_node IN (${ids})`,
          { url }
        );
        await conn.execute(`DELETE FROM nodes WHERE url = :url`, { url });
      })
    );
  }

  /**
   * Deletes everything older than `before`.
   *
   * @param {number} before - Milliseconds since the epoch.
   */
  prune(before) {
    return this.#enqueue(conn =>
      conn.executeTransaction(async () => {
        await conn.execute(`DELETE FROM edges WHERE time < :before`, {
          before,
        });
        await conn.execute(`DELETE FROM nodes WHERE time < :before`, {
          before,
        });
        await conn.execute(
          `UPDATE nodes SET parent_id = NULL
           WHERE parent_id IS NOT NULL
             AND parent_id NOT IN (SELECT id FROM nodes)`
        );
        await conn.execute(
          `DELETE FROM sessions WHERE id NOT IN
             (SELECT DISTINCT session_id FROM nodes)
           AND started < :before`,
          { before }
        );
      })
    );
  }

  clearAll() {
    this.#roots.clear();
    this.#recentTransitions.clear();
    return this.#enqueue(conn =>
      conn.executeTransaction(async () => {
        await conn.execute("DELETE FROM edges");
        await conn.execute("DELETE FROM nodes");
      })
    );
  }
}

export const ZenHistoryTreeStore = new ZenHistoryTreeStoreImpl();
