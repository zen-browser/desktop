/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function structureSpaceRecord(
  uuid,
  {
    name = "Pulled Space",
    icon = null,
    theme = null,
    containerGuid = null,
    children = [],
  } = {}
) {
  return {
    id: uuid,
    deleted: false,
    cleartext: {
      kind: "space",
      data: { uuid, name, icon, theme, containerGuid, children },
    },
  };
}

function structureFolderRecord(
  folderId,
  {
    name = "Pulled Folder",
    icon = null,
    workspaceUuid,
    parentFolderId = null,
    live = null,
    children = [],
  } = {}
) {
  return {
    id: folderId,
    deleted: false,
    cleartext: {
      kind: "folder",
      data: {
        folderId,
        name,
        icon,
        workspaceUuid: workspaceUuid ?? gZenWorkspaces.activeWorkspace,
        parentFolderId,
        live,
        children,
      },
    },
  };
}

async function removeTestSpace(uuid) {
  if (gZenWorkspaces.getWorkspaceFromId(uuid)) {
    await gZenWorkspaces.removeWorkspace(uuid);
  }
}

add_task(async function test_PullStructureCreatesTreeWithoutTabs() {
  await gZenWorkspaces.promiseInitialized;
  const spaceId = "test-pull-structure-space";
  const space2Id = "test-pull-structure-space-2";
  const outerId = "test-pull-structure-folder";
  const innerId = "test-pull-structure-subfolder";
  const tabId = "test-pull-structure-tab";
  const records = [
    structureSpaceRecord(spaceId, {
      name: "Pulled Space",
      children: [outerId, tabId],
    }),
    structureSpaceRecord(space2Id, { name: "Second Pulled Space" }),
    structureFolderRecord(outerId, {
      name: "Outer",
      workspaceUuid: spaceId,
      children: [innerId, tabId],
    }),
    structureFolderRecord(innerId, {
      name: "Inner",
      workspaceUuid: spaceId,
      parentFolderId: outerId,
      children: [tabId],
    }),
    tabRecord(tabId, {
      pinned: true,
      workspaceUuid: spaceId,
      folderId: outerId,
    }),
    tombstone("test-pull-structure-missing"),
  ];

  try {
    let preview = await ZenSpacesSyncApplier.previewStructure(records);
    Assert.equal(preview.newSpaces, 2, "Two spaces should be new");
    Assert.equal(preview.updatedSpaces, 0, "No spaces should be updated");
    Assert.equal(preview.newFolders, 2, "Two folders should be new");
    Assert.equal(preview.updatedFolders, 0, "No folders should be updated");
    Assert.deepEqual(preview.failed, [], "The preview should have no failures");

    let report = await ZenSpacesSyncApplier.applyStructure(records);
    Assert.deepEqual(report.failed, [], "The structure should apply cleanly");
    Assert.ok(
      gZenWorkspaces.getWorkspaceFromId(spaceId),
      "The first space should exist"
    );
    Assert.ok(
      gZenWorkspaces.getWorkspaceFromId(space2Id),
      "The second space should exist"
    );
    const outer = document.getElementById(outerId);
    const inner = document.getElementById(innerId);
    Assert.ok(outer?.isZenFolder, "The outer folder should materialize");
    Assert.ok(inner?.isZenFolder, "The nested folder should materialize");
    Assert.equal(
      inner.group,
      outer,
      "The nested folder should be placed inside its parent"
    );
    Assert.equal(
      outer.getAttribute("zen-workspace-id"),
      spaceId,
      "The folder should belong to the pulled space"
    );
    Assert.ok(
      !document.getElementById(tabId),
      "Tabs should not be created by a structure pull"
    );

    preview = await ZenSpacesSyncApplier.previewStructure(records);
    Assert.equal(preview.newSpaces, 0, "Spaces should not be added twice");
    Assert.equal(preview.updatedSpaces, 0, "Spaces should be up to date");
    Assert.equal(preview.newFolders, 0, "Folders should not be added twice");
    Assert.equal(preview.updatedFolders, 0, "Folders should be up to date");

    const updatedRecords = [
      structureSpaceRecord(spaceId, {
        name: "Renamed Space",
        children: [outerId, tabId],
      }),
      structureFolderRecord(outerId, {
        name: "Renamed Folder",
        workspaceUuid: spaceId,
        children: [innerId, tabId],
      }),
      structureFolderRecord(innerId, {
        name: "Inner",
        workspaceUuid: spaceId,
        parentFolderId: outerId,
        children: [tabId],
      }),
    ];
    preview = await ZenSpacesSyncApplier.previewStructure(updatedRecords);
    Assert.equal(preview.updatedSpaces, 1, "The space rename should be seen");
    Assert.equal(preview.updatedFolders, 1, "The folder rename should be seen");

    report = await ZenSpacesSyncApplier.applyStructure(updatedRecords);
    Assert.deepEqual(report.failed, [], "The update should apply cleanly");
    Assert.equal(
      gZenWorkspaces.getWorkspaceFromId(spaceId)?.name,
      "Renamed Space",
      "The space name should be updated"
    );
    Assert.equal(
      document.getElementById(outerId)?.label,
      "Renamed Folder",
      "The folder label should be updated"
    );
  } finally {
    for (const id of [innerId, outerId]) {
      const folder = document.getElementById(id);
      if (folder?.isZenFolder) {
        await folder.delete();
      }
    }
    await removeTestSpace(spaceId);
    await removeTestSpace(space2Id);
  }
});

add_task(async function test_PullStructureIsNonDestructive() {
  await gZenWorkspaces.promiseInitialized;
  const localSpace = await gZenWorkspaces.createAndSaveWorkspace("Local Space");
  const localFolderId = "test-pull-structure-local-folder";
  const folder = await gZenFolders.createFolder([], {
    id: localFolderId,
    renameFolder: false,
    label: "Local Folder",
  });
  const remoteSpaceId = "test-pull-structure-remote-space";
  const remoteFolderId = "test-pull-structure-remote-folder";

  try {
    const report = await ZenSpacesSyncApplier.applyStructure([
      structureSpaceRecord(remoteSpaceId, { name: "Remote Space" }),
      structureFolderRecord(remoteFolderId, {
        name: "Remote Folder",
        workspaceUuid: remoteSpaceId,
      }),
      tombstone(localSpace.uuid),
      tombstone(localFolderId),
    ]);
    Assert.deepEqual(report.failed, [], "The pull should apply cleanly");
    Assert.ok(
      gZenWorkspaces.getWorkspaceFromId(localSpace.uuid),
      "A remote tombstone must not delete a local space"
    );
    Assert.ok(
      document.getElementById(localFolderId)?.isZenFolder,
      "A remote tombstone must not delete a local folder"
    );
    Assert.ok(
      gZenWorkspaces.getWorkspaceFromId(remoteSpaceId),
      "The remote space should be added"
    );
    Assert.ok(
      document.getElementById(remoteFolderId)?.isZenFolder,
      "The remote folder should be added"
    );
    Assert.ok(
      document.getElementById(localFolderId)?.isZenFolder,
      "The local folder should survive"
    );
  } finally {
    for (const id of [remoteFolderId, localFolderId]) {
      const item = document.getElementById(id);
      if (item?.isZenFolder) {
        await item.delete();
      }
    }
    await removeTestSpace(remoteSpaceId);
    await removeTestSpace(localSpace.uuid);
  }
});
