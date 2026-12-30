/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_media_bar_shows_metadata_from_page() {
  const originalTab = gBrowser.selectedTab;
  const mediaTab = await addMediaTab();
  await BrowserTestUtils.switchTab(gBrowser, mediaTab);

  try {
    await setMediaSessionMetadata(mediaTab, {
      title: "Sandstorm",
      artist: "Darude",
    });
    await playVideoIn(mediaTab);
    await BrowserTestUtils.switchTab(gBrowser, originalTab);
    await waitForMediaBarVisible();

    const card = frontMediaCard().element;
    const titleEl = card.querySelector(".zen-media-title");
    const artistEl = card.querySelector(".zen-media-artist");

    await TestUtils.waitForCondition(
      () => titleEl.textContent === "Sandstorm",
      "title label reflects the page's mediaSession metadata"
    );
    Assert.equal(
      artistEl.textContent,
      "Darude",
      "artist label reflects the page's mediaSession metadata"
    );

    // Page updates metadata mid-playback.
    await setMediaSessionMetadata(mediaTab, {
      title: "Levels",
      artist: "Avicii",
    });
    await TestUtils.waitForCondition(
      () => titleEl.textContent === "Levels",
      "title updates live when the page changes its mediaSession metadata"
    );
    Assert.equal(
      artistEl.textContent,
      "Avicii",
      "artist updates live alongside the title"
    );
  } finally {
    await pauseVideoIn(mediaTab);
    BrowserTestUtils.removeTab(mediaTab);
    gBrowser.selectedTab = originalTab;
  }
});

add_task(async function test_position_updates_reuse_interval() {
  const originalTab = gBrowser.selectedTab;
  const mediaTab = await addMediaTab();
  await BrowserTestUtils.switchTab(gBrowser, mediaTab);

  try {
    await playVideoIn(mediaTab);
    await BrowserTestUtils.switchTab(gBrowser, originalTab);
    await waitForMediaBarVisible();

    const card = frontMediaCard();
    card.updatePositionState({
      position: 10,
      duration: 120,
      playbackRate: 1,
    });

    const originalSetInterval = window.setInterval;
    const originalClearInterval = window.clearInterval;
    let setIntervalCalls = 0;
    let clearIntervalCalls = 0;
    window.setInterval = function (...args) {
      setIntervalCalls++;
      return originalSetInterval.apply(window, args);
    };
    window.clearInterval = function (...args) {
      clearIntervalCalls++;
      return originalClearInterval.apply(window, args);
    };

    try {
      card.updatePositionState({
        position: 11,
        duration: 120,
        playbackRate: 1,
      });
      card.updatePositionState({
        position: 12,
        duration: 120,
        playbackRate: 1,
      });
      Assert.equal(
        setIntervalCalls,
        0,
        "position updates do not start another progress interval"
      );
      Assert.equal(
        clearIntervalCalls,
        0,
        "position updates do not clear the running progress interval"
      );
    } finally {
      window.setInterval = originalSetInterval;
      window.clearInterval = originalClearInterval;
    }
  } finally {
    await pauseVideoIn(mediaTab);
    BrowserTestUtils.removeTab(mediaTab);
    gBrowser.selectedTab = originalTab;
  }
});
