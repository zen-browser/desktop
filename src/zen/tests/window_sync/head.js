/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

let gBaselineTabs = null;

add_setup(function () {
  gBaselineTabs = new Set(gBrowser.tabs);
});

registerCleanupFunction(function () {
  for (const tab of gBrowser.tabs.filter(t => !gBaselineTabs.has(t))) {
    if (tab.isConnected) {
      BrowserTestUtils.removeTab(tab);
    }
  }
});

async function withNewSyncedWindow(action) {
  await gZenWorkspaces.promiseInitialized;
  const win = await BrowserTestUtils.openNewBrowserWindow();
  await win.gZenWorkspaces.promiseInitialized;
  try {
    await action(win);
  } finally {
    await BrowserTestUtils.closeWindow(win);
  }
}

async function runSyncAction(action, callback, type) {
  await new Promise((resolve, reject) => {
    window.gZenWindowSync.addSyncHandler(async function handler(aEvent) {
      if (aEvent.type === type) {
        window.gZenWindowSync.removeSyncHandler(handler);
        try {
          await callback(aEvent);
          resolve();
        } catch (e) {
          reject(e);
        }
      }
    });
    action();
  });
}

function getTabState(tab) {
  return JSON.parse(SessionStore.getTabState(tab));
}

async function withNewTabAndWindow(action) {
  let newTab = null;
  await withNewSyncedWindow(async win => {
    await runSyncAction(
      () => {
        newTab = gBrowser.addTrustedTab("https://example.com/", {
          inBackground: true,
        });
      },
      async aEvent => {
        Assert.equal(aEvent.type, "TabOpen", "Event type should be TabOpen");
        await TestUtils.waitForCondition(
          () => gZenWindowSync.getItemFromWindow(win, newTab.id),
          "the opened tab is mirrored into the synced window"
        );
        await action(newTab, win);
      },
      "TabOpen"
    );
  });
  let portalTabClosing = BrowserTestUtils.waitForTabClosing(newTab);
  BrowserTestUtils.removeTab(newTab);
  await portalTabClosing;
}

async function openMirroredTabs(win, count) {
  info(`Opening ${count} tabs`);
  const tabs = [];
  for (let i = 1; i <= count; i++) {
    const tab = gBrowser.addTrustedTab(`data:text/plain,sync${i}`, {
      inBackground: true,
    });
    await TestUtils.waitForCondition(
      () => gZenWindowSync.getItemFromWindow(win, tab.id),
      `tab ${i} is mirrored into the synced window`
    );
    tabs.push(tab);
  }
  return tabs;
}

async function splitAndWaitForMirror(win, tabs, type) {
  info(`Splitting the tabs (${type})`);
  gZenViewSplitter.splitTabs(tabs, type, 0);
  const groupId = tabs[0].group.id;
  await TestUtils.waitForCondition(
    () =>
      win.gZenViewSplitter._data.some(
        g => g.groupId === groupId && g.tabs.length === tabs.length
      ),
    "the split is mirrored into the synced window"
  );
  return win.gZenViewSplitter._data.find(g => g.groupId === groupId);
}

function visualIds(splitData, win) {
  const leaves = [];
  const walk = node => {
    if (node.children) {
      node.children.forEach(walk);
    } else {
      leaves.push(node.tab.id);
    }
  };
  walk(splitData.layoutTree);
  return leaves;
}
