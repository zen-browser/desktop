/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function reloadFromMenu(tab) {
  const win = tab.documentGlobal;
  const previous = win.TabContextMenu.contextTab;
  try {
    win.TabContextMenu.contextTab = tab;
    win.document.getElementById("context_reloadTab").doCommand();
  } finally {
    win.TabContextMenu.contextTab = previous;
  }
}

function documentId(tab) {
  return tab.linkedBrowser.browsingContext.currentWindowGlobal?.innerWindowId;
}

add_task(async function test_reloadSyncedEssential() {
  const url =
    getRootDirectory(gTestPath).replace(
      "chrome://mochitests/content",
      "https://example.com"
    ) + "file_essential_icon.html";

  await withNewSyncedWindow(async win => {
    await SimpleTest.promiseFocus(window);
    const tab = await BrowserTestUtils.openNewForegroundTab(gBrowser, url);
    try {
      await TestUtils.waitForCondition(
        () => tab.hasAttribute("image"),
        "The page has an icon"
      );
      gBrowser.pinTab(tab);
      gZenPinnedTabManager.addToEssentials(tab);
      const getCopy = () => gZenWindowSync.getItemFromWindow(win, tab.id);
      await TestUtils.waitForCondition(
        () => getCopy()?.hasAttribute("zen-essential"),
        "The Essential is mirrored in the second window"
      );
      const copy = getCopy();

      // Visit the Essential in both windows so the stand-in has a browser.
      await SimpleTest.promiseFocus(win);
      win.gBrowser.selectedTab = copy;
      await TestUtils.waitForCondition(
        () => copy.linkedBrowser.currentURI.spec === url,
        "The live page moves to the second window"
      );
      const other = await BrowserTestUtils.openNewForegroundTab(
        win.gBrowser,
        "https://example.com/"
      );
      await TestUtils.waitForCondition(
        () =>
          tab.linkedBrowser.currentURI.spec === url &&
          copy.linkedBrowser.currentURI.spec === "about:blank" &&
          copy.hasAttribute("image"),
        "The first window owns the page and the copy has its icon"
      );

      const icon = copy.getAttribute("image");
      for (let i = 0; i < 2; i++) {
        const before = documentId(tab);
        const blank = documentId(copy);
        reloadFromMenu(copy);
        await TestUtils.waitForCondition(
          () =>
            documentId(tab) &&
            documentId(copy) &&
            (documentId(tab) !== before || documentId(copy) !== blank) &&
            !tab.hasAttribute("busy") &&
            !copy.hasAttribute("busy"),
          "Reload finished"
        );
        Assert.notEqual(documentId(tab), before, "The live page reloaded");
        Assert.equal(documentId(copy), blank, "The stand-in did not reload");
        Assert.equal(copy.getAttribute("image"), icon, "The icon is unchanged");
      }
      Assert.equal(win.gBrowser.selectedTab, other, "Selection stayed put");
      Assert.equal(Services.focus.activeWindow, win, "Focus stayed put");
    } finally {
      BrowserTestUtils.removeTab(tab);
    }
  });
});

add_task(async function test_reloadInUnsyncedWindow() {
  const opened = BrowserTestUtils.waitForNewWindow();
  OpenBrowserWindow({ zenSyncedWindow: false });
  const win = await opened;
  try {
    await SimpleTest.promiseFocus(win);
    ok(!win.gZenWorkspaces.currentWindowIsSyncing, "Window opted out of sync");
    const selected = win.gBrowser.selectedTab;
    const tab = win.gBrowser.addTrustedTab("https://example.com/", {
      inBackground: true,
    });
    await BrowserTestUtils.browserLoaded(tab.linkedBrowser);
    const before = documentId(tab);
    reloadFromMenu(tab);
    await TestUtils.waitForCondition(
      () => documentId(tab) && documentId(tab) !== before,
      "The background tab reloads locally"
    );
    Assert.equal(win.gBrowser.selectedTab, selected, "Selection stayed put");
    Assert.equal(Services.focus.activeWindow, win, "Focus stayed put");
  } finally {
    await BrowserTestUtils.closeWindow(win);
  }
});
