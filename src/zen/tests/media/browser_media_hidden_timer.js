/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function sleep(ms) {
  // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
  return new Promise(resolve => setTimeout(resolve, ms));
}

add_task(async function test_hidden_media_card_pauses_position_timer() {
  const initialTab = gBrowser.selectedTab;
  const tab = await addMediaTab();

  try {
    gBrowser.selectedTab = tab;
    await playVideoIn(tab);

    // Switch away so the sidebar media card becomes visible, then grab it.
    gBrowser.selectedTab = initialTab;
    await waitForMediaBarVisible();
    const card = frontMediaCard();
    ok(card, "Media card exists for playing tab");

    // Switch back to the playing tab so the media card hides.
    gBrowser.selectedTab = tab;
    await TestUtils.waitForCondition(
      () => card.element.hidden,
      "Media card hides when its tab is selected"
    );

    card.updatePositionState({ position: 10, duration: 300, playbackRate: 1 });

    let hiddenMutations = 0;
    const obs = new MutationObserver(() => {
      hiddenMutations++;
    });
    obs.observe(card.currentTimeEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    await sleep(2200);
    obs.disconnect();

    Assert.equal(
      hiddenMutations,
      0,
      "Hidden media card must not run 1s DOM update timer while hidden"
    );

    // Switch away again to show the card; elapsed position must catch up and resume ticking.
    gBrowser.selectedTab = initialTab;
    await TestUtils.waitForCondition(
      () => !card.element.hidden,
      "Media card becomes visible again when switching away"
    );

    Assert.greaterOrEqual(
      card.position,
      11.5,
      "Elapsed playback position should catch up when the card becomes visible"
    );

    // Once visible while playing, the 1s timer should resume updating the UI.
    let visiblePlayingMutations = 0;
    const playingObs = new MutationObserver(() => {
      visiblePlayingMutations++;
    });
    playingObs.observe(card.currentTimeEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    await sleep(1500);
    playingObs.disconnect();

    Assert.greaterOrEqual(
      visiblePlayingMutations,
      1,
      "Visible playing media card should resume updating position timer"
    );

    // Pausing while visible should stop the 1s timer as well.
    await pauseVideoIn(tab);
    await TestUtils.waitForCondition(
      () => !card.controller.isPlaying,
      "Media controller reports paused"
    );

    let pausedMutations = 0;
    const pausedObs = new MutationObserver(() => {
      pausedMutations++;
    });
    pausedObs.observe(card.currentTimeEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    await sleep(1500);
    pausedObs.disconnect();

    Assert.equal(
      pausedMutations,
      0,
      "Paused media card must not run 1s DOM update timer"
    );
  } finally {
    gBrowser.selectedTab = initialTab;
    BrowserTestUtils.removeTab(tab);
  }
});
