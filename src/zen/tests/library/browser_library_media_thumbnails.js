/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const Library = customElements.get("zen-library");

add_task(async function test_release_offscreen_media() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.media.folders", ""],
      ["zen.library.media.enabled", true],
      ["zen.library.last-tab", "history"],
    ],
  });
  await gZenWorkspaces.promiseInitialized;
  Library.toggle("media");
  const library = document.querySelector("zen-library");
  try {
    const section = await TestUtils.waitForCondition(
      () => library.querySelector("zen-library-media-section"),
      "The media section is mounted"
    );
    await TestUtils.waitForCondition(
      () =>
        Library.libraryProgress === 1 &&
        !library.hasAttribute("transitioning") &&
        !section.loading,
      "The media section has finished scanning"
    );

    section.items = Array.from({ length: 100 }, (_, i) => ({
      name: `video-${i}.mp4`,
      path: `video-${i}.mp4`,
      kind: "video",
      extension: "mp4",
      modified: Date.now(),
      url: "https://example.com/browser/toolkit/components/pictureinpicture/tests/gizmo.mp4",
    }));
    await section.updateComplete;
    const results = section.querySelector(".zen-library-search-results");
    const cards = section.querySelectorAll(".zen-library-media-item");
    const first = await TestUtils.waitForCondition(
      () => cards[0].querySelector("video"),
      "The first video loads"
    );
    results.scrollTop = results.scrollHeight;
    await TestUtils.waitForCondition(
      () =>
        cards[cards.length - 1].querySelector("video") && !first.isConnected,
      "Scrolling to the end releases the first thumbnail"
    );
    Assert.ok(!first.hasAttribute("src"), "The video source is detached");
    results.scrollTop = 0;
    await TestUtils.waitForCondition(
      () => cards[0].querySelector("video"),
      "Scrolling back restores the first thumbnail"
    );

    cards[0].click();
    const preview = await TestUtils.waitForCondition(
      () => document.querySelector("video.zen-library-media-preview-media"),
      "A full-size preview opens"
    );
    Library.toggle();
    await TestUtils.waitForCondition(
      () => !library.hasAttribute("open"),
      "The library closes"
    );
    Assert.equal(
      section.querySelectorAll("video").length,
      0,
      "Closing releases even the visible thumbnails"
    );
    Assert.ok(
      !preview.isConnected && !preview.hasAttribute("src"),
      "Closing also releases the video playing in the preview"
    );
    Library.toggle("media");
    await TestUtils.waitForCondition(
      () => Library.libraryProgress === 1 && cards[0].querySelector("video"),
      "Reopening restores the visible thumbnails"
    );
  } finally {
    if (Library.isLibraryOpen) {
      Library.toggle();
    }
    await TestUtils.waitForCondition(() => !library.hasAttribute("open"));
    library.activeTab = "history";
    await library.updateComplete;
    await SpecialPowers.popPrefEnv();
  }
});
