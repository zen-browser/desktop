/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { downloadIconUrl } = ChromeUtils.importESModule(
  "moz-src:///zen/library/ZenLibraryUtils.sys.mjs"
);

add_task(function test_executable_download_icon() {
  const path = "C:\\Downloads\\Sam's installer #1.EXE";
  const download = {
    target: { path, exists: true },
    succeeded: true,
    endTime: 1,
  };
  const generic = `moz-icon://${path}?size=32&state=normal`;

  if (AppConstants.platform === "win") {
    const icon = downloadIconUrl(download);
    Assert.equal(
      icon,
      "moz-icon:file:///C:/Downloads/Sam%27s%20installer%20%231.EXE#download-1?size=32",
      "A completed executable uses its file URI, safe for the widget's CSS"
    );
  } else {
    Assert.equal(downloadIconUrl(download), generic);
  }

  download.deleted = true;
  Assert.equal(downloadIconUrl(download), generic, "The file was deleted");
  download.deleted = false;
  download.target.exists = false;
  Assert.equal(downloadIconUrl(download), generic, "The file is missing");
  download.target.exists = true;
  download.succeeded = false;
  Assert.equal(downloadIconUrl(download), `moz-icon://${path}?size=32`);
});

add_task(async function test_replaced_executable_icon() {
  if (AppConstants.platform !== "win") {
    return;
  }

  const path = await IOUtils.createUniqueFile(PathUtils.tempDir, "setup.exe");
  registerCleanupFunction(() => IOUtils.remove(path));
  const target = { path, exists: true };
  const canvas = document.createElementNS(
    "http://www.w3.org/1999/xhtml",
    "canvas"
  );
  canvas.width = canvas.height = 32;
  const context = canvas.getContext("2d");

  async function pixels(url) {
    const image = new Image();
    image.src = url;
    await image.decode();
    context.clearRect(0, 0, 32, 32);
    context.drawImage(image, 0, 0, 32, 32);
    return canvas.toDataURL();
  }

  // Use the browser's own executable as a fixture without running it.
  await IOUtils.copy(Services.dirsvc.get("XREExeF", Ci.nsIFile).path, path);
  const first = await pixels(
    downloadIconUrl({ target, succeeded: true, endTime: 1 })
  );
  const generic = await pixels("moz-icon://.exe?size=32");
  Assert.notEqual(first, generic, "The browser has an embedded icon");

  await IOUtils.write(path, new Uint8Array());
  const second = await pixels(
    downloadIconUrl({ target, succeeded: true, endTime: 2 })
  );
  Assert.equal(
    second,
    generic,
    "A replacement without an icon loses the old logo"
  );
});

add_task(function test_other_download_icons() {
  for (const path of [
    "C:\\Downloads\\setup.exe.zip",
    "\\\\server\\share\\app.exe",
  ]) {
    Assert.equal(
      downloadIconUrl({ target: { path, exists: true }, succeeded: true }),
      `moz-icon://${path}?size=32&state=normal`,
      "Other file types and network paths keep the file type icon"
    );
  }
  Assert.equal(downloadIconUrl({ target: {} }), "moz-icon://.unknown?size=32");
});
