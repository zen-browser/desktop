/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { PreferencesBackupResource } = ChromeUtils.importESModule(
  "moz-src:///browser/components/backup/resources/PreferencesBackupResource.sys.mjs"
);

const ZEN_FILES = [
  "zen-themes.json",
  "zen-boosts.jsonlz4",
  "zen-boosts/boost.css",
  "zen-space-routing.jsonlz4",
  "zen-live-folders.jsonlz4",
  "zen-urlbar-commands.json",
];

add_task(async function test_backup_keeps_zen_files() {
  const root = await IOUtils.createUniqueDirectory(
    PathUtils.tempDir,
    "zen-backup-files"
  );
  registerCleanupFunction(() => IOUtils.remove(root, { recursive: true }));
  const source = PathUtils.join(root, "source");
  const staging = PathUtils.join(root, "staging");
  const restored = PathUtils.join(root, "restored");
  for (const dir of [source, staging, restored]) {
    await IOUtils.makeDirectory(dir);
  }
  for (const name of ZEN_FILES) {
    const path = PathUtils.join(source, ...name.split("/"));
    await IOUtils.makeDirectory(PathUtils.parent(path));
    await IOUtils.writeUTF8(path, name);
  }

  const resource = new PreferencesBackupResource();
  await resource.backup(staging, source);
  await resource.recover({ profileDirName: "source" }, staging, restored);

  for (const name of ZEN_FILES) {
    const path = PathUtils.join(restored, ...name.split("/"));
    Assert.equal(
      await IOUtils.readUTF8(path).catch(() => null),
      name,
      `${name} is restored`
    );
  }
});
