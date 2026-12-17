/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { ZenSessionStore } = ChromeUtils.importESModule(
  "resource:///modules/zen/ZenSessionManager.sys.mjs"
);

add_task(async function test_little_window_open_in_space() {
  ZenSessionStore.saveState(JSON.parse(SessionStore.getBrowserState()), true);
  const win = await openLittleWindowWithPage();

  const { active } = ZenLittleWindow.getSpaces();
  ok(active, "There is a space to open the page in");
  await TestUtils.waitForCondition(
    () =>
      win.document
        .getElementById("zen-little-window-open-label")
        .textContent.includes(active.name),
    "The button names the space the page will open in"
  );

  const tabCount = gBrowser.tabs.length;
  const closed = BrowserTestUtils.windowClosed(win);
  const target = await win.gZenLittleWindow.openInSpace();
  await closed;

  is(target, window, "The page moved to the window with spaces");
  is(gBrowser.tabs.length, tabCount + 1, "The window gained a tab");
  is(
    gBrowser.selectedBrowser.currentURI.spec,
    TEST_URL,
    "The moved page is selected"
  );
  is(
    gBrowser.selectedTab.getAttribute("zen-workspace-id"),
    active.uuid,
    "The page is in the active space"
  );

  BrowserTestUtils.removeTab(gBrowser.selectedTab);
});

add_task(async function test_little_window_uses_last_focused_space() {
  const originalTabs = new Set(gBrowser.tabs);
  const first = gZenWorkspaces.getActiveWorkspace();
  const second = await gZenWorkspaces.createAndSaveWorkspace(
    "Other",
    undefined,
    true,
    2
  );
  let otherWindow;
  let win;
  try {
    ZenSessionStore.saveState(JSON.parse(SessionStore.getBrowserState()), true);
    otherWindow = await BrowserTestUtils.openNewBrowserWindow();
    await otherWindow.gZenStartup.promiseInitialized;
    await otherWindow.gZenWorkspaces.changeWorkspaceWithID(second.uuid);
    await SimpleTest.promiseFocus(window);
    is(
      gZenWorkspaces.activeWorkspace,
      first.uuid,
      "This window kept its space"
    );
    is(
      otherWindow.gZenWorkspaces.activeWorkspace,
      second.uuid,
      "The other window switched spaces last"
    );

    win = await openLittleWindowWithPage({ fromAnotherApplication: true });
    const label = win.document.getElementById("zen-little-window-open-label");
    await TestUtils.waitForCondition(
      () => label.textContent,
      "The button label is ready"
    );
    is(
      label.querySelector('[data-l10n-name="space"]')?.textContent,
      first.name,
      "The button names the space of the last focused window"
    );
    is(
      win.gBrowser.selectedTab.userContextId,
      first.containerTabId,
      "The page loaded in the first space's container"
    );
    const popup = win.document.getElementById("zen-little-window-spaces-popup");
    popup.dispatchEvent(new win.Event("popupshowing"));
    is(
      popup.querySelector('[checked="true"]')?.getAttribute("zen-workspace-id"),
      first.uuid,
      "The space picker agrees with the button"
    );

    const closed = BrowserTestUtils.windowClosed(win);
    EventUtils.synthesizeMouseAtCenter(
      win.document.getElementById("zen-little-window-open-button"),
      {},
      win
    );
    await closed;
    const tab = gBrowser.selectedTab;
    is(
      tab.linkedBrowser.currentURI.spec,
      TEST_URL,
      "The last focused window received the page"
    );
    is(
      tab.getAttribute("zen-workspace-id"),
      first.uuid,
      "The page arrived in the space named by the button"
    );
    is(tab.userContextId, first.containerTabId, "The tab kept its container");
  } finally {
    if (win && !win.closed) {
      await BrowserTestUtils.closeWindow(win);
    }
    if (otherWindow && !otherWindow.closed) {
      await otherWindow.gZenWorkspaces.changeWorkspaceWithID(first.uuid);
      await BrowserTestUtils.closeWindow(otherWindow);
    }
    await gZenWorkspaces.removeWorkspace(second.uuid);
    for (const tab of [...gBrowser.tabs]) {
      if (!originalTabs.has(tab)) {
        gBrowser.removeTab(tab, { animate: false, skipSessionStore: true });
      }
    }
  }
});

add_task(async function test_little_window_open_in_space_shortcut() {
  const win = await openLittleWindowWithPage();
  const tabCount = gBrowser.tabs.length;
  const closed = BrowserTestUtils.windowClosed(win);
  EventUtils.synthesizeKey("o", { accelKey: true }, win);
  await closed;
  is(gBrowser.tabs.length, tabCount + 1, "The shortcut moved the page");

  BrowserTestUtils.removeTab(gBrowser.selectedTab);
});
