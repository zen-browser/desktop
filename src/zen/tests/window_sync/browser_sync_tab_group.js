/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function test_TabGroupIsMirrored() {
  await withNewSyncedWindow(async win => {
    const copyOf = item => gZenWindowSync.getItemFromWindow(win, item.id);
    const tabs = ["https://example.com/", "https://example.com/?2"].map(url =>
      gBrowser.addTrustedTab(url, { inBackground: true })
    );
    await TestUtils.waitForCondition(
      () => tabs.every(tab => tab.id && copyOf(tab)),
      "The tabs are mirrored"
    );

    const group = gBrowser.addTabGroup(tabs, {
      label: "example.com",
      color: "green",
      insertBefore: tabs[0],
    });
    await TestUtils.waitForCondition(
      () => copyOf(group)?.tabs.length === 2,
      "The other window groups its copies of the tabs"
    );
    const copy = copyOf(group);
    is(copy.label, "example.com", "The copy has the name");
    is(copy.color, "green", "and the color");
    Assert.deepEqual(
      copy.tabs.map(tab => tab.id),
      group.tabs.map(tab => tab.id),
      "and the same tabs in the same order"
    );

    const copies = tabs.map(copyOf);
    group.ungroupTabs();
    await TestUtils.waitForCondition(
      () => !copyOf(group) && copies.every(tab => !tab.group),
      "Ungrouping reaches the other window"
    );
    ok(
      copies.every(tab => tab.isConnected && !tab.closing),
      "without closing its tabs"
    );
  });
});
