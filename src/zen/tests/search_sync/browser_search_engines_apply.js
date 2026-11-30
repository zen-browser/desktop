/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

add_task(async function test_create_update_remove() {
  const syncEngine = await getSyncEngine();
  const guid = "createguid01";

  let failed = await applyRecords(syncEngine, [
    engineRecord(guid, { name: "Created", alias: "@created" }),
  ]);
  Assert.deepEqual(failed, [], "the create should apply");
  let engine = await ZenSearchEnginesSyncModel.engineByGuid(guid);
  ok(engine, "the engine should exist");
  Assert.equal(engine.name, "Created");
  Assert.equal(engine.alias, "@created");

  failed = await applyRecords(syncEngine, [
    engineRecord(guid, {
      name: "Renamed",
      alias: "@renamed",
      url: "https://example.org/find?term={searchTerms}",
      suggestUrl: "https://example.org/suggest?q={searchTerms}",
    }),
  ]);
  Assert.deepEqual(failed, [], "the update should apply");
  engine = await ZenSearchEnginesSyncModel.engineByGuid(guid);
  Assert.equal(engine.name, "Renamed");
  Assert.equal(engine.alias, "@renamed");
  Assert.equal(
    engine.getSubmission("zen").uri.spec,
    "https://example.org/find?term=zen"
  );
  ok(
    engine.supportsResponseType(SearchUtils.URL_TYPE.SUGGEST_JSON),
    "the suggestion URL should be set"
  );

  failed = await applyRecords(syncEngine, [tombstoneRecord(guid)]);
  Assert.deepEqual(failed, [], "the removal should apply");
  ok(
    !(await ZenSearchEnginesSyncModel.engineByGuid(guid)),
    "the engine should be gone"
  );

  await resetSyncState(syncEngine);
});

add_task(async function test_apply_is_idempotent() {
  const syncEngine = await getSyncEngine();
  const records = [
    engineRecord("idemguid0001", { name: "Idem A" }),
    engineRecord("idemguid0002", { name: "Idem B" }),
  ];
  await applyRecords(syncEngine, records);
  await applyRecords(syncEngine, records);
  Assert.deepEqual(
    await userEngineNames(),
    ["Idem A", "Idem B"],
    "applying the same batch twice must not duplicate engines"
  );
  await resetSyncState(syncEngine);
});

add_task(async function test_first_sync_dedupes_by_name() {
  const syncEngine = await getSyncEngine();
  const local = await addUserEngine(
    "Shared",
    "https://example.com/shared?q={searchTerms}"
  );
  const localGuid = ZenSearchEnginesSyncModel.ensureGuid(local);

  const incoming = engineRecord("remoteguid01", {
    name: "Shared",
    url: "https://example.com/shared?q={searchTerms}",
  });
  Assert.equal(
    await syncEngine._findDupe(incoming),
    localGuid,
    "a local user engine with the same name is a duplicate"
  );

  await syncEngine._store.changeItemID(localGuid, incoming.id);
  await applyRecords(syncEngine, [incoming]);
  Assert.deepEqual(await userEngineNames(), ["Shared"], "no duplicate engine");
  Assert.equal(local.getAttr("zenSyncGuid"), "remoteguid01");

  await resetSyncState(syncEngine);
});

add_task(async function test_name_conflict_with_app_engine() {
  const syncEngine = await getSyncEngine();
  const appEngine = await firstNonUserEngine();
  Assert.equal(
    await syncEngine._findDupe(engineRecord("x", { name: appEngine.name })),
    null,
    "app-provided engines are never duplicates"
  );

  await applyRecords(syncEngine, [
    engineRecord("conflictguid", { name: appEngine.name }),
  ]);
  const engine = await ZenSearchEnginesSyncModel.engineByGuid("conflictguid");
  Assert.equal(engine.name, `${appEngine.name} (2)`);
  ok(
    !ZenSearchEnginesSyncModel.isUserEngine(
      SearchService.getEngineByName(appEngine.name)
    ),
    "the app-provided engine keeps its name"
  );

  await resetSyncState(syncEngine);
});

add_task(async function test_alias_conflict_is_skipped() {
  const syncEngine = await getSyncEngine();
  await addUserEngine(
    "Alias Owner",
    "https://example.com/owner?q={searchTerms}",
    "@taken"
  );
  await applyRecords(syncEngine, [
    engineRecord("aliasguid001", { name: "Alias Taker", alias: "@taken" }),
  ]);
  const engine = await ZenSearchEnginesSyncModel.engineByGuid("aliasguid001");
  ok(engine, "the engine is still created");
  Assert.equal(engine.alias, "", "without the conflicting alias");

  await resetSyncState(syncEngine);
});

add_task(async function test_tombstone_never_removes_app_engines() {
  const syncEngine = await getSyncEngine();
  const appEngine = await firstNonUserEngine();
  appEngine.setAttr("zenSyncGuid", "appengineguid", false);
  try {
    await applyRecords(syncEngine, [tombstoneRecord("appengineguid")]);
    ok(
      SearchService.getEngineByName(appEngine.name),
      "the app-provided engine is not removed"
    );
  } finally {
    appEngine.clearAttr("zenSyncGuid");
  }
});

add_task(async function test_wipe_keeps_engines() {
  const syncEngine = await getSyncEngine();
  await addUserEngine("Kept", "https://example.com/kept?q={searchTerms}");
  await syncEngine._store.wipe();
  Assert.deepEqual(await userEngineNames(), ["Kept"]);
  await resetSyncState(syncEngine);
});
