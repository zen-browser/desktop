/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Regression test for gh-17240: browser.contextualIdentities.query({})
// rejected with "An unexpected error occurred" whenever any stored identity
// carried an icon/color outside the extension API's supported sets.
// Identities are created outside the API too (Zen sync/migration), so a
// single bad record must not take down the whole query.

const { ContextualIdentityService } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
);

add_task(async function test_query_tolerates_unknown_icon_and_color() {
  const created = ContextualIdentityService.create(
    "Zen gh-17240 test container",
    "fingerprint",
    "blue",
  );

  const extension = ExtensionTestUtils.loadExtension({
    manifest: {
      permissions: ["contextualIdentities"],
      background: {
        scripts: ["background.js"],
      },
    },
    files: {
      "background.js": `
        browser.test.onMessage.addListener(async (msg, sender, reply) => {
          try {
            let identities = await browser.contextualIdentities.query({});
            reply({ ok: true, identities });
          } catch (e) {
            reply({ ok: false, error: String(e) });
          }
        });
      `,
    },
    useAddonManager: "temporary",
  });
  await extension.startup();

  try {
    // Corrupt the stored record the way an out-of-band writer can: an icon
    // and a color the extension API does not support.
    ContextualIdentityService.update(
      created.userContextId,
      "Zen gh-17240 test container",
      "not-a-conic-icon",
      "not-a-color",
    );

    let result = await extension.sendMessage("query");
    Assert.ok(result.ok, `query({}) resolves (got: ${result.error})`);

    let mine = result.identities.find(
      (i) => i.cookieStoreId == `firefox-container-${created.userContextId}`,
    );
    Assert.ok(mine, "The created container is listed by query({})");
    Assert.equal(mine.icon, "circle", "Unknown icon falls back to circle");
    Assert.equal(mine.color, "toolbar", "Unknown color falls back to toolbar");
    Assert.ok(
      mine.iconUrl.endsWith("/circle.svg"),
      "iconUrl uses the fallback icon",
    );
    Assert.ok(mine.colorCode, "colorCode is present for the fallback color");
  } finally {
    await extension.unload();
    if (
      ContextualIdentityService.getPublicIdentityFromId(created.userContextId)
    ) {
      ContextualIdentityService.remove(created.userContextId);
    }
  }
});
