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
  findRecents(extensions, maxItems, callback) {
    this.recentsAsked++;
    answer(callback, [
      mediaFile("recording.mov", "", 4000),
      mediaFile("both.png", "", 3000),
    ]);
  },
};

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
  const cid = MockRegistrar.register(
    "@mozilla.org/zen/library-files;1",
    mockLibraryFiles
  );
  registerCleanupFunction(() => MockRegistrar.unregister(cid));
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

  PrivateLibrary.toggle();
  await TestUtils.waitForCondition(
    () => !PrivateLibrary.isLibraryOpen && PrivateLibrary.libraryProgress === 0,
    "the private library settles closed"
  );
  await BrowserTestUtils.closeWindow(win);
  await SpecialPowers.popPrefEnv();
});
