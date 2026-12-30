/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_times_come_from_the_localized_formatter() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.folders.search.hover-delay", 0]],
  });
  const hour = 60 * 60 * 1000;
  const tabs = [await addTabTo(gBrowser), await addTabTo(gBrowser)];
  tabs[0].updateLastAccessed(Date.now() - 3 * hour);
  tabs[1].updateLastAccessed(Date.now() - 8 * 24 * hour);
  const folder = await gZenFolders.createFolder(tabs, { label: "Work" });
  const popup = document.getElementById("zen-folder-tabs-popup");
  registerCleanupFunction(async () => {
    popup.hidePopup();
    await removeFolder(folder);
  });

  const collapsed = BrowserTestUtils.waitForEvent(window, "TabGroupCollapse");
  folder.collapsed = true;
  await collapsed;

  const shown = BrowserTestUtils.waitForEvent(popup, "popupshown");
  EventUtils.synthesizeMouseAtCenter(folder.labelElement, {
    type: "mousemove",
  });
  await shown;

  Assert.deepEqual(
    Array.from(
      popup.querySelectorAll(".tab-list-item-secondary-label"),
      label => label.textContent
    ),
    ["3 hours ago • Work", "last week • Work"],
    "The times are the ones Firefox would show"
  );
});
