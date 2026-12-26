/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { ContextualIdentityService } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs"
);
const { SyncEngine } = ChromeUtils.importESModule(
  "resource://services-sync/engines.sys.mjs"
);
const { Service } = ChromeUtils.importESModule(
  "resource://services-sync/service.sys.mjs"
);

const TRAITS = { icon: "tree", color: "green" };

function containerRecord(guid, name) {
  return {
    id: guid,
    deleted: false,
    cleartext: { kind: "container", data: { guid, name, ...TRAITS } },
  };
}

function createContainer(name) {
  return ContextualIdentityService.create(name, TRAITS.icon, TRAITS.color)
    .userContextId;
}

function idsNamed(name) {
  return ContextualIdentityService.getPublicIdentities()
    .filter(identity => identity.name === name)
    .map(identity => identity.userContextId);
}

function removeContainers(name) {
  for (const id of idsNamed(name)) {
    const guid = ZenSpacesSyncModel.guidForContextId(id);
    ContextualIdentityService.remove(id);
    ZenSpacesSyncModel.forgetContainerGuid(guid);
    ZenSpacesSyncModel.noteApplied(guid, null);
  }
}

add_task(async function test_UnsyncedContainerTakesIncomingGuid() {
  const name = "Never synced";
  const id = createContainer(name);
  try {
    await collectProjections();
    Assert.ok(
      ZenSpacesSyncModel.guidForContextId(id),
      "The container has a local guid before the first download"
    );

    const failed = await ZenSpacesSyncApplier.applyBatch([
      containerRecord("dup-first-sync", name),
    ]);

    Assert.deepEqual(failed, [], "The container record applies cleanly");
    Assert.deepEqual(idsNamed(name), [id], "No second container was created");
    Assert.equal(
      ZenSpacesSyncModel.guidForContextId(id),
      "dup-first-sync",
      "The local container took over the incoming guid"
    );
  } finally {
    removeContainers(name);
  }
});

add_task(async function test_SyncedContainerKeepsItsGuid() {
  const name = "Already synced";
  try {
    await ZenSpacesSyncApplier.applyBatch([containerRecord("dup-a", name)]);
    const [id] = idsNamed(name);

    await ZenSpacesSyncApplier.applyBatch([containerRecord("dup-b", name)]);

    Assert.equal(
      idsNamed(name).length,
      2,
      "A second container the user made on another device is kept"
    );
    Assert.equal(
      ZenSpacesSyncModel.guidForContextId(id),
      "dup-a",
      "The synced container keeps the guid other devices know it by"
    );
  } finally {
    removeContainers(name);
  }
});

add_task(async function test_IdenticalIncomingContainersStaySeparate() {
  const name = "Two of a kind";
  const id = createContainer(name);
  try {
    await ZenSpacesSyncApplier.applyBatch([
      containerRecord("dup-one", name),
      containerRecord("dup-two", name),
    ]);

    Assert.equal(
      ZenSpacesSyncModel.contextIdForGuid("dup-one"),
      id,
      "The first record matches the local container"
    );
    Assert.notEqual(
      ZenSpacesSyncModel.contextIdForGuid("dup-two"),
      id,
      "The second record does not steal it"
    );
    Assert.equal(idsNamed(name).length, 2, "Both containers exist");
  } finally {
    removeContainers(name);
  }
});

add_task(async function test_LostSnapshotFetchesEverythingAgain() {
  await Service.promiseInitialized;
  const engine = Service.engineManager.get("spaces");
  const originalLastSync = await engine.getLastSync();
  const originalStartup = SyncEngine.prototype._syncStartup;
  SyncEngine.prototype._syncStartup = async () => {};
  try {
    for (const [hasSnapshot, expected] of [
      [true, 1234],
      [false, 0],
    ]) {
      ZenSpacesSyncModel.hasUploadedSnapshot = () => hasSnapshot;
      await engine.setLastSync(1234);
      await engine._syncStartup();
      Assert.equal(
        await engine.getLastSync(),
        expected,
        `lastSync with${hasSnapshot ? "" : "out"} an uploaded snapshot`
      );
    }
  } finally {
    delete ZenSpacesSyncModel.hasUploadedSnapshot;
    SyncEngine.prototype._syncStartup = originalStartup;
    await engine.setLastSync(originalLastSync);
  }
});

add_task(async function test_ReplacedGuidIsNeverUploaded() {
  await Service.promiseInitialized;
  const engine = Service.engineManager.get("spaces");
  const name = "Replaced guid";
  const removedName = "Removed here";
  const originalProcess = SyncEngine.prototype._processIncoming;
  SyncEngine.prototype._processIncoming = async () => {
    await ZenSpacesSyncApplier.applyBatch([
      containerRecord("dup-incoming", name),
    ]);
  };
  try {
    await ZenSpacesSyncApplier.applyBatch([
      containerRecord("dup-removed", removedName),
    ]);
    ContextualIdentityService.remove(idsNamed(removedName)[0]);
    const id = createContainer(name);
    await collectProjections();
    const oldGuid = ZenSpacesSyncModel.guidForContextId(id);
    engine._modified.replace({ [oldGuid]: 1 });

    await engine._processIncoming();

    Assert.equal(
      ZenSpacesSyncModel.guidForContextId(id),
      "dup-incoming",
      "The container took over the incoming guid"
    );
    Assert.ok(
      !engine._modified.has(oldGuid),
      "The guid it had before is not uploaded as deleted"
    );
    Assert.ok(
      engine._modified.has("dup-removed"),
      "A container deleted here is still uploaded as deleted"
    );
  } finally {
    SyncEngine.prototype._processIncoming = originalProcess;
    engine._modified.clear();
    removeContainers(name);
    ZenSpacesSyncModel.forgetContainerGuid("dup-removed");
    ZenSpacesSyncModel.noteApplied("dup-removed", null);
  }
});
