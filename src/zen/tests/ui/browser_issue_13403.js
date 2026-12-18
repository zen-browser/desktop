/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_narrow_window_toolbar_buttons() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.tabs.vertical.right-side", false],
      ["zen.view.compact.enable-at-startup", false],
    ],
  });
  const win = await BrowserTestUtils.openNewBrowserWindow({ private: true });
  try {
    await win.gZenStartup.promiseInitialized;
    win.gURLBar.blur();
    win.gBrowser.selectedBrowser.focus();
    const doc = win.document;
    async function checkButtons(width) {
      win.resizeTo(width + win.outerWidth - win.innerWidth, win.outerHeight);
      await TestUtils.waitForCondition(
        () =>
          Math.abs(win.innerWidth - width) <= 1 &&
          doc.getElementById("nav-bar").hasAttribute("overflowing"),
        `The toolbar overflows at ${width}px`
      );
      for (const id of ["PanelUI-menu-button", "nav-bar-overflow-button"]) {
        const button = doc.getElementById(id);
        await TestUtils.waitForCondition(() => {
          const rect = button.getBoundingClientRect();
          const hit = doc.elementFromPoint(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2
          );
          return rect.width > 0 && button.contains(hit);
        }, `The address bar leaves ${id} clickable at ${width}px`);
      }
      Assert.greater(
        win.gURLBar.getBoundingClientRect().width,
        0,
        "The address bar is still visible"
      );
    }

    await checkButtons(570);

    const sidebar = win.gNavToolbox;
    sidebar.removeAttribute("persist");
    sidebar.style.width = "305px";
    sidebar.style.setProperty("--zen-sidebar-width", "305px");
    await checkButtons(620);
    Assert.less(
      sidebar.getBoundingClientRect().width,
      305,
      "The wide sidebar makes room for the address bar"
    );
    win.gURLBar.select();
    await TestUtils.waitForCondition(
      () =>
        win.gURLBar.focused &&
        win.gURLBar.inputField.getBoundingClientRect().width > 0,
      "The address bar can still be edited"
    );
    win.gURLBar.blur();
    win.gBrowser.selectedBrowser.focus();

    // Dragging outwards at the limit can't make the sidebar any wider.
    const splitter = doc.getElementById("zen-sidebar-splitter");
    EventUtils.synthesizeMouseAtCenter(splitter, { type: "mousedown" }, win);
    try {
      EventUtils.synthesizeMouse(splitter, 50, 20, { type: "mousemove" }, win);
      await TestUtils.waitForCondition(
        () => sidebar.style.width !== "305px",
        "The splitter received the drag"
      );
    } finally {
      EventUtils.synthesizeMouse(splitter, 50, 20, { type: "mouseup" }, win);
    }

    win.resizeTo(1000, win.outerHeight);
    await TestUtils.waitForCondition(
      () => sidebar.getBoundingClientRect().width === 305,
      "The sidebar returns to its configured width"
    );
  } finally {
    await BrowserTestUtils.closeWindow(win);
    await SpecialPowers.popPrefEnv();
  }
});
