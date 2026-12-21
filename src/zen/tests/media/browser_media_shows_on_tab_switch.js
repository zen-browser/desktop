/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_media_bar_shows_when_switching_off_playing_tab() {
  gZenMediaController.closeAllCards();
  await TestUtils.waitForCondition(
    () => !isMediaBarVisible(),
    "media bar hides again once the playing tab regains focus"
  );

  const originalTab = gBrowser.selectedTab;
  const mediaTab = await addMediaTab();
  await BrowserTestUtils.switchTab(gBrowser, mediaTab);

  ok(
    !isMediaBarVisible(),
    "media bar is hidden while the playing tab is the active tab"
  );

  try {
    await playVideoIn(mediaTab);

    ok(
      !isMediaBarVisible(),
      "media bar remains hidden while focused on the playing tab"
    );

    // Switch away. The controller schedules showMediaControls() on a 500ms
    // timer; wait for the visibility flip rather than racing it.
    await BrowserTestUtils.switchTab(gBrowser, originalTab);
    await new Promise(r => setTimeout(r, 1000));
    await TestUtils.waitForCondition(
      isMediaBarVisible,
      "media bar becomes visible after switching off the playing tab"
    );

    const card = frontMediaCard();
    Assert.equal(
      card?.browser.browserId,
      mediaTab.linkedBrowser.browserId,
      "media card is bound to the media tab's browser, not the selected tab"
    );
    const progress = card.progressBar.value;
    await TestUtils.waitForCondition(
      () => card.progressBar.value !== progress,
      "the visible card tracks playback"
    );

    await BrowserTestUtils.switchTab(gBrowser, mediaTab);
    await new Promise(r => setTimeout(r, 1000));
    await TestUtils.waitForCondition(
      () => !isMediaBarVisible(),
      "media bar hides again once the playing tab regains focus"
    );

    // Cover a full progress timer tick while the video keeps playing.
    let updates = 0;
    const observer = new MutationObserver(records => {
      updates += records.length;
    });
    observer.observe(card.currentTimeEl, { childList: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      ok(mediaTab.soundPlaying, "the video is still playing");
      Assert.equal(updates, 0, "the hidden card stops updating its clock");
    } finally {
      observer.disconnect();
    }

    await BrowserTestUtils.switchTab(gBrowser, originalTab);
    await waitForMediaBarVisible();
    const resumedProgress = card.progressBar.value;
    await TestUtils.waitForCondition(
      () => card.progressBar.value !== resumedProgress,
      "the card resumes tracking playback when shown again"
    );
  } finally {
    await pauseVideoIn(mediaTab);
    BrowserTestUtils.removeTab(mediaTab);
    gBrowser.selectedTab = originalTab;
  }
});
