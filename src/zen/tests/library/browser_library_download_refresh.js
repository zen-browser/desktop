/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { Downloads } = ChromeUtils.importESModule(
  "resource://gre/modules/Downloads.sys.mjs"
);

add_task(async function test_library_refreshes_downloads_on_open() {
  const Library = customElements.get("zen-library");
  const previousTab = Library.getInstance().activeTab;
  const button = document.getElementById("zen-library-button");
  const list = await Downloads.getList(Downloads.PUBLIC);
  const target = await IOUtils.createUniqueFile(PathUtils.tempDir, "notes.txt");
  const download = await Downloads.createDownload({
    source: "data:text/plain,notes",
    target,
  });
  registerCleanupFunction(async () => {
    button.dispatchEvent(new MouseEvent("mouseleave"));
    Library.close();
    await list.remove(download);
    await IOUtils.remove(target, { ignoreAbsent: true });
    await TestUtils.waitForCondition(() => Library.libraryProgress === 0);
    Library.getInstance().activeTab = previousTab;
  });
  await list.add(download);
  await download.start();

  const entries = document.querySelectorAll(
    ".zen-library-download-list-download"
  );
  let entry;
  await TestUtils.waitForCondition(() => {
    entry = [...entries].find(item => item.download === download);
    return entry?.hasAttribute("show-in-folder");
  }, "the preview offers to show the downloaded file");

  await IOUtils.remove(target);
  button.dispatchEvent(new MouseEvent("mouseenter"));
  await TestUtils.waitForCondition(
    () => !entry.hasAttribute("show-in-folder"),
    "opening the preview drops the folder action for the missing file"
  );
  button.dispatchEvent(new MouseEvent("mouseleave"));

  Library.toggle("downloads");
  let row;
  await TestUtils.waitForCondition(() => {
    const rows = document.querySelectorAll(
      "zen-library-downloads-section .zen-library-row"
    );
    row = [...rows].find(
      item =>
        item.querySelector(".zen-library-row-title").textContent ===
        PathUtils.filename(target)
    );
    return Library.libraryProgress === 1 && row?.hasAttribute("missing");
  }, "Downloads marks the file as missing");
  Library.close();
  await TestUtils.waitForCondition(() => Library.libraryProgress === 0);

  await IOUtils.writeUTF8(target, "notes");
  Library.toggle("downloads");
  await TestUtils.waitForCondition(
    () =>
      Library.libraryProgress === 1 &&
      row.isConnected &&
      !row.hasAttribute("missing"),
    "reopening Downloads finds the restored file in the retained row"
  );
  Assert.ok(entry.hasAttribute("show-in-folder"), "the preview updates too");
});
