/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { MockRegistrar } = ChromeUtils.importESModule(
  "resource://testing-common/MockRegistrar.sys.mjs"
);

const Library = customElements.get("zen-library");
const TMP = Services.dirsvc.get("TmpD", Ci.nsIFile).path;
const NAMES = ["shot.png", "clip.mov"];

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

const mockLibraryFiles = {
  QueryInterface: ChromeUtils.generateQI(["nsIZenLibraryFiles"]),
  recentsAvailable: false,
  shareable: new Set(),
  shared: [],
  isCloudPlaceholder() {
    return false;
  },
  scanMedia(roots, extensions, maxDepth, maxFolders, maxItems, callback) {
    const files = [
      mediaFile("shot.png", roots[0], 2000),
      mediaFile("clip.mov", roots[0], 1000),
    ];
    Promise.resolve().then(() =>
      typeof callback === "function"
        ? callback(files)
        : callback.onMediaScanned(files)
    );
  },
  canShareFile(path, service) {
    return this.shareable.has(service);
  },
  shareFile(path, service) {
    this.shared.push([PathUtils.filename(path), service]);
  },
};

function shownNames(section) {
  return [...section.querySelectorAll(".zen-library-media-item")].map(
    card => card.title
  );
}

function cardNamed(section, name) {
  return [...section.querySelectorAll(".zen-library-media-item")].find(
    card => card.title === name
  );
}

async function openMenuOn(card) {
  await SimpleTest.promiseFocus(window);
  const rect = card.getBoundingClientRect();
  card.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      button: 2,
      screenX: window.mozInnerScreenX + rect.left + rect.width / 2,
      screenY: window.mozInnerScreenY + rect.top + rect.height / 2,
    })
  );
  let menu;
  await TestUtils.waitForCondition(() => {
    menu = document.querySelector(".zen-library-media-menu");
    return menu?.state === "open";
  }, "the media menu opens");
  return menu;
}

function entry(menu, action) {
  return menu.querySelector(`[data-action="${action}"]`);
}

async function closeMenu(menu) {
  const hidden = BrowserTestUtils.waitForPopupEvent(menu, "hidden");
  menu.hidePopup();
  await hidden;
}

add_setup(async function () {
  for (const name of NAMES) {
    await IOUtils.writeUTF8(PathUtils.join(TMP, name), "");
  }
  const cid = MockRegistrar.register(
    "@mozilla.org/zen/library-files;1",
    mockLibraryFiles
  );
  registerCleanupFunction(async () => {
    MockRegistrar.unregister(cid);
    for (const name of NAMES) {
      await IOUtils.remove(PathUtils.join(TMP, name));
    }
  });
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.media.enabled", true],
      ["zen.library.media.folders", "downloads"],
      ["zen.library.media.recents", false],
      ["zen.library.media.hidden", ""],
    ],
  });
});

add_task(async function test_media_menu_offers_what_fits() {
  mockLibraryFiles.shareable = new Set(["messages", "airdrop"]);
  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 2;
  }, "the media grid shows both files");

  let menu = await openMenuOn(cardNamed(section, "shot.png"));
  Assert.equal(
    entry(menu, "copy").getAttribute("data-l10n-id"),
    "library-media-menu-copy-image",
    "a picture is copied as an image"
  );
  Assert.ok(!entry(menu, "messages").hidden, "Messages is offered");
  Assert.ok(!entry(menu, "airdrop").hidden, "AirDrop is offered");
  Assert.ok(!entry(menu, "hide").hidden, "hiding is offered");

  menu.activateItem(entry(menu, "airdrop"));
  await TestUtils.waitForCondition(
    () => mockLibraryFiles.shared.length === 1,
    "the file is handed to the system to share"
  );
  Assert.deepEqual(
    mockLibraryFiles.shared[0],
    ["shot.png", "airdrop"],
    "the right file goes to AirDrop"
  );

  mockLibraryFiles.shareable = new Set();
  menu = await openMenuOn(cardNamed(section, "clip.mov"));
  Assert.equal(
    entry(menu, "copy").getAttribute("data-l10n-id"),
    "library-media-menu-copy",
    "a video is copied as a file"
  );
  Assert.ok(
    entry(menu, "messages").hidden && entry(menu, "airdrop").hidden,
    "sharing is not offered when the system cannot share the file"
  );
  Assert.ok(
    menu.querySelector(".zen-library-media-menu-share").hidden,
    "and neither is its separator"
  );
  await closeMenu(menu);

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
});

add_task(async function test_media_menu_hides_a_file() {
  Library.toggle("media");
  let section;
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 2;
  }, "the media grid shows both files");

  const menu = await openMenuOn(cardNamed(section, "shot.png"));
  menu.activateItem(entry(menu, "hide"));
  await TestUtils.waitForCondition(
    () => shownNames(section).length === 1,
    "the hidden file leaves the grid"
  );
  Assert.deepEqual(shownNames(section), ["clip.mov"], "the other one stays");
  Assert.deepEqual(
    JSON.parse(Services.prefs.getStringPref("zen.library.media.hidden")),
    [PathUtils.join(TMP, "shot.png")],
    "the file is remembered as hidden"
  );

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  Library.toggle("media");
  await TestUtils.waitForCondition(() => {
    section = document.querySelector("zen-library-media-section");
    return section && shownNames(section).length === 1;
  }, "it stays hidden after the media is looked through again");

  Services.prefs.setStringPref("zen.library.media.hidden", "");
  await TestUtils.waitForCondition(
    () => shownNames(section).length === 2,
    "clearing the hidden list brings it back"
  );

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
});
