/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function workspaceIcon(uuid) {
  return document.querySelector(
    `#zen-workspaces-button toolbarbutton[zen-workspace-id="${uuid}"]`
  );
}

function centerOf(element) {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    rect,
  };
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.sidebar-expanded", true],
      ["zen.workspaces.dnd-merge-delay", 20],
    ],
  });
  await TestUtils.waitForCondition(
    () => document.documentElement.hasAttribute("zen-sidebar-expanded"),
    "The sidebar is expanded"
  );
  registerCleanupFunction(() => SpecialPowers.popPrefEnv());
});

add_task(async function test_dragDropMergesAfterDwell() {
  await gZenWorkspaces.promiseInitialized;
  const target = await gZenWorkspaces.createAndSaveWorkspace("Drop Target");
  const source = await gZenWorkspaces.createAndSaveWorkspace("Drop Source");
  const calls = [];
  const originalRequest = gZenWorkspaces.requestSpaceMerge;
  gZenWorkspaces.requestSpaceMerge = async (sourceUuid, targetUuid) => {
    calls.push({ sourceUuid, targetUuid });
    return false;
  };
  try {
    const sourceButton = workspaceIcon(source.uuid);
    const targetButton = workspaceIcon(target.uuid);
    Assert.ok(sourceButton, "The source space icon exists");
    Assert.ok(targetButton, "The target space icon exists");
    const sourceCenter = centerOf(sourceButton);
    const targetCenter = centerOf(targetButton);

    EventUtils.synthesizeMouseAtPoint(
      sourceCenter.x,
      sourceCenter.y,
      { type: "mousedown", button: 0 },
      window
    );
    EventUtils.synthesizeMouseAtPoint(
      targetCenter.x,
      targetCenter.y,
      { type: "mousemove" },
      window
    );
    await TestUtils.waitForCondition(
      () => targetButton.hasAttribute("drag-merge-target"),
      "Holding over the target arms merge mode"
    );
    const hint = document.getElementById("zen-workspace-merge-hint");
    Assert.ok(hint && !hint.hidden, "The merge hint is shown");
    await TestUtils.waitForCondition(
      () =>
        hint.textContent.includes("Drop Target") &&
        hint.textContent.includes("release to confirm"),
      "The merge hint names the target and how to confirm"
    );
    Assert.ok(
      !targetButton.hasAttribute("tooltiptext"),
      "The native workspace tooltip is suppressed while dragging"
    );
    const hintRect = hint.getBoundingClientRect();
    Assert.greaterOrEqual(
      hintRect.left,
      0,
      "The merge hint stays inside the left edge of the window"
    );
    Assert.lessOrEqual(
      hintRect.right,
      window.innerWidth,
      "The merge hint stays inside the right edge of the window"
    );
    Assert.equal(
      sourceButton.getAttribute("dragged"),
      "true",
      "The source stays dragged in merge mode"
    );
    Assert.equal(
      sourceButton.parentElement,
      document.getElementById("zen-workspaces-button"),
      "The source icon is restored to the icon list"
    );

    EventUtils.synthesizeMouseAtPoint(
      targetCenter.x,
      targetCenter.y,
      { type: "mouseup", button: 0 },
      window
    );
    await TestUtils.waitForCondition(
      () => calls.length === 1,
      "Releasing in merge mode requests a merge"
    );
    Assert.deepEqual(
      calls[0],
      { sourceUuid: source.uuid, targetUuid: target.uuid },
      "The dragged space is merged into the target space"
    );
    Assert.equal(
      targetButton.getAttribute("tooltiptext"),
      "Drop Target",
      "The native workspace tooltip is restored after the drag"
    );
  } finally {
    gZenWorkspaces.requestSpaceMerge = originalRequest;
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});

add_task(async function test_dragDropEscapeCancelsMerge() {
  await gZenWorkspaces.promiseInitialized;
  const target = await gZenWorkspaces.createAndSaveWorkspace("Cancel Target");
  const source = await gZenWorkspaces.createAndSaveWorkspace("Cancel Source");
  const calls = [];
  const originalRequest = gZenWorkspaces.requestSpaceMerge;
  gZenWorkspaces.requestSpaceMerge = async (...args) => {
    calls.push(args);
    return false;
  };
  try {
    const sourceButton = workspaceIcon(source.uuid);
    const targetButton = workspaceIcon(target.uuid);
    const sourceCenter = centerOf(sourceButton);
    const targetCenter = centerOf(targetButton);

    EventUtils.synthesizeMouseAtPoint(
      sourceCenter.x,
      sourceCenter.y,
      { type: "mousedown", button: 0 },
      window
    );
    EventUtils.synthesizeMouseAtPoint(
      targetCenter.x,
      targetCenter.y,
      { type: "mousemove" },
      window
    );
    await TestUtils.waitForCondition(
      () => targetButton.hasAttribute("drag-merge-target"),
      "Holding over the target arms merge mode"
    );
    EventUtils.synthesizeKey("VK_ESCAPE", {}, window);
    Assert.ok(
      !targetButton.hasAttribute("drag-merge-target"),
      "Escape clears the merge highlight"
    );
    Assert.ok(
      document.getElementById("zen-workspace-merge-hint")?.hidden,
      "Escape hides the merge hint"
    );
    Assert.equal(
      sourceButton.hasAttribute("dragged"),
      false,
      "Escape ends the drag"
    );
    EventUtils.synthesizeMouseAtPoint(
      targetCenter.x,
      targetCenter.y,
      { type: "mouseup", button: 0 },
      window
    );
    Assert.equal(calls.length, 0, "Cancelled drag does not request a merge");
  } finally {
    gZenWorkspaces.requestSpaceMerge = originalRequest;
    for (const id of [source.uuid, target.uuid]) {
      if (gZenWorkspaces.getWorkspaceFromId(id)) {
        await gZenWorkspaces.removeWorkspace(id);
      }
    }
  }
});
