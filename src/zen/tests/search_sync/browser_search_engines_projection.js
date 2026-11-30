/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

add_task(async function test_only_user_engines_are_projected() {
  const syncEngine = await getSyncEngine();
  const engine = await addUserEngine(
    "Projected",
    "https://example.com/p?q={searchTerms}",
    "@proj"
  );

  const ids = await syncEngine._store.getAllIDs();
  const guid = engine.getAttr("zenSyncGuid");
  ok(guid, "the user engine should get a sync GUID");
  Assert.deepEqual(Object.keys(ids), [guid], "only user engines are listed");

  const nonUser = await firstNonUserEngine();
  ok(nonUser, "there should be at least one app-provided engine");
  ok(!nonUser.getAttr("zenSyncGuid"), "app-provided engines get no GUID");

  const record = await syncEngine._store.createRecord(guid, "searchengines");
  Assert.deepEqual(record.cleartext, {
    id: guid,
    name: "Projected",
    alias: "@proj",
    url: "https://example.com/p?q={searchTerms}",
    method: "GET",
    postData: null,
    suggestUrl: null,
    charset: "UTF-8",
  });

  Assert.equal(
    engine.toJSON()._metaData.zenSyncGuid,
    guid,
    "the GUID is part of the persisted search settings"
  );

  await resetSyncState(syncEngine);
});

add_task(async function test_missing_guid_is_a_tombstone() {
  const syncEngine = await getSyncEngine();
  const record = await syncEngine._store.createRecord(
    "missingguid1",
    "searchengines"
  );
  ok(record.deleted, "an unknown GUID projects to a tombstone");
});

add_task(async function test_post_engine_projection() {
  const syncEngine = await getSyncEngine();
  const engine = await addUserEngine("Post", "https://example.com/post");
  engine.changeUrl(
    SearchUtils.URL_TYPE.SEARCH,
    "https://example.com/post",
    "q={searchTerms}&src=zen"
  );
  const guid = ZenSearchEnginesSyncModel.ensureGuid(engine);
  const record = await syncEngine._store.createRecord(guid, "searchengines");
  Assert.equal(record.cleartext.method, "POST");
  Assert.equal(record.cleartext.url, "https://example.com/post");
  Assert.equal(record.cleartext.postData, "q={searchTerms}&src=zen");

  await resetSyncState(syncEngine);
});
