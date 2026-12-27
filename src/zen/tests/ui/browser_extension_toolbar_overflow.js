/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_overflowed_extensions_restore_on_toolbar_switch() {
  const extensions = [];
  const widgetIds = [];
  const originalWidth = gNavToolbox.style.width;
  const originalWidthAttribute = gNavToolbox.getAttribute("width");
  const navbarTarget = document.getElementById("nav-bar-customization-target");

  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.overflow-webext-toolbar", false],
      ["zen.view.use-single-toolbar", false],
      ["zen.view.sidebar-expanded", true],
    ],
  });

  try {
    await TestUtils.waitForCondition(
      () => !gZenVerticalTabsManager._hasSetSingleToolbar,
      "Multiple toolbar mode is active"
    );

    for (let i = 0; i < 6; i++) {
      const extension = ExtensionTestUtils.loadExtension({
        manifest: {
          browser_specific_settings: {
            gecko: { id: `overflowtest${i}@zen-test` },
          },
          browser_action: {
            default_title: `Overflow Test ${i}`,
          },
        },
        useAddonManager: "temporary",
      });

      await extension.startup();
      extensions.push(extension);

      const widgetId = `overflowtest${i}_zen-test-browser-action`;
      widgetIds.push(widgetId);

      await gUnifiedExtensions.pinToToolbar(widgetId, true);
    }

    Services.prefs.setBoolPref("zen.view.use-single-toolbar", true);

    await TestUtils.waitForCondition(
      () => gZenVerticalTabsManager._hasSetSingleToolbar,
      "Single toolbar mode is active"
    );

    const width = `${gZenVerticalTabsManager.getSidebarMinWidth()}px`;

    gNavToolbox.style.width = width;
    gNavToolbox.setAttribute("width", width);
    window.dispatchEvent(new Event("resize"));

    const getOverflowedWidgets = () =>
      widgetIds
        .map(id => document.getElementById(id))
        .filter(
          widget =>
            widget?.parentElement?.id == "overflowed-extensions-list" &&
            widget.hasAttribute("overflowedItem")
        );

    await TestUtils.waitForCondition(
      () => getOverflowedWidgets().length > 0,
      "At least one pinned extension has overflowed"
    );

    const overflowedIds = new Set(
      getOverflowedWidgets().map(widget => widget.id)
    );

    const transfers = new Map();

    const listener = {
      onWidgetAfterDOMChange(aNode, aNextNode, aContainer) {
        if (
          !overflowedIds.has(aNode.id) ||
          aContainer != navbarTarget ||
          aNode.parentElement != navbarTarget ||
          transfers.has(aNode.id)
        ) {
          return;
        }

        transfers.set(aNode.id, {
          overflowed: aNode.hasAttribute("overflowedItem"),
          anchored: aNode.hasAttribute("cui-anchorid"),
          buttons: [
            ...aNode.querySelectorAll(
              ".unified-extensions-item-action-button, " +
                ".unified-extensions-item-menu-button"
            ),
          ].map(button => ({
            toolbar: button.classList.contains("toolbarbutton-1"),
            panel: button.classList.contains("subviewbutton"),
            iconic: button.classList.contains("subviewbutton-iconic"),
          })),
        });
      },
    };

    CustomizableUI.addListener(listener);

    try {
      Services.prefs.setBoolPref("zen.view.use-single-toolbar", false);

      await TestUtils.waitForCondition(
        () =>
          !gZenVerticalTabsManager._hasSetSingleToolbar && transfers.size > 0,
        "Overflowed extensions are transferred to the navbar"
      );

      for (const [id, state] of transfers) {
        Assert.ok(!state.overflowed, `${id}: overflow state cleared`);

        Assert.ok(!state.anchored, `${id}: overflow anchor cleared`);

        Assert.equal(
          state.buttons.length,
          2,
          `${id}: both extension buttons exist`
        );

        for (const button of state.buttons) {
          Assert.ok(button.toolbar, `${id}: toolbar styling restored`);

          Assert.ok(!button.panel, `${id}: panel styling removed`);

          Assert.ok(!button.iconic, `${id}: panel icon styling removed`);
        }
      }
    } finally {
      CustomizableUI.removeListener(listener);
    }
  } finally {
    for (const id of widgetIds) {
      CustomizableUI.removeWidgetFromArea(id);
    }

    for (const extension of extensions) {
      await extension.unload();
    }

    gNavToolbox.style.width = originalWidth;

    if (originalWidthAttribute === null) {
      gNavToolbox.removeAttribute("width");
    } else {
      gNavToolbox.setAttribute("width", originalWidthAttribute);
    }

    await SpecialPowers.popPrefEnv();
    window.dispatchEvent(new Event("resize"));
  }
});
