/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_workspace_wallpaper() {
  const original = gZenWorkspaces.activeWorkspace;
  await gZenWorkspaces.createAndSaveWorkspace("Wallpaper test");
  const uuid = gZenWorkspaces.activeWorkspace;
  isnot(uuid, original, "Use a temporary workspace");
  if (uuid === original) {
    return;
  }

  const path = PathUtils.join(PathUtils.tempDir, "zen-" + uuid + ".gif");
  const gif = Uint8Array.from(
    atob("R0lGODlhAQABAIAAAP8AAAAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=="),
    char => char.charCodeAt(0)
  );
  try {
    await IOUtils.write(path, gif);
    const win = await openSettingsWindow(() => ZenSettings.open("appearance"));
    const field = name => win.document.getElementById("zen-wallpaper-" + name);
    for (const area of ["main", "sidebar"]) {
      await gZenThemePicker.setWallpaperPath(uuid, area, path);
      is(field(area + "-mode").value, "image", "Image mode is selected");
      ok(!field(area + "-options").hidden, "Customization is available");
      gZenThemePicker.setWallpaperStyle(uuid, area, { opacity: 35 });
    }
    const opacity = field("sidebar-opacity");
    opacity.value = "42";
    opacity.dispatchEvent(new win.Event("input"));
    const layer = document.querySelector(
      "#zen-toolbar-background .zen-workspace-wallpaper"
    );
    is(layer.style.opacity, "0.42", "Dragging previews the change");
    opacity.dispatchEvent(new win.Event("change"));
    is(
      gZenThemePicker.getWallpaperStyle(uuid, "sidebar").opacity,
      42,
      "Releasing the slider saves the new value"
    );
    is(
      gZenThemePicker.getWallpaperStyle(uuid, "main").opacity,
      35,
      "The other area is unchanged"
    );
    field("sidebar-reset").click();
    is(opacity.value, "50", "Reset restores default opacity");
    await Assert.rejects(
      gZenThemePicker.setWallpaperPath(
        uuid,
        "main",
        "https://example.org/a.gif"
      ),
      /Invalid local wallpaper path/,
      "Reject remote URLs"
    );
    gZenThemePicker.handlePanelCommand({
      target: document.getElementById("zen-wallpaper-remove"),
    });
    is(field("main-mode").value, "color", "Settings reflect theme removal");
    ok(field("main-options").hidden, "Main options are hidden");
    is(field("sidebar-mode").value, "image", "Sidebar is independent");

    await IOUtils.remove(path);
    win.dispatchEvent(new win.Event("activate"));
    await TestUtils.waitForCondition(
      () => !field("sidebar-error").hidden,
      "Missing file shows a warning"
    );
    await IOUtils.write(path, gif);
    win.dispatchEvent(new win.Event("activate"));
    await TestUtils.waitForCondition(
      () => field("sidebar-error").hidden && !field("sidebar-options").hidden,
      "Restoring the file clears the warning"
    );
  } finally {
    await closeSettingsWindows();
    await IOUtils.remove(path, { ignoreAbsent: true });
    await gZenWorkspaces.removeWorkspace(uuid);
  }
  for (const name of ["wallpaper", "use-image", "wallpaper-style"]) {
    for (const area of ["", "sidebar."]) {
      ok(
        !Services.prefs.prefHasUserValue(
          "zen.theme." + name + "." + area + uuid
        ),
        "Deleted workspace does not retain " + area + name
      );
    }
  }
});
