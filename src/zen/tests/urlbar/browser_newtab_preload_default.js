/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_preload_default_follows_replace_newtab() {
  const preloadDefault = () =>
    Services.prefs.getDefaultBranch("").getBoolPref("browser.newtab.preload");

  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.replace-newtab", false]],
  });
  ok(preloadDefault(), "New tabs are preloaded when they open a page");

  await SpecialPowers.pushPrefEnv({
    set: [["zen.urlbar.replace-newtab", true]],
  });
  ok(!preloadDefault(), "Nothing is preloaded when the urlbar replaces them");
});
