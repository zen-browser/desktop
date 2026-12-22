/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

async function openMoveTabMenu(tab) {
  TabContextMenu.contextTab = tab;
  gZenPinnedTabManager.updatePinnedTabContextMenu(tab);
  const menu = document.getElementById("moveTabOptionsMenu");
  menu.dispatchEvent(new Event("popupshowing"));
  await document.l10n.translateFragment(menu);
  return menu;
}

function closeMoveTabMenu() {
  document
    .getElementById("moveTabOptionsMenu")
    .dispatchEvent(new Event("popuphidden"));
}

function labelsOf(popup, until) {
  const rows = [];
  for (const item of popup.children) {
    if (item.id == until) {
      break;
    }
    if (!item.hidden) {
      rows.push(item.localName == "menuseparator" ? "---" : item.label);
    }
  }
  return rows;
}

function spaceMenu(menu, name) {
  return Array.from(menu.children).find(
    item => item.localName == "menu" && item.label.endsWith(name)
  );
}

add_task(async function test_Move_Tab_Menu_Tree() {
  const home = gZenWorkspaces.getActiveWorkspace();
  const work = await gZenWorkspaces.createAndSaveWorkspace(
    "Work",
    undefined,
    true
  );
  const fillers = [1, 2, 3].map(() =>
    BrowserTestUtils.addTab(gBrowser, "data:text/html,filler", {
      skipAnimation: true,
    })
  );
  const parent = await gZenFolders.createFolder([fillers[0]], {
    renameFolder: false,
    label: "Parent",
  });
  const child = await gZenFolders.createFolder([fillers[1]], {
    renameFolder: false,
    label: "Child",
  });
  parent.tabs[0].after(child);
  const remote = await gZenFolders.createFolder([fillers[2]], {
    renameFolder: false,
    label: "Remote",
    workspaceId: work.uuid,
  });
  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,moving", {
    skipAnimation: true,
  });

  ok(
    !document.getElementById("context_zenMoveToFolder"),
    "The Move to Folder menu is gone"
  );
  ok(
    !document.getElementById("context_zen-add-domain-to-routing"),
    "The Space Routing entry is gone"
  );
  ok(
    !document.getElementById("zen-context-menu-new-folder"),
    "New Folder is no longer a top level entry"
  );

  let menu = await openMoveTabMenu(tab);
  const top = labelsOf(menu, "context_moveToStart");
  Assert.equal(top[0], "Default Profile", "The profile heads its spaces");
  Assert.equal(top[1], "Essentials", "Then its Essentials entry");
  ok(top[2].endsWith(home.name), "Then each of its spaces");
  ok(top[3].endsWith("Work"));
  Assert.equal(top[4], "---");
  Assert.equal(top.length, 5);
  Assert.equal(
    menu.children[1].id,
    "context_zen-add-essential",
    "The Essentials entry lives in the Move Tab menu"
  );

  const homePopup = spaceMenu(menu, home.name).menupopup;
  Assert.deepEqual(
    labelsOf(homePopup),
    [
      "Pinned",
      "Unpinned",
      "---",
      "Parent",
      "\u2003\u2002Child",
      "---",
      "New Folder",
    ],
    "A space lists its sections, then its folders by depth, then New Folder"
  );
  const [pinnedItem, unpinnedItem, , parentItem, childItem] =
    homePopup.children;
  Assert.equal(
    parentItem.getAttribute("image"),
    "chrome://browser/skin/zen-icons/folder.svg",
    "A top level folder carries the folder icon"
  );
  ok(!childItem.hasAttribute("image"), "A subfolder is only indented");
  ok(unpinnedItem.disabled, "An unpinned tab is already in Unpinned");
  ok(!pinnedItem.disabled);
  Assert.deepEqual(
    labelsOf(spaceMenu(menu, "Work").menupopup),
    ["Pinned", "Unpinned", "---", "Remote", "---", "New Folder"],
    "Another space lists its own folders"
  );

  childItem.doCommand();
  Assert.equal(tab.group, child, "Picking a folder moves the tab into it");
  closeMoveTabMenu();

  menu = await openMoveTabMenu(tab);
  let popup = spaceMenu(menu, home.name).menupopup;
  ok(popup.children[4].disabled, "The tab's own folder can't be picked");
  popup.children[0].doCommand();
  ok(tab.pinned && !tab.group, "Pinned takes the tab out of its folder");
  closeMoveTabMenu();

  menu = await openMoveTabMenu(tab);
  popup = spaceMenu(menu, home.name).menupopup;
  ok(popup.children[0].disabled, "A pinned tab is already in Pinned");
  popup.children[1].doCommand();
  ok(!tab.pinned, "Unpinned unpins the tab");
  closeMoveTabMenu();

  Assert.equal(
    labelsOf(menu, "context_moveToStart").length,
    1,
    "Closing the menu leaves only the Essentials entry"
  );

  const separateEssentials = gZenWorkspaces.containerSpecificEssentials;
  gZenWorkspaces.containerSpecificEssentials = true;
  const personal = await gZenWorkspaces.createAndSaveWorkspace(
    "Personal",
    undefined,
    true,
    1
  );
  menu = await openMoveTabMenu(tab);
  const rows = labelsOf(menu, "context_moveToStart");
  Assert.equal(
    rows.filter(label => label == "Essentials").length,
    2,
    "Every profile shows its Essentials entry, even with no Essentials yet"
  );
  const otherEssentials = Array.from(menu.children).find(
    item => item.label == "Essentials" && item.id != "context_zen-add-essential"
  );
  ok(otherEssentials.disabled, "Another profile's Essentials can't be picked");
  closeMoveTabMenu();
  await gZenWorkspaces.removeWorkspace(personal.uuid);
  gZenWorkspaces.containerSpecificEssentials = separateEssentials;

  for (const folder of [child, parent, remote]) {
    await folder.delete();
    await TestUtils.waitForCondition(() => !folder.isConnected);
  }
  BrowserTestUtils.removeTab(tab);
  await gZenWorkspaces.removeWorkspace(work.uuid);
});
