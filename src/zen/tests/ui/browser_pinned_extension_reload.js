/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const EXTENSION_ID = "pintest@zen-test";
const WIDGET_ID = "pintest_zen-test-browser-action";

function widgetIsInUrlbar() {
  return !!document.getElementById(WIDGET_ID)?.closest("#urlbar");
}

add_task(async function test_pinned_extension_stays_in_urlbar_after_reload() {
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager._hasSetSingleToolbar,
    "The single toolbar layout is active"
  );
  const extension = ExtensionTestUtils.loadExtension({
    manifest: {
      browser_specific_settings: { gecko: { id: EXTENSION_ID } },
      browser_action: { default_title: "Pin Test" },
    },
    useAddonManager: "temporary",
  });
  await extension.startup();
  registerCleanupFunction(() => CustomizableUI.removeWidgetFromArea(WIDGET_ID));

  try {
    await gUnifiedExtensions.pinToToolbar(WIDGET_ID, true);
    await TestUtils.waitForCondition(
      widgetIsInUrlbar,
      "The pinned extension button is in the URL bar"
    );

    const addon = await AddonManager.getAddonByID(EXTENSION_ID);
    await addon.disable();
    await TestUtils.waitForCondition(
      () => !document.getElementById(WIDGET_ID),
      "The extension button is gone while disabled"
    );
    await addon.enable();
    await TestUtils.waitForCondition(
      () => document.getElementById(WIDGET_ID),
      "The extension button is back after the reload"
    );
    Assert.ok(
      widgetIsInUrlbar(),
      "The pinned extension button stays in the URL bar after a reload"
    );
  } finally {
    await extension.unload();
  }
});
