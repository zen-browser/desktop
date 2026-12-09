/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// When a page can't move between synced windows, it should stay where it is
// and move on the next focus or tab switch, not leave a window stuck behind
// the placeholder of a page it doesn't have.

const TEST_URL = "https://example.com/";

function hasPlaceholder(aBrowser) {
  return !!aBrowser.parentNode?.querySelector(".zen-pseudo-browser-image");
}

function showsPage(aTab) {
  const browser = aTab.linkedBrowser;
  return (
    !!aTab._zenContentsVisible &&
    browser.currentURI.spec === TEST_URL &&
    !browser.hasAttribute("zen-pseudo-hidden") &&
    !hasPlaceholder(browser)
  );
}

async function selectInWindow(aWindow, aTab) {
  await SimpleTest.promiseFocus(aWindow);
  aWindow.gBrowser.selectedTab = aTab;
}

async function showPageInMainWindow(aTab) {
  // Give the first load longer than the default five seconds, as starting a
  // new content process can take a while on a busy machine.
  await TestUtils.waitForCondition(
    () =>
      aTab.linkedBrowser.currentURI.spec === TEST_URL &&
      !aTab.hasAttribute("busy"),
    "The test page has loaded",
    100,
    300
  );
  await selectInWindow(window, aTab);
  await TestUtils.waitForCondition(
    () => showsPage(aTab),
    "The main window shows the test page"
  );
}

// Makes every swap into aWindow get refused, like Firefox does for browsers
// it can't swap. Returns a function that undoes it and says how many swaps
// were refused.
function refuseSwapsInto(aWindow) {
  let refused = 0;
  aWindow.gBrowser.swapBrowsersAndCloseOther = () => {
    refused++;
    return false;
  };
  return {
    get refused() {
      return refused;
    },
    restore() {
      delete aWindow.gBrowser.swapBrowsersAndCloseOther;
    },
  };
}

add_task(async function test_failedSnapshotDoesNotStopSwaps() {
  await withNewTabAndWindow(async (newTab, win) => {
    const otherTab = gZenWindowSync.getItemFromWindow(win, newTab.id);
    await showPageInMainWindow(newTab);

    const mainBrowser = newTab.linkedBrowser;
    mainBrowser.drawSnapshot = () =>
      Promise.reject(new Error("Snapshot failed for the test"));
    try {
      await selectInWindow(win, otherTab);
      await TestUtils.waitForCondition(
        () => showsPage(otherTab),
        "The page moves to the other window without a placeholder"
      );
    } finally {
      delete mainBrowser.drawSnapshot;
    }
    Assert.ok(
      !newTab._zenContentsVisible,
      "The main window no longer has the page"
    );
    await TestUtils.waitForCondition(
      () => mainBrowser.hasAttribute("zen-pseudo-hidden"),
      "The main window hides its browser"
    );

    await SimpleTest.promiseFocus(window);
    await TestUtils.waitForCondition(
      () => showsPage(newTab),
      "Swaps still run after a failed snapshot"
    );
    Assert.ok(
      !otherTab._zenContentsVisible,
      "The other window gave the page back"
    );
  });
});

add_task(async function test_refusedSwapLeavesPageInPlace() {
  await withNewTabAndWindow(async (newTab, win) => {
    const otherTab = gZenWindowSync.getItemFromWindow(win, newTab.id);
    await showPageInMainWindow(newTab);
    const mainKey = newTab.linkedBrowser.permanentKey;
    const otherKey = otherTab.linkedBrowser.permanentKey;

    const swaps = refuseSwapsInto(win);
    try {
      await selectInWindow(win, otherTab);
      await TestUtils.waitForCondition(
        () => swaps.refused > 0,
        "The other window tried to take the page"
      );
    } finally {
      swaps.restore();
    }

    Assert.ok(showsPage(newTab), "The main window still shows the page");
    Assert.ok(
      !otherTab._zenContentsVisible,
      "The other window doesn't claim a page it didn't get"
    );
    Assert.equal(
      newTab.linkedBrowser.permanentKey,
      mainKey,
      "The main tab keeps its permanent key"
    );
    Assert.equal(
      otherTab.linkedBrowser.permanentKey,
      otherKey,
      "The other tab keeps its permanent key"
    );

    await SimpleTest.promiseFocus(window);
    await SimpleTest.promiseFocus(win);
    await TestUtils.waitForCondition(
      () => showsPage(otherTab),
      "The page moves on the next focus"
    );
    Assert.ok(
      !newTab._zenContentsVisible,
      "The main window no longer has the page"
    );
  });
});

add_task(async function test_refusedHandOverIsRetried() {
  await withNewTabAndWindow(async (newTab, win) => {
    const otherTab = gZenWindowSync.getItemFromWindow(win, newTab.id);
    await showPageInMainWindow(newTab);

    // Have the tab selected in both windows, with the page in the main one.
    await selectInWindow(win, otherTab);
    await TestUtils.waitForCondition(
      () => showsPage(otherTab),
      "The page moves to the other window"
    );
    await SimpleTest.promiseFocus(window);
    await TestUtils.waitForCondition(
      () => showsPage(newTab),
      "The page comes back to the main window"
    );

    // Switching away hands the page to the other window, where the tab is
    // still selected. Make that hand over fail.
    const anotherTab = gBrowser.addTrustedTab("about:blank", {
      inBackground: true,
    });
    const swaps = refuseSwapsInto(win);
    try {
      gBrowser.selectedTab = anotherTab;
      await TestUtils.waitForCondition(
        () => swaps.refused > 0,
        "The main window tried to hand the page over"
      );
    } finally {
      swaps.restore();
    }

    Assert.ok(
      newTab._zenContentsVisible,
      "The main window keeps the page it couldn't hand over"
    );
    Assert.ok(
      !otherTab._zenContentsVisible,
      "The other window doesn't claim a page it didn't get"
    );
    Assert.equal(
      newTab.linkedBrowser.currentURI.spec,
      TEST_URL,
      "The page wasn't replaced with a blank one"
    );

    await SimpleTest.promiseFocus(win);
    await TestUtils.waitForCondition(
      () => showsPage(otherTab),
      "Focusing the other window brings the page over"
    );

    const anotherTabClosing = BrowserTestUtils.waitForTabClosing(anotherTab);
    BrowserTestUtils.removeTab(anotherTab);
    await anotherTabClosing;
  });
});
