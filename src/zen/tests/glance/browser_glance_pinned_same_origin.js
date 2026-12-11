/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Regression test for gh-16892: links opened from a pinned/essential tab used
// to be glanced only when the target was on another host, so same-origin
// target="_blank" links opened as full tabs. They should glance too, while the
// owner tab's own URL (a no-op navigation) stays out of glance.

const OWNER_URL = "https://example.com/";

function makeURI(spec) {
  return Services.io.newURI(spec);
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.glance.open-essential-external-links", true]],
  });
  registerCleanupFunction(() => SpecialPowers.popPrefEnv());
});

add_task(async function test_pinned_tab_same_origin_url_glances() {
  const owner = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    OWNER_URL,
  );
  gBrowser.pinTab(owner);
  registerCleanupFunction(async () => {
    if (owner.pinned && !owner.closing) {
      gBrowser.unpinTab(owner);
    }
    await BrowserTestUtils.removeTab(owner);
  });

  ok(owner.pinned, "The owner tab should be pinned");

  ok(
    gZenGlanceManager.tabDomainsDiffer(
      owner,
      makeURI("https://example.com/other"),
    ),
    "A same-origin link from a pinned tab should be glanced",
  );
  ok(
    gZenGlanceManager.tabDomainsDiffer(
      owner,
      makeURI("https://other.example/"),
    ),
    "A cross-origin link from a pinned tab should still be glanced",
  );
  ok(
    !gZenGlanceManager.tabDomainsDiffer(owner, makeURI(OWNER_URL)),
    "The owner tab's own URL should not be glanced",
  );
  ok(
    !gZenGlanceManager.tabDomainsDiffer(owner, makeURI("about:blank")),
    "Non http(s)/file links should not be glanced",
  );
});

add_task(async function test_non_pinned_tab_keeps_host_comparison() {
  const tab = await BrowserTestUtils.openNewForegroundTab(gBrowser, OWNER_URL);
  registerCleanupFunction(() => BrowserTestUtils.removeTab(tab));

  ok(!tab.pinned, "The tab should not be pinned");
  ok(
    !gZenGlanceManager.tabDomainsDiffer(
      tab,
      makeURI("https://example.com/other"),
    ),
    "A same-origin link from a regular tab should not be glanced",
  );
  ok(
    gZenGlanceManager.tabDomainsDiffer(tab, makeURI("https://other.example/")),
    "A cross-origin link from a regular tab should be glanced",
  );
});

add_task(async function test_shouldOpenTabInGlance_for_same_origin() {
  // The full gate reads the owner browsing context's isAppTab flag, which is
  // set for pinned tabs. Use a stub owner so the test only covers the logic
  // that changed here.
  const owner = {
    pinned: true,
    hasAttribute: () => false,
    linkedBrowser: {
      currentURI: makeURI(OWNER_URL),
      browsingContext: { isAppTab: true },
    },
  };
  const tab = { owner };

  ok(
    gZenGlanceManager.shouldOpenTabInGlance(
      tab,
      makeURI("https://example.com/other"),
    ),
    "shouldOpenTabInGlance should accept a same-origin link from a pinned tab",
  );
  ok(
    !gZenGlanceManager.shouldOpenTabInGlance(tab, makeURI(OWNER_URL)),
    "shouldOpenTabInGlance should reject the owner tab's own URL",
  );
});
