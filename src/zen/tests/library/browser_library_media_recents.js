/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { MockRegistrar } = ChromeUtils.importESModule(
  "resource://testing-common/MockRegistrar.sys.mjs"
);

const Library = customElements.get("zen-library");
const TMP = Services.dirsvc.get("TmpD", Ci.nsIFile).path;

function mediaFile(name, root, lastModified) {
  return {
    QueryInterface: ChromeUtils.generateQI(["nsIZenMediaFile"]),
    path: PathUtils.join(TMP, name),
    root,
    lastModified,
    size: 1024,
    cloudPlaceholder: false,
  };
}

function answer(callback, files) {
  Promise.resolve().then(() =>
    typeof callback === "function"
      ? callback(files)
      : callback.onMediaScanned(files)
  );
}

const mockLibraryFiles = {
  QueryInterface: ChromeUtils.generateQI(["nsIZenLibraryFiles"]),
  recentsAvailable: true,
  recentsAsked: 0,
  scansAsked: 0,
  isCloudPlaceholder() {
    return false;
  },
  scanMedia(roots, extensions, maxDepth, maxFolders, maxItems, callback) {
    this.scansAsked++;
    answer(callback, [
      mediaFile("in-folder.png", roots[0], 2000),
      mediaFile("both.png", roots[0], 1000),
    ]);
  },
  heldRecents: null,
  findRecents(extensions, maxItems, callback) {
    if (maxItems < 100) {
      answer(callback, []);
      return;
    }
    this.recentsAsked++;
    this.lastExtensions = extensions;
    if (extensions.includes("pdf")) {
      answer(callback, [
        mediaFile("report.pdf", "", 5000),
        mediaFile("recording.mov", "", 4000),
      ]);
      return;
    }
    if (this.heldRecents) {
      this.heldRecents.push(callback);
      return;
    }
    answer(callback, [
      mediaFile("recording.mov", "", 4000),
      mediaFile("both.png", "", 3000),
    ]);
  },
  watchesAsked: 0,
  watching: null,
  watchers: [],
  watchRecents(extensions, listener) {
    this.watchesAsked++;
    const watch = {
      listener,
      stopped: false,
      stop() {
        this.stopped = true;
      },
    };
    this.watching = watch;
    this.watchers.push(watch);
    return watch;
  },
};

function pushRecents(added, removed) {
  const watching = mockLibraryFiles.watchers.filter(watch => !watch.stopped);
  Assert.ok(watching.length, "recent files are being watched");
  for (const watch of watching) {
    if (typeof watch.listener === "function") {
      watch.listener(added, removed);
    } else {
      watch.listener.onRecentsChanged(added, removed);
    }
  }
}

function shownNames(section) {
  return [...section.querySelectorAll(".zen-library-media-item")].map(
    card => card.title
  );
}

function recentsChip(section) {
  return section
    .querySelector(
      '.zen-library-filter-chip [data-l10n-id="library-media-filter-recents"]'
    )
    ?.closest(".zen-library-filter-chip");
}

add_setup(async function () {
  const names = [
    "in-folder.png",
    "both.png",
    "recording.mov",
    "report.pdf",
    "new-shot.png",
    "while-closed.png",
  ];
  for (const name of names) {
    await IOUtils.writeUTF8(PathUtils.join(TMP, name), "");
  }
  const cid = MockRegistrar.register(
    "@mozilla.org/zen/library-files;1",
    mockLibraryFiles
  );
  await SpecialPowers.pushPrefEnv({
    set: [["zen.library.media.recents.documents", false]],
  });
  registerCleanupFunction(async () => {
    MockRegistrar.unregister(cid);
    for (const name of names) {
      await IOUtils.remove(PathUtils.join(TMP, name));
    }
  });
});

add_task(async function test_recents_join_media_without_duplicates() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", true],
    ],
  });

  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 3;
  }, "the media grid shows the folder files and the recent ones");

  Assert.deepEqual(
    shownNames(section),
    ["recording.mov", "both.png", "in-folder.png"],
    "a file found twice is shown once, at its newest date"
  );

  section.filtersOpen = true;
  await section.updateComplete;
  const chip = recentsChip(section);
  Assert.ok(chip, "Recents is offered under where to look");

  chip.click();
  await TestUtils.waitForCondition(
    () => shownNames(section).length === 2,
    "the Recents filter narrows the grid"
  );
  Assert.deepEqual(
    shownNames(section),
    ["recording.mov", "both.png"],
    "only recent files are left, the shared one included"
  );

  chip.click();
  await TestUtils.waitForCondition(
    () => shownNames(section).length === 3,
    "turning the filter back off shows everything again"
  );

  const asked = mockLibraryFiles.recentsAsked;
  Services.prefs.setBoolPref("zen.library.media.recents", false);
  await TestUtils.waitForCondition(
    () => shownNames(section).length === 2,
    "turning Recents off leaves the folder files"
  );
  Assert.deepEqual(
    shownNames(section),
    ["in-folder.png", "both.png"],
    "the folder files keep their own dates"
  );
  Assert.equal(
    mockLibraryFiles.recentsAsked,
    asked,
    "the system is not asked for recent files once Recents is off"
  );
  Assert.ok(
    mockLibraryFiles.watchers.every(watch => watch.stopped),
    "and recent files are no longer watched"
  );
  Assert.ok(!recentsChip(section), "and Recents is no longer offered");

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_recents_skipped_when_unavailable() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", false],
    ],
  });
  mockLibraryFiles.recentsAvailable = false;

  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 2;
  }, "the media grid shows the folder files");

  const asked = mockLibraryFiles.recentsAsked;
  const scans = mockLibraryFiles.scansAsked;
  Services.prefs.setBoolPref("zen.library.media.recents", true);
  await TestUtils.waitForCondition(
    () => mockLibraryFiles.scansAsked > scans && !section.loading,
    "turning Recents on looks through the folders again"
  );
  Assert.deepEqual(
    shownNames(section),
    ["in-folder.png", "both.png"],
    "only the folder files are shown"
  );
  Assert.equal(
    mockLibraryFiles.recentsAsked,
    asked,
    "the system is not asked when it cannot tell recent files"
  );
  section.filtersOpen = true;
  await section.updateComplete;
  Assert.ok(!recentsChip(section), "and Recents is not offered");

  mockLibraryFiles.recentsAvailable = true;
  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_recents_skipped_in_private_windows() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", true],
    ],
  });
  const asked = mockLibraryFiles.recentsAsked;
  const watches = mockLibraryFiles.watchesAsked;
  const win = await BrowserTestUtils.openNewBrowserWindow({ private: true });
  const PrivateLibrary = win.customElements.get("zen-library");

  PrivateLibrary.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = win.document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 2;
  }, "the private window shows the folder files");

  Assert.deepEqual(
    shownNames(section),
    ["in-folder.png", "both.png"],
    "no recent files are shown in a private window"
  );
  Assert.equal(
    mockLibraryFiles.recentsAsked,
    asked,
    "the system is not asked for recent files from a private window"
  );
  Assert.equal(
    mockLibraryFiles.watchesAsked,
    watches,
    "nor are recent files watched from a private window"
  );

  PrivateLibrary.toggle();
  await TestUtils.waitForCondition(
    () => !PrivateLibrary.isLibraryOpen && PrivateLibrary.libraryProgress === 0,
    "the private library settles closed"
  );
  await BrowserTestUtils.closeWindow(win);
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_folder_files_shown_before_recents() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", false],
    ],
  });

  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 2;
  }, "the media grid shows the folder files");

  mockLibraryFiles.heldRecents = [];
  Services.prefs.setBoolPref("zen.library.media.recents", true);
  await TestUtils.waitForCondition(
    () => mockLibraryFiles.heldRecents.length === 1 && !section.loading,
    "the folders are shown while the system is still asked for recents"
  );
  Assert.deepEqual(
    shownNames(section),
    ["in-folder.png", "both.png"],
    "the folder files do not wait for recent files"
  );
  section.filtersOpen = true;
  await section.updateComplete;
  Assert.ok(!recentsChip(section), "Recents is not offered before it answers");

  const [callback] = mockLibraryFiles.heldRecents;
  mockLibraryFiles.heldRecents = null;
  answer(callback, [
    mediaFile("recording.mov", "", 4000),
    mediaFile("both.png", "", 3000),
  ]);
  await TestUtils.waitForCondition(
    () => shownNames(section).length === 3,
    "recent files join the grid once they arrive"
  );
  Assert.deepEqual(
    shownNames(section),
    ["recording.mov", "both.png", "in-folder.png"],
    "and are merged without duplicates"
  );
  await section.updateComplete;
  Assert.ok(recentsChip(section), "Recents is offered once it answers");

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_recents_update_live() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", true],
    ],
  });

  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 3;
  }, "the media grid shows the folder files and the recent ones");
  const asked = mockLibraryFiles.recentsAsked;

  pushRecents([mediaFile("new-shot.png", "", 5000)], []);
  await TestUtils.waitForCondition(
    () => shownNames(section)[0] === "new-shot.png",
    "a file saved while the library is open shows up first at once"
  );

  pushRecents([], [PathUtils.join(TMP, "recording.mov")]);
  await TestUtils.waitForCondition(
    () => !shownNames(section).includes("recording.mov"),
    "a file that goes away leaves the grid"
  );

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );

  pushRecents([mediaFile("while-closed.png", "", 6000)], []);
  Library.toggle("media");
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section)[0] === "while-closed.png";
  }, "a file saved while the library was closed is there when it opens");
  Assert.equal(
    mockLibraryFiles.recentsAsked,
    asked,
    "without asking the system for every recent file again"
  );

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_documents_join_recents_when_asked() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", true],
      ["zen.library.media.recents.documents", false],
    ],
  });

  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 3;
  }, "the media grid shows the folder files and the recent ones");
  Assert.ok(
    !mockLibraryFiles.lastExtensions.includes("pdf"),
    "documents are not asked for unless turned on"
  );

  Services.prefs.setBoolPref("zen.library.media.recents.documents", true);
  await TestUtils.waitForCondition(
    () => shownNames(section).includes("report.pdf"),
    "turning documents on brings recent documents in"
  );
  Assert.equal(
    shownNames(section)[0],
    "report.pdf",
    "sorted with everything else, newest first"
  );

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  await SpecialPowers.popPrefEnv();
});
