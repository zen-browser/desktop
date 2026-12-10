/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_little_window_does_not_inherit_sidebar() {
  await SidebarController.show("viewBookmarksSidebar");
  ok(SidebarController.isOpen, "The sidebar is open in the main window");

  const win = await openLittleWindowWithPage();
  await win.SidebarController.promiseInitialized;
  ok(!win.SidebarController.isOpen, "The little window has no sidebar open");

  await BrowserTestUtils.closeWindow(win);
  SidebarController.hide();
});
