/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_link_in_glance_on_collapsed_folder_tab() {
  const originalTab = gBrowser.selectedTab;
  const parentTab = BrowserTestUtils.addTab(gBrowser, "https://example.com/");
  await BrowserTestUtils.browserLoaded(parentTab.linkedBrowser);
  const siblingTab = BrowserTestUtils.addTab(gBrowser, "https://example.com/");
  const folder = await gZenFolders.createFolder([parentTab, siblingTab], {
    renameFolder: false,
  });
  gBrowser.selectedTab = parentTab;
  folder.collapsed = true;

  await openGlanceOnTab(async glanceTab => {
    const tabOpened = BrowserTestUtils.waitForNewTab(gBrowser, null, true);
    await SpecialPowers.spawn(glanceTab.linkedBrowser, [], () => {
      const link = content.document.createElement("a");
      link.href = "https://example.org/";
      link.target = "_blank";
      link.textContent = "link";
      content.document.body.appendChild(link);
      link.click();
    });
    const linkTab = await tabOpened;
    ok(!linkTab.pinned, "The link opens in a normal tab");
    ok(!linkTab.group, "The link's tab is not inside the folder");
    ok(
      !gZenWorkspaces.pinnedTabsContainer.contains(linkTab),
      "The link's tab is outside the pinned section"
    );
    BrowserTestUtils.removeTab(linkTab);
  });

  gBrowser.selectedTab = originalTab;
  const removed = TestUtils.waitForCondition(() => !folder.isConnected);
  folder.delete();
  await removed;
});
