/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { PreferencesBackupResource } = ChromeUtils.importESModule(
  "moz-src:///browser/components/backup/resources/PreferencesBackupResource.sys.mjs"
);

add_task(async function test_backup_keeps_mod_list() {
  const root = await IOUtils.createUniqueDirectory(
    PathUtils.tempDir,
    "zen-backup-mods"
  );
  registerCleanupFunction(() => IOUtils.remove(root, { recursive: true }));
  const source = PathUtils.join(root, "source");
  const staging = PathUtils.join(root, "staging");
  const restored = PathUtils.join(root, "restored");
  for (const dir of [source, staging, restored]) {
    await IOUtils.makeDirectory(dir);
  }
  const mods = { "test-mod": { id: "test-mod", name: "Test mod" } };
  await IOUtils.writeJSON(PathUtils.join(source, "zen-themes.json"), mods);

  const resource = new PreferencesBackupResource();
  await resource.backup(staging, source);
  await resource.recover({ profileDirName: "source" }, staging, restored);

  const restoredMods = PathUtils.join(restored, "zen-themes.json");
  Assert.ok(await IOUtils.exists(restoredMods), "The mod list is restored");
  Assert.deepEqual(
    await IOUtils.readJSON(restoredMods),
    mods,
    "The restored mod list is the one that was backed up"
  );
});
