/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

registerCleanupFunction(() => {
  ZenThemeModifier._clearDomFullscreenPadding();
  gBrowser.selectedBrowser.style.paddingRight = "";
});

add_task(async function test_dom_fullscreen_padding_clears_after_paint() {
  const browser = gBrowser.selectedBrowser;

  ZenThemeModifier.updateElementSeparation(
    new CustomEvent("MozDOMFullscreen:Entered")
  );
  is(
    browser.style.paddingRight,
    "1px",
    "Applies 1px padding bump when entering DOM fullscreen"
  );

  await new Promise(resolve => requestAnimationFrame(resolve));
  is(
    browser.style.paddingRight,
    "1px",
    "Retains padding bump until fullscreen-painted"
  );

  Services.obs.notifyObservers({}, "fullscreen-painted");
  is(
    browser.style.paddingRight,
    "1px",
    "Ignores fullscreen-painted for other windows"
  );

  Services.obs.notifyObservers(window, "fullscreen-painted");
  is(
    browser.style.paddingRight,
    "",
    "Clears padding bump after fullscreen-painted for this window"
  );
});

add_task(function test_dom_fullscreen_padding_clears_on_early_exit() {
  const browser = gBrowser.selectedBrowser;

  ZenThemeModifier.updateElementSeparation(
    new CustomEvent("MozDOMFullscreen:Entered")
  );
  is(browser.style.paddingRight, "1px", "Applies padding bump on enter");

  ZenThemeModifier.updateElementSeparation(
    new CustomEvent("MozDOMFullscreen:Exited")
  );
  is(browser.style.paddingRight, "", "Clears padding bump on early exit");
});
