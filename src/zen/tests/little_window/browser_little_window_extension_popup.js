/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_open_popup_in_focused_little_window() {
  await SpecialPowers.pushPrefEnv({
    set: [["extensions.openPopupWithoutUserGesture.enabled", true]],
  });
  const extension = ExtensionTestUtils.loadExtension({
    manifest: {
      browser_action: { default_popup: "popup.html" },
    },
    files: {
      "popup.html": `<!DOCTYPE html><meta charset="utf-8"><script src="popup.js"></script>`,
      "popup.js": () => browser.test.sendMessage("popup-loaded"),
    },
    background() {
      browser.test.onMessage.addListener(async () => {
        try {
          await browser.browserAction.openPopup();
          browser.test.sendMessage("open-popup-result", "opened");
        } catch (e) {
          browser.test.sendMessage("open-popup-result", e.message);
        }
      });
    },
  });
  await extension.startup();

  const win = await openLittleWindowWithPage();
  await SimpleTest.promiseFocus(win);
  extension.sendMessage("open-popup");
  is(
    await extension.awaitMessage("open-popup-result"),
    "opened",
    "openPopup() without a windowId targets the focused little window"
  );
  await extension.awaitMessage("popup-loaded");
  ok(
    win.document.querySelector(".webextension-popup-browser"),
    "The popup opens in the little window"
  );
  ok(
    !document.querySelector(".webextension-popup-browser"),
    "And not in the regular window behind it"
  );

  await BrowserTestUtils.closeWindow(win);
  await extension.unload();
});
