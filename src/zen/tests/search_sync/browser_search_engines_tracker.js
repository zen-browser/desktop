/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

add_task(async function test_local_changes_are_tracked() {
  const syncEngine = await getSyncEngine();
  const tracker = syncEngine._tracker;
  tracker.start();

  const engine = await addUserEngine(
    "Tracked",
    "https://example.com/t?q={searchTerms}"
  );
  const guid = engine.getAttr("zenSyncGuid");
  ok(guid, "adding an engine assigns a GUID");
  await TestUtils.waitForCondition(
    async () => guid in (await tracker.getChangedIDs()),
    "the added engine should be tracked"
  );
  Assert.greater(tracker.score, 0, "tracking bumps the score");

  tracker.clearChangedIDs();
  ZenSearchEnginesSyncModel.markSynced(engine);
  engine.rename("Tracked Renamed");
  await TestUtils.waitForCondition(
    async () => guid in (await tracker.getChangedIDs()),
    "the rename should be tracked"
  );

  tracker.clearChangedIDs();
  await SearchService.removeEngine(engine, SearchService.CHANGE_REASON.UNKNOWN);
  await TestUtils.waitForCondition(
    async () => guid in (await tracker.getChangedIDs()),
    "the removal should be tracked"
  );

  await resetSyncState(syncEngine);
});

add_task(async function test_incoming_changes_do_not_echo() {
  const syncEngine = await getSyncEngine();
  const tracker = syncEngine._tracker;
  tracker.start();
  tracker.clearChangedIDs();

  await applyRecords(syncEngine, [
    engineRecord("echoguid0001", { name: "Echo" }),
  ]);
  await applyRecords(syncEngine, [
    engineRecord("echoguid0001", { name: "Echo Renamed" }),
  ]);

  Assert.deepEqual(
    Object.keys(await tracker.getChangedIDs()),
    [],
    "applied records are not tracked as local changes"
  );
  ok(
    !("echoguid0001" in (await syncEngine.getChangedIDs())),
    "and the hash scan agrees they are in sync"
  );

  await resetSyncState(syncEngine);
});

add_task(async function test_changes_while_not_tracking_are_detected() {
  const syncEngine = await getSyncEngine();
  await syncEngine._tracker.stop();

  const engine = await addUserEngine(
    "Offline",
    "https://example.com/off?q={searchTerms}"
  );
  const guid = ZenSearchEnginesSyncModel.ensureGuid(engine);
  ZenSearchEnginesSyncModel.markSynced(engine);
  ok(
    !(guid in (await syncEngine.getChangedIDs())),
    "a synced engine is not reported"
  );

  engine.changeUrl(
    SearchUtils.URL_TYPE.SEARCH,
    "https://example.com/off2?q={searchTerms}",
    null
  );
  ok(
    guid in (await syncEngine.getChangedIDs()),
    "an untracked change is found by the hash scan"
  );

  await resetSyncState(syncEngine);
});

add_task(async function test_removals_while_not_tracking_are_detected() {
  const syncEngine = await getSyncEngine();
  await syncEngine._tracker.stop();

  const kept = await addUserEngine(
    "Kept Offline",
    "https://example.com/k?q={searchTerms}"
  );
  const removed = await addUserEngine(
    "Removed Offline",
    "https://example.com/r?q={searchTerms}"
  );
  ZenSearchEnginesSyncModel.ensureGuid(kept);
  ZenSearchEnginesSyncModel.markSynced(kept);
  const removedGuid = ZenSearchEnginesSyncModel.ensureGuid(removed);
  ZenSearchEnginesSyncModel.markSynced(removed);
  await ZenSearchEnginesSyncModel.saveKnownGuids();

  await SearchService.removeEngine(
    removed,
    SearchService.CHANGE_REASON.UNKNOWN
  );
  ok(
    removedGuid in (await syncEngine.getChangedIDs()),
    "a known GUID missing locally is reported"
  );
  const record = await syncEngine._store.createRecord(
    removedGuid,
    "searchengines"
  );
  ok(record.deleted, "and uploaded as a tombstone");

  await resetSyncState(syncEngine);
});

add_task(async function test_reset_settings_do_not_delete_remotely() {
  const syncEngine = await getSyncEngine();
  await syncEngine._tracker.stop();
  Services.prefs.setStringPref(
    KNOWN_GUIDS_PREF,
    JSON.stringify(["lostguid0001", "lostguid0002"])
  );
  const changed = await syncEngine.getChangedIDs();
  ok(
    !("lostguid0001" in changed) && !("lostguid0002" in changed),
    "with no user engines left, nothing is deleted remotely"
  );
  await resetSyncState(syncEngine);
});
