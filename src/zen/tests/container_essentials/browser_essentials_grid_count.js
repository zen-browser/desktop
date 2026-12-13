/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

/**
 * The essentials grid picks its column count from how many tabs are in it, so
 * a drag has to be laid out for the count it is about to have rather than the
 * one it has.
 */
add_task(async function test_the_grid_counts_the_tab_being_dragged_in() {
  const tabs = [];
  for (let i = 0; i < 4; i++) {
    const tab = BrowserTestUtils.addTab(gBrowser, "about:blank", {
      skipAnimation: true,
    });
    gZenPinnedTabManager.addToEssentials(tab);
    tabs.push(tab);
  }
  const container = tabs[0].parentNode;
  registerCleanupFunction(async () => {
    for (const tab of tabs) {
      if (tab.isConnected) {
        await BrowserTestUtils.removeTab(tab);
      }
    }
  });

  gZenWorkspaces.updateTabsContainers({ target: container });
  Assert.equal(
    container.getAttribute("data-hack-type"),
    "2",
    "Four essentials lay out two to a row"
  );

  // What a drag from outside the essentials leaves in the grid while it is
  // held over it.
  const placeholder = document.createXULElement("vbox");
  placeholder.setAttribute("zen-drag-placeholder", "true");
  container.appendChild(placeholder);
  registerCleanupFunction(() => placeholder.remove());

  gZenWorkspaces.updateTabsContainers({ target: container });
  Assert.equal(
    container.getAttribute("data-hack-type"),
    "3",
    "A fifth one on its way in re-grids for five, not four"
  );

  placeholder.remove();
  gZenWorkspaces.updateTabsContainers({ target: container });
  Assert.equal(
    container.getAttribute("data-hack-type"),
    "2",
    "And back to four when the drag leaves without dropping"
  );
});
