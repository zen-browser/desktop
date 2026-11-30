/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

const { ZenSearchEngineRecord, ZenSearchEnginesSyncModel } =
  ChromeUtils.importESModule(
    "resource:///modules/zen/ZenSearchEnginesSync.sys.mjs"
  );
const { Service } = ChromeUtils.importESModule(
  "resource://services-sync/service.sys.mjs"
);
const { SearchService } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/search/SearchService.sys.mjs"
);
const { SearchUtils } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/search/SearchUtils.sys.mjs"
);

const KNOWN_GUIDS_PREF = "zen.searchengines-sync.known-guids";

async function getSyncEngine() {
  await Service.promiseInitialized;
  const engine = Service.engineManager.get("searchengines");
  ok(engine, "the searchengines sync engine should be registered");
  return engine;
}

function noopTelemetry() {
  return { addIncomingFailedReason() {} };
}

function engineRecord(id, data = {}) {
  const record = new ZenSearchEngineRecord("searchengines", id);
  record.cleartext = {
    id,
    name: "Synced Engine",
    alias: "",
    url: "https://example.com/search?q={searchTerms}",
    method: "GET",
    postData: null,
    suggestUrl: null,
    charset: "UTF-8",
    ...data,
  };
  return record;
}

function tombstoneRecord(id) {
  const record = new ZenSearchEngineRecord("searchengines", id);
  record.deleted = true;
  return record;
}

async function applyRecords(syncEngine, records) {
  return syncEngine._store.applyIncomingBatch(records, noopTelemetry());
}

async function addUserEngine(name, url, alias = "") {
  return SearchService.addUserEngine({ name, url, alias });
}

async function userEngineNames() {
  return (await ZenSearchEnginesSyncModel.userEngines())
    .map(engine => engine.name)
    .sort();
}

async function firstNonUserEngine() {
  const engines = await SearchService.getEngines();
  return engines.find(
    engine => !ZenSearchEnginesSyncModel.isUserEngine(engine)
  );
}

async function removeAllUserEngines() {
  for (const engine of await ZenSearchEnginesSyncModel.userEngines()) {
    await SearchService.removeEngine(
      engine,
      SearchService.CHANGE_REASON.UNKNOWN
    );
  }
}

async function resetSyncState(syncEngine) {
  await syncEngine._tracker.stop();
  syncEngine._tracker.clearChangedIDs();
  syncEngine._tracker.resetScore();
  await removeAllUserEngines();
  Services.prefs.clearUserPref(KNOWN_GUIDS_PREF);
}

add_setup(async function () {
  await SearchService.init();
  const syncEngine = await getSyncEngine();
  await resetSyncState(syncEngine);
  registerCleanupFunction(() => resetSyncState(syncEngine));
});
