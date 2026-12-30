/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_folder_search_releases_rows_on_close() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.folders.search.enabled", true],
      ["zen.folders.search.hover-delay", 0],
    ],
  });
  const tab = BrowserTestUtils.addTab(gBrowser, "about:blank");
  const folder = await gZenFolders.createFolder([tab], {
    renameFolder: false,
  });
  const popup = document.getElementById("zen-folder-tabs-popup");
  const list = document.getElementById("zen-folder-tabs-list");
  const label = folder.querySelector(".tab-group-label-container");

  async function showResults() {
    const shown = BrowserTestUtils.waitForEvent(popup, "popupshown");
    gURLBar.blur();
    label.dispatchEvent(new MouseEvent("mouseenter"));
    await shown;
  }

  try {
    folder.collapsed = true;
    await showResults();
    Assert.equal(list.childElementCount, 1, "The folder tab is listed");

    const hidden = BrowserTestUtils.waitForEvent(popup, "popuphidden");
    popup.hidePopup();
    await hidden;
    Assert.equal(list.childElementCount, 0, "Closing removes the result rows");
    Assert.equal(tab.group, folder, "The tab stays in its folder");

    await showResults();
    Assert.equal(list.childElementCount, 1, "Reopening rebuilds the list");
    list.firstElementChild.click();
    Assert.equal(gBrowser.selectedTab, tab, "The rebuilt row selects the tab");
  } finally {
    popup.hidePopup();
    await removeFolder(folder);
    await SpecialPowers.popPrefEnv();
  }
});
