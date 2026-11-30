/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Sync engine for user-defined ("[user]") search engines.
 *
 * Only engines added by the user (name, alias, search URL, suggestion URL,
 * POST data, charset) travel through Sync. App-provided, policy, add-on and
 * OpenSearch engines are never projected nor modified, and the default
 * engine and the engine order are left alone on purpose.
 *
 * Every synced engine gets a stable sync GUID stored as an engine attribute
 * (`zenSyncGuid`), since `engine.id` differs between profiles. A hash of the
 * last synced projection (`zenSyncHash`) lets us detect changes that happened
 * while the tracker was not running (e.g. edits to search.json made by an
 * external tool while the browser was closed).
 */

import {
  LegacyTracker,
  Store,
  SyncEngine,
} from "resource://services-sync/engines.sys.mjs";
import { CryptoWrapper } from "resource://services-sync/record.sys.mjs";
import { Utils } from "resource://services-sync/util.sys.mjs";
import { SCORE_INCREMENT_XLARGE } from "resource://services-sync/constants.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
  SearchUtils: "moz-src:///toolkit/components/search/SearchUtils.sys.mjs",
});

const USER_LOAD_PATH = "[user]";
const GUID_ATTR = "zenSyncGuid";
const HASH_ATTR = "zenSyncHash";
// GUIDs that existed locally at the end of the last successful sync, used to
// emit tombstones for engines removed while the tracker was not running.
const KNOWN_GUIDS_PREF = "zen.searchengines-sync.known-guids";
const SEARCH_ENGINES_TTL = 3 * 365 * 24 * 60 * 60; // Three years, like forms.

export class ZenSearchEngineRecord extends CryptoWrapper {
  _logName = "Sync.Record.ZenSearchEngine";
}

ZenSearchEngineRecord.prototype.type = "searchengines";
ZenSearchEngineRecord.prototype.ttl = SEARCH_ENGINES_TTL;

/**
 * Helpers around the SearchService. Everything here only ever touches
 * engines whose load path is "[user]".
 */
export const ZenSearchEnginesSyncModel = {
  isUserEngine(engine) {
    return !!engine && engine.loadPath == USER_LOAD_PATH;
  },

  async userEngines() {
    await lazy.SearchService.init();
    const engines = await lazy.SearchService.getEngines();
    return engines.filter(engine => this.isUserEngine(engine));
  },

  async engineByGuid(guid) {
    for (const engine of await this.userEngines()) {
      if (engine.getAttr(GUID_ATTR) == guid) {
        return engine;
      }
    }
    return null;
  },

  /**
   * Returns the sync GUID of an engine, creating (and persisting) one when
   * missing. Setting an attribute with notification makes the search
   * settings save themselves.
   *
   * @param {SearchEngine} engine
   * @returns {string}
   */
  ensureGuid(engine) {
    let guid = engine.getAttr(GUID_ATTR);
    if (!guid) {
      guid = Utils.makeGUID();
      engine.setAttr(GUID_ATTR, guid, true);
    }
    return guid;
  },

  /**
   * Serializes query parameters the same way `UserSearchEngine.changeUrl`
   * parses them back (URLSearchParams), keeping {searchTerms} readable.
   *
   * @param {{name: string, value: string}[]} params
   * @returns {string}
   */
  _serializeParams(params) {
    const search = new URLSearchParams();
    for (const param of params) {
      search.append(param.name, param.value);
    }
    return search.toString().replaceAll("%7BsearchTerms%7D", "{searchTerms}");
  },

  /**
   * The synced projection of an engine: the record cleartext minus the id.
   *
   * @param {SearchEngine} engine
   * @returns {object}
   */
  project(engine) {
    const { URL_TYPE } = lazy.SearchUtils;
    const searchUrl = engine.getURLOfType(URL_TYPE.SEARCH);
    const suggestUrl = engine.getURLOfType(URL_TYPE.SUGGEST_JSON);

    let url = searchUrl.template;
    let postData = null;
    const params = this._serializeParams(searchUrl.params);
    if (searchUrl.method == "POST") {
      postData = params;
    } else if (params) {
      // GET parameters are folded into the template so the record has a
      // single, self-contained URL.
      url += (url.includes("?") ? "&" : "?") + params;
    }

    return {
      name: engine.name,
      alias: engine.alias || "",
      url,
      method: searchUrl.method,
      postData,
      suggestUrl: suggestUrl?.template ?? null,
      charset: engine.queryCharset,
    };
  },

  hash(projection) {
    // FNV-1a over the canonical JSON; only used for change detection.
    const json = JSON.stringify(projection);
    let h = 0x811c9dc5;
    for (let i = 0; i < json.length; i++) {
      h ^= json.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  },

  markSynced(engine) {
    engine.setAttr(HASH_ATTR, this.hash(this.project(engine)), true);
  },

  hasUnsyncedChanges(engine) {
    return engine.getAttr(HASH_ATTR) != this.hash(this.project(engine));
  },

  knownGuids() {
    try {
      const list = JSON.parse(
        Services.prefs.getStringPref(KNOWN_GUIDS_PREF, "[]")
      );
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  },

  async saveKnownGuids() {
    const guids = [];
    for (const engine of await this.userEngines()) {
      const guid = engine.getAttr(GUID_ATTR);
      if (guid) {
        guids.push(guid);
      }
    }
    Services.prefs.setStringPref(KNOWN_GUIDS_PREF, JSON.stringify(guids));
  },

  /**
   * Returns a name that no other engine uses, appending " (2)", " (3)"...
   *
   * @param {string} name
   * @param {?SearchEngine} except
   *   The engine being renamed, whose current name counts as free.
   * @returns {string}
   */
  uniqueName(name, except = null) {
    const isFree = candidate => {
      const owner = lazy.SearchService.getEngineByName(candidate);
      return !owner || owner == except;
    };
    if (isFree(name)) {
      return name;
    }
    for (let i = 2; ; i++) {
      const candidate = `${name} (${i})`;
      if (isFree(candidate)) {
        return candidate;
      }
    }
  },

  /**
   * Returns the alias if no other engine uses it, otherwise an empty string.
   *
   * @param {string} alias
   * @param {?SearchEngine} except
   *   The engine receiving the alias.
   * @returns {Promise<string>}
   */
  async availableAlias(alias, except = null) {
    if (!alias) {
      return "";
    }
    const owner = await lazy.SearchService.getEngineByAlias(alias);
    return !owner || owner == except ? alias : "";
  },
};

/**
 * Store for the SearchEngines engine. Incoming records are applied through
 * the public SearchService / UserSearchEngine APIs only.
 */
class ZenSearchEnginesSyncStore extends Store {
  get _model() {
    return ZenSearchEnginesSyncModel;
  }

  async getAllIDs() {
    const ids = {};
    for (const engine of await this._model.userEngines()) {
      ids[this._model.ensureGuid(engine)] = true;
    }
    return ids;
  }

  async itemExists(id) {
    return !!(await this._model.engineByGuid(id));
  }

  async changeItemID(oldID, newID) {
    const engine = await this._model.engineByGuid(oldID);
    if (engine) {
      engine.setAttr(GUID_ATTR, newID, true);
    }
  }

  async createRecord(id, collection) {
    const record = new ZenSearchEngineRecord(collection, id);
    const engine = await this._model.engineByGuid(id);
    if (!engine) {
      record.deleted = true;
      return record;
    }
    record.cleartext = { id, ...this._model.project(engine) };
    return record;
  }

  async applyIncomingBatch(records, countTelemetry) {
    // Changes made while applying must not be tracked as local changes,
    // otherwise every incoming record would bounce back to the server.
    this.engine._tracker.ignoreAll = true;
    try {
      return await super.applyIncomingBatch(records, countTelemetry);
    } finally {
      this.engine._tracker.ignoreAll = false;
    }
  }

  async create(record) {
    const data = record.cleartext;
    const { URL_TYPE } = lazy.SearchUtils;
    const name = this._model.uniqueName(data.name);
    if (name != data.name) {
      this._log.info(
        `Name "${data.name}" is taken by another engine, using "${name}"`
      );
    }

    const engine = await lazy.SearchService.addUserEngine({
      name,
      url: data.url,
      method: "GET",
      charset: data.charset || undefined,
      suggestUrl: data.suggestUrl || undefined,
    });
    if (data.method == "POST") {
      engine.changeUrl(URL_TYPE.SEARCH, data.url, data.postData || "");
    }
    engine.alias = await this._applicableAlias(data.alias, engine);
    engine.setAttr(GUID_ATTR, record.id, true);
    this._model.markSynced(engine);
  }

  async update(record) {
    const data = record.cleartext;
    const { URL_TYPE } = lazy.SearchUtils;
    const engine = await this._model.engineByGuid(record.id);
    if (!engine) {
      await this.create(record);
      return;
    }
    const current = this._model.project(engine);

    if (current.name != data.name) {
      const name = this._model.uniqueName(data.name, engine);
      if (name != current.name) {
        engine.rename(name);
      }
    }
    if (
      current.url != data.url ||
      current.method != data.method ||
      current.postData != data.postData
    ) {
      engine.changeUrl(
        URL_TYPE.SEARCH,
        data.url,
        data.method == "POST" ? data.postData || "" : null
      );
    }
    if (current.suggestUrl != data.suggestUrl) {
      engine.changeUrl(URL_TYPE.SUGGEST_JSON, data.suggestUrl || null, null);
    }
    if (current.alias != (data.alias || "")) {
      engine.alias = await this._applicableAlias(data.alias, engine);
    }
    if (current.charset != data.charset) {
      // UserSearchEngine has no public API to change the charset after
      // creation; keep the local one.
      this._log.debug(`Ignoring charset change for ${record.id}`);
    }
    this._model.markSynced(engine);
  }

  async remove(record) {
    const engine = await this._model.engineByGuid(record.id);
    if (!this._model.isUserEngine(engine)) {
      return;
    }
    await lazy.SearchService.removeEngine(
      engine,
      lazy.SearchService.CHANGE_REASON.UNKNOWN
    );
  }

  async _applicableAlias(alias, engine) {
    const applicable = await this._model.availableAlias(alias, engine);
    if (alias && !applicable) {
      this._log.info(`Alias "${alias}" is used by another engine, skipping`);
    }
    return applicable;
  }

  async wipe() {
    // Never delete the user's search engines on an engine wipe.
  }
}

/**
 * Tracks additions, changes and removals of user engines while the browser
 * runs. Changes made while it was not running are found by the engine's
 * hash scan (see ZenSearchEnginesSyncEngine.getChangedIDs).
 */
class ZenSearchEnginesSyncTracker extends LegacyTracker {
  // Observed synchronously (not through asyncObserver) so that ignoreAll is
  // checked while the change that caused the notification is being made.
  onStart() {
    Services.obs.addObserver(this, lazy.SearchUtils.TOPIC_ENGINE_MODIFIED);
  }

  onStop() {
    Services.obs.removeObserver(this, lazy.SearchUtils.TOPIC_ENGINE_MODIFIED);
  }

  observe(subject, topic, data) {
    if (this.ignoreAll || topic != lazy.SearchUtils.TOPIC_ENGINE_MODIFIED) {
      return;
    }
    const { MODIFIED_TYPE } = lazy.SearchUtils;
    if (
      data != MODIFIED_TYPE.ADDED &&
      data != MODIFIED_TYPE.CHANGED &&
      data != MODIFIED_TYPE.REMOVED
    ) {
      return;
    }
    const engine = subject?.wrappedJSObject ?? subject;
    if (!ZenSearchEnginesSyncModel.isUserEngine(engine)) {
      return;
    }
    // An engine removed before it was ever synced has nothing to delete.
    if (data == MODIFIED_TYPE.REMOVED && !engine.getAttr(GUID_ATTR)) {
      return;
    }
    // Attribute-only changes made by this engine (GUID, hash) don't alter
    // the projection, so they are filtered out here.
    if (
      data == MODIFIED_TYPE.CHANGED &&
      engine.getAttr(GUID_ATTR) &&
      !ZenSearchEnginesSyncModel.hasUnsyncedChanges(engine)
    ) {
      return;
    }
    const guid = ZenSearchEnginesSyncModel.ensureGuid(engine);
    this.addChangedID(guid).then(
      added => {
        if (added) {
          this.score += SCORE_INCREMENT_XLARGE;
        }
      },
      e => this._log.error("Failed to track search engine change", e)
    );
  }
}

export class ZenSearchEnginesSyncEngine extends SyncEngine {
  constructor(service) {
    super("SearchEngines", service);
  }

  get _storeObj() {
    return ZenSearchEnginesSyncStore;
  }

  get _trackerObj() {
    return ZenSearchEnginesSyncTracker;
  }

  get _recordObj() {
    return ZenSearchEngineRecord;
  }

  get version() {
    return 1;
  }

  get syncPriority() {
    return 9;
  }

  get allowSkippedRecord() {
    return true;
  }

  /**
   * Tracker changes, plus changes made while the tracker wasn't running:
   * engines without a GUID or whose projection differs from the last synced
   * hash, and known GUIDs that no longer exist locally (offline removals).
   */
  async getChangedIDs() {
    const model = ZenSearchEnginesSyncModel;
    // Copy: the tracker returns its persisted storage object itself.
    const changed = { ...(await super.getChangedIDs()) };
    const now = Date.now() / 1000;
    const local = new Set();

    for (const engine of await model.userEngines()) {
      const hadGuid = !!engine.getAttr(GUID_ATTR);
      const guid = model.ensureGuid(engine);
      local.add(guid);
      if (
        (!hadGuid || model.hasUnsyncedChanges(engine)) &&
        !(guid in changed)
      ) {
        changed[guid] = now;
      }
    }

    // If there are no user engines at all, the search settings may have
    // been reset (e.g. a corrupt search.json). Don't turn that into remote
    // deletions on every device.
    if (local.size) {
      for (const guid of model.knownGuids()) {
        if (!local.has(guid) && !(guid in changed)) {
          changed[guid] = now;
        }
      }
    }
    return changed;
  }

  async _findDupe(item) {
    // The first sync between two devices that already share a list must not
    // duplicate engines: a local user engine with the same name is the same
    // engine.
    if (item.deleted || !item.cleartext?.name) {
      return null;
    }
    await lazy.SearchService.init();
    const engine = lazy.SearchService.getEngineByName(item.cleartext.name);
    if (!ZenSearchEnginesSyncModel.isUserEngine(engine)) {
      return null;
    }
    return ZenSearchEnginesSyncModel.ensureGuid(engine);
  }

  async _onRecordsWritten(succeeded) {
    this._tracker.ignoreAll = true;
    try {
      for (const id of succeeded) {
        const engine = await ZenSearchEnginesSyncModel.engineByGuid(id);
        if (engine) {
          ZenSearchEnginesSyncModel.markSynced(engine);
        }
      }
    } finally {
      this._tracker.ignoreAll = false;
    }
  }

  async _syncFinish() {
    await super._syncFinish();
    await ZenSearchEnginesSyncModel.saveKnownGuids();
  }
}
