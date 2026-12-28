/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { ZenSessionStore } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSessionManager.sys.mjs"
);

/**
 * Leaves a tab in the uploaded snapshot that the session does not have.
 */
async function applyAndClose(id) {
  const failed = await ZenSpacesSyncApplier.applyBatch([
    tabRecord(id, { pinned: true }),
  ]);
  Assert.deepEqual(failed, [], "the record applies cleanly");
  await collectProjections();
  BrowserTestUtils.removeTab(document.getElementById(id));
  Assert.ok(!(await collectProjections()).has(id), "the tab is gone");
}

const changedIds = () => Object.keys(ZenSpacesSyncModel.computeChangedIDs());

add_task(async function test_LocalDeletionIsUploaded() {
  await gZenWorkspaces.promiseInitialized;
  const id = "test-closed-tab";
  await applyAndClose(id);

  Assert.deepEqual(ZenSpacesSyncModel.lostIds(), [], "nothing was lost");
  Assert.ok(changedIds().includes(id), "a tab the user closed is uploaded");
  ZenSpacesSyncModel.markUploaded([id]);
});

add_task(async function test_LostIdIsDownloadedAgain() {
  const id = "test-lost-tab";
  const closedId = "test-closed-before-crash";
  await applyAndClose(closedId);
  const { syncStamp } = ZenSessionStore.getSidebarData();
  await applyAndClose(id);
  Assert.greater(
    ZenSessionStore.getSidebarData().syncStamp,
    syncStamp,
    "the session is saved with the stamp of the applied record"
  );

  // What a crash before that save leaves behind.
  ZenSessionStore.syncStamp = syncStamp;
  Assert.ok(!changedIds().includes(id), "a lost tab is not uploaded");
  Assert.deepEqual(ZenSpacesSyncModel.lostIds(), [id], "only it is lost");
  Assert.ok(changedIds().includes(closedId), "other changes are uploaded");

  // Another record moves the stamp on, and the session is saved again.
  await applyAndClose("test-other-tab");
  Assert.deepEqual(ZenSpacesSyncModel.lostIds(), [id], "it is still lost");
  Assert.ok(!changedIds().includes(id), "and still not uploaded");

  await ZenSpacesSyncApplier.applyBatch([tabRecord(id, { pinned: true })]);
  Assert.deepEqual(ZenSpacesSyncModel.lostIds(), [], "until it is applied");
  await ZenSpacesSyncApplier.applyBatch([tombstone(id)]);
});
