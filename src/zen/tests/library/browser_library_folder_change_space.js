/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const Library = customElements.get("zen-library");

const REFRESH_SETTLE_MS = 400;

function cardOf(section, uuid) {
  return section.querySelector(`.zen-library-space[data-uuid="${uuid}"]`);
}

function copyOf(card, folder) {
  return card.querySelector(`#${CSS.escape(folder.id)}-copy`);
}

add_task(async function test_folder_moved_to_another_space_leaves_its_card() {
  // See browser_library_spaces_refresh.js (gh-16192).
  ignoreAllUncaughtExceptions();
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.library.enabled", true],
      ["zen.library.last-tab", "history"],
    ],
  });
  await gZenWorkspaces.promiseInitialized;
  const first = gZenWorkspaces.activeWorkspace;
  const second = await gZenWorkspaces.createAndSaveWorkspace(
    "Folder target",
    undefined,
    true
  );
  if (gZenWorkspaces.activeWorkspace != first) {
    await gZenWorkspaces.changeWorkspace(
      gZenWorkspaces.getWorkspaceFromId(first)
    );
  }

  const tab = BrowserTestUtils.addTab(gBrowser, "data:text/html,tab1", {
    skipAnimation: true,
  });
  const folder = await gZenFolders.createFolder([tab]);

  Library.toggle("spaces");
  const library = document.querySelector("zen-library");
  await TestUtils.waitForCondition(
    () =>
      Library.libraryProgress === 1 && !library.hasAttribute("transitioning"),
    "the library settles open"
  );
  const section = document.querySelector("zen-library-spaces-section");
  await section.updateComplete;
  const card = await TestUtils.waitForCondition(
    () => cardOf(section, first),
    "the space in view has a card"
  );
  await TestUtils.waitForCondition(
    () => copyOf(card, folder),
    "the card shows the folder"
  );

  gZenFolders.changeFolderToSpace(folder, second.uuid);
  /* eslint-disable mozilla/no-arbitrary-setTimeout */
  await new Promise(resolve => setTimeout(resolve, REFRESH_SETTLE_MS));
  /* eslint-enable mozilla/no-arbitrary-setTimeout */

  Assert.equal(
    folder.getAttribute("zen-workspace-id"),
    second.uuid,
    "the folder is in the other space"
  );
  Assert.ok(
    !copyOf(card, folder),
    "the card of the space the folder left no longer shows it"
  );
  await TestUtils.waitForCondition(() => {
    const newCard = cardOf(section, second.uuid);
    return (
      gZenWorkspaces.activeWorkspace == second.uuid &&
      newCard &&
      copyOf(newCard, folder)
    );
  }, "the card of the space the folder went to shows it");

  Library.toggle();
  await TestUtils.waitForCondition(
    () => !Library.isLibraryOpen && Library.libraryProgress === 0,
    "the library settles closed"
  );
  library.activeTab = "history";
  await library.updateComplete;

  const removed = BrowserTestUtils.waitForEvent(folder, "TabGroupRemoved");
  folder.delete();
  await removed;
  await gZenWorkspaces.changeWorkspace(
    gZenWorkspaces.getWorkspaceFromId(first)
  );
  await gZenWorkspaces.removeWorkspace(second.uuid);
  await SpecialPowers.popPrefEnv();
});
