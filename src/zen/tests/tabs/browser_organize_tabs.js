/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const SITE_A = "https://example.com/";
const SITE_A_SUBDOMAIN = "https://test1.example.com/";
const SITE_B = "https://example.org/";
const SITE_C = "https://example.net/";

add_setup(async function () {
  await gZenWorkspaces.promiseInitialized;
});

async function withSpaceOfTabs(urls, taskFn) {
  const space = await gZenWorkspaces.createAndSaveWorkspace("Organize");
  await gZenWorkspaces.changeWorkspace(space);
  const tabs = [];
  for (const url of urls) {
    tabs.push(await addTabTo(gBrowser, url));
  }
  try {
    await taskFn(tabs);
  } finally {
    for (const tab of tabs) {
      if (tab.isConnected) {
        BrowserTestUtils.removeTab(tab);
      }
    }
    await gZenWorkspaces.removeWorkspace(space.uuid);
  }
}

function order() {
  return gZenWorkspaces.activeWorkspaceElement.tabsContainer.querySelectorAll(
    ".tabbrowser-tab:not([zen-empty-tab])"
  );
}

add_task(async function test_button_follows_the_pref() {
  const button = () =>
    gZenWorkspaces.activeWorkspaceElement.querySelector(
      ".zen-workspace-organize-tabs-button"
    );
  is(getComputedStyle(button()).display, "none", "Hidden by default");
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.show-organize-tabs-button", true]],
  });
  await TestUtils.waitForCondition(
    () => getComputedStyle(button()).display !== "none",
    "Shown by the pref"
  );

  await withSpaceOfTabs([SITE_A, SITE_A], async ([first]) => {
    button().doCommand();
    is(first.group?.label, "example.com", "The button organizes the space");
  });
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_groups_sites_with_several_tabs() {
  await withSpaceOfTabs(
    [SITE_A, SITE_B, SITE_C, SITE_A_SUBDOMAIN, SITE_B, "about:robots"],
    async ([a1, b1, c, a2, b2, about]) => {
      gZenTabOrganizer.organize();

      is(a1.group?.label, "example.com", "Named after the site");
      is(a2.group, a1.group, "Subdomains belong to their site");
      is(b1.group?.label, "example.org", "The other site has its own group");
      is(b2.group, b1.group, "with both of its tabs");
      isnot(a1.group.id, b1.group.id, "The groups have different ids");
      ok(!c.group, "A tab alone on its site stays loose");
      ok(!about.group, "A page that is not on the web stays loose");
      ok(
        [a1, a2, b1, b2].every(tab => !tab.pinned),
        "Organizing pins nothing"
      );
      ok(
        c.compareDocumentPosition(a1.group) & Node.DOCUMENT_POSITION_FOLLOWING,
        "Loose tabs come before the groups"
      );
    }
  );
});

add_task(async function test_joins_an_existing_group() {
  await withSpaceOfTabs([SITE_A, SITE_A], async ([a1]) => {
    gZenTabOrganizer.organize();
    const { group } = a1;
    group.label = "Renamed";

    const late = await addTabTo(gBrowser, SITE_A);
    gZenTabOrganizer.organize();
    is(late.group, group, "A single tab joins the group of its site");
    is(group.label, "Renamed", "which keeps the name it was given");
    BrowserTestUtils.removeTab(late);
  });
});

add_task(async function test_leaves_pinned_tabs_and_folders_alone() {
  await withSpaceOfTabs(
    [SITE_A, SITE_A, SITE_A, SITE_A],
    async ([pinned, inFolder, loose1, loose2]) => {
      gBrowser.pinTab(pinned);
      const folder = await gZenFolders.createFolder([inFolder], {
        renameFolder: false,
        label: "folder",
      });
      gZenTabOrganizer.organize();
      ok(!pinned.group, "The pinned tab was not moved");
      is(inFolder.group, folder, "The folder kept its tab");
      is(loose1.group?.tabs.length, 2, "Only the loose tabs were grouped");
      is(loose1.group, loose2.group, "together");
      await folder.delete();
    }
  );
});

add_task(async function test_undo_restores_the_order() {
  await withSpaceOfTabs(
    [SITE_A, SITE_B, SITE_C, SITE_A, SITE_B],
    async tabs => {
      const before = [...order()];
      gZenTabOrganizer.organize();
      ok(tabs[0].group, "Organized");

      gZenTabOrganizer.undo();
      Assert.deepEqual(
        [...order()].map(tab => before.indexOf(tab)),
        [...before.keys()],
        "Every tab is back in its place"
      );
      ok(
        tabs.every(tab => !tab.group),
        "and in no group"
      );
    }
  );
});

add_task(async function test_folded_group_stays_folded() {
  await withSpaceOfTabs([SITE_A, SITE_A], async ([a1]) => {
    gZenTabOrganizer.organize();
    const { group } = a1;
    group.collapsed = true;

    const late = await addTabTo(gBrowser, SITE_A);
    group.addTabs([late]);
    ok(group.collapsed, "A tab joining a folded group does not open it");
    BrowserTestUtils.removeTab(late);
  });
});

add_task(async function test_right_click_edits_the_group() {
  await withSpaceOfTabs([SITE_A, SITE_A], async ([a1, a2]) => {
    gZenTabOrganizer.organize();
    const { panel } = gBrowser.tabGroupMenu;
    const shown = BrowserTestUtils.waitForEvent(panel, "popupshown");
    EventUtils.synthesizeMouseAtCenter(a1.group.labelElement, {
      type: "contextmenu",
      button: 2,
    });
    await shown;
    is(gBrowser.tabGroupMenu.activeGroup, a1.group, "Editing this group");

    const hidden = BrowserTestUtils.waitForEvent(panel, "popuphidden");
    document.getElementById("tabGroupEditor_ungroupTabs").click();
    await hidden;
    ok(!a1.group && !a2.group, "Ungroup takes the tabs out of the group");
    ok(a1.isConnected && a2.isConnected, "without closing them");
  });
});
