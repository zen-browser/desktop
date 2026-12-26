/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const BEFOREUNLOAD_URL =
  "https://example.com/document-builder.sjs?html=" +
  encodeURI("<script>onbeforeunload = () => true;</script>");

add_task(async function test_staying_on_a_page_keeps_its_space() {
  await SpecialPowers.pushPrefEnv({
    set: [["dom.require_user_interaction_for_beforeunload", false]],
  });
  await gZenWorkspaces.promiseInitialized;
  const originalSpace = gZenWorkspaces.activeWorkspace;
  const { uuid } = await gZenWorkspaces.createAndSaveWorkspace("Unsaved work");
  const otherTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  const unsavedTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    BEFOREUNLOAD_URL
  );

  let prompt = BrowserTestUtils.promiseAlertDialogOpen("cancel");
  await Promise.all([prompt, gZenWorkspaces.removeWorkspace(uuid)]);
  Assert.ok(unsavedTab.isConnected, "The page the user stayed on has its tab");
  Assert.ok(otherTab.isConnected, "The other tab of the space is kept too");
  Assert.ok(
    gZenWorkspaces.getWorkspaceFromId(uuid),
    "The space is kept with its tabs"
  );
  Assert.equal(gZenWorkspaces.activeWorkspace, uuid, "The space stays active");

  prompt = BrowserTestUtils.promiseAlertDialogOpen("accept");
  await Promise.all([prompt, gZenWorkspaces.removeWorkspace(uuid)]);
  Assert.ok(!unsavedTab.isConnected, "Leaving the page closes its tab");
  Assert.ok(!otherTab.isConnected, "The other tab is closed too");
  Assert.ok(
    !gZenWorkspaces.getWorkspaceFromId(uuid),
    "Leaving the page deletes the space"
  );
  Assert.equal(
    gZenWorkspaces.activeWorkspace,
    originalSpace,
    "The remaining space is shown"
  );
  await SpecialPowers.popPrefEnv();
});
