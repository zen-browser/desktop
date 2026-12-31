/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { MockRegistrar } = ChromeUtils.importESModule(
  "resource://testing-common/MockRegistrar.sys.mjs"
);

const TMP = Services.dirsvc.get("TmpD", Ci.nsIFile).path;

function mediaFile(name, lastModified) {
  return {
    QueryInterface: ChromeUtils.generateQI(["nsIZenMediaFile"]),
    path: PathUtils.join(TMP, name),
    root: "",
    lastModified,
    size: 2048,
    cloudPlaceholder: false,
  };
}

const mockLibraryFiles = {
  QueryInterface: ChromeUtils.generateQI(["nsIZenLibraryFiles"]),
  recentsAvailable: true,
  watchers: [],
  isCloudPlaceholder() {
    return false;
  },
  scanMedia(roots, extensions, maxDepth, maxFolders, maxItems, callback) {
    Promise.resolve().then(() => callback.onMediaScanned([]));
  },
  findRecents(extensions, maxItems, callback) {
    const files = [mediaFile("older.png", 1000), mediaFile("newer.png", 2000)];
    Promise.resolve().then(() =>
      typeof callback === "function"
        ? callback(files)
        : callback.onMediaScanned(files)
    );
  },
  watchRecents(extensions, listener) {
    const watch = {
      listener,
      stopped: false,
      stop() {
        this.stopped = true;
      },
    };
    this.watchers.push(watch);
    return watch;
  },
  canShareFile() {
    return false;
  },
};

function push(added, removed) {
  const watch = mockLibraryFiles.watchers.findLast(w => !w.stopped);
  Assert.ok(watch, "recent files are being watched");
  if (typeof watch.listener === "function") {
    watch.listener(added, removed);
  } else {
    watch.listener.onRecentsChanged(added, removed);
  }
}

function shownTitles(doc = document) {
  return [
    ...doc.querySelectorAll(
      "#zen-library-download-list .zen-library-download-list-download"
    ),
  ]
    .filter(entry => !entry.hidden)
    .map(
      entry =>
        entry.querySelector(".zen-library-download-list-title").textContent
    );
}

add_setup(async function () {
  const cid = MockRegistrar.register(
    "@mozilla.org/zen/library-files;1",
    mockLibraryFiles
  );
  registerCleanupFunction(() => MockRegistrar.unregister(cid));
});

add_task(async function test_widget_lists_recent_files_newest_last() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.media.enabled", true],
      ["zen.library.media.recents", true],
      ["zen.library.media.hidden", ""],
    ],
  });
  await TestUtils.waitForCondition(
    () => shownTitles().length === 2,
    "the hover list shows the recent files"
  );
  Assert.deepEqual(
    shownTitles(),
    ["older.png", "newer.png"],
    "the newest sits nearest the button"
  );

  push([mediaFile("live.png", 3000)], []);
  await TestUtils.waitForCondition(
    () => shownTitles().at(-1) === "live.png",
    "a file that just arrived joins the list at once"
  );

  push([], [PathUtils.join(TMP, "older.png")]);
  await TestUtils.waitForCondition(
    () => !shownTitles().includes("older.png"),
    "a file that went away leaves the list"
  );

  Services.prefs.setStringPref(
    "zen.library.media.hidden",
    JSON.stringify([PathUtils.join(TMP, "live.png")])
  );
  await TestUtils.waitForCondition(
    () => !shownTitles().includes("live.png"),
    "a hidden file leaves the list"
  );

  const watch = mockLibraryFiles.watchers.at(-1);
  Services.prefs.setBoolPref("zen.library.media.recents", false);
  await TestUtils.waitForCondition(
    () => !shownTitles().length,
    "turning Recents off empties the list"
  );
  Assert.ok(watch.stopped, "and stops watching");
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_widget_drops_files_deleted_elsewhere() {
  const path = PathUtils.join(TMP, "deleted-in-finder.png");
  await IOUtils.write(path, new Uint8Array([1]));
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.media.enabled", true],
      ["zen.library.media.recents", true],
      ["zen.library.media.hidden", ""],
    ],
  });
  push([mediaFile("deleted-in-finder.png", 9000)], []);
  await TestUtils.waitForCondition(
    () => shownTitles().at(-1) === "deleted-in-finder.png",
    "the file is listed"
  );
  await IOUtils.remove(path);
  const { ZenRecentFiles } = ChromeUtils.importESModule(
    "moz-src:///zen/library/ZenLibraryUtils.sys.mjs"
  );
  await ZenRecentFiles.prune();
  await TestUtils.waitForCondition(
    () => !shownTitles().includes("deleted-in-finder.png"),
    "a file deleted outside the browser leaves the list"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_widget_skips_recents_in_private_windows() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.media.enabled", true],
      ["zen.library.media.recents", true],
      ["zen.library.media.hidden", ""],
    ],
  });
  await TestUtils.waitForCondition(
    () => shownTitles().length === 2,
    "the normal window lists recent files"
  );
  const win = await BrowserTestUtils.openNewBrowserWindow({ private: true });
  await TestUtils.waitForTick();
  Assert.deepEqual(
    shownTitles(win.document),
    [],
    "a private window lists no recent files"
  );
  await BrowserTestUtils.closeWindow(win);
  await SpecialPowers.popPrefEnv();
});
