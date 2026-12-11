/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// On mousedown the content handler records the geometry of the clicked element
// so a later Glance can animate out of it. When the clicked node and the event
// target are the same element, that geometry must be read only once.

const PAGE = httpURL("mousedown_geometry.html");

// Counts getBoundingClientRect() calls made on the clicked element while the
// mousedown is handled. `sel` is the element that receives the event and
// `watched` the one whose geometry reads we count.
function countGeometryReads(browser, sel, watched) {
  return SpecialPowers.spawn(browser, [sel, watched], (clicked, counted) => {
    const target = content.document.querySelector(clicked);
    const element = content.document.querySelector(counted);
    let reads = 0;
    const original = element.getBoundingClientRect;
    element.getBoundingClientRect = function () {
      reads++;
      return original.call(this);
    };
    target.dispatchEvent(
      new content.MouseEvent("mousedown", {
        bubbles: true,
        composed: true,
        button: 0,
        clientX: 5,
        clientY: 5,
      }),
    );
    delete element.getBoundingClientRect;
    return reads;
  });
}

add_setup(async function () {
  const tab = await BrowserTestUtils.openNewForegroundTab(gBrowser, PAGE);
  registerCleanupFunction(async () => {
    await BrowserTestUtils.removeTab(tab);
  });
});

add_task(async function test_geometry_read_once_for_same_target() {
  Assert.equal(
    await countGeometryReads(
      gBrowser.selectedBrowser,
      "#plain-button",
      "#plain-button",
    ),
    1,
    "The geometry of a plain button should be read once",
  );
});

add_task(async function test_geometry_read_once_for_link() {
  Assert.equal(
    await countGeometryReads(
      gBrowser.selectedBrowser,
      "#plain-link",
      "#plain-link",
    ),
    1,
    "The geometry of a plain link should be read once",
  );
});

add_task(async function test_geometry_read_for_nested_target() {
  Assert.equal(
    await countGeometryReads(
      gBrowser.selectedBrowser,
      "#nested-child",
      "#nested-link",
    ),
    1,
    "The anchor geometry should be read when the event comes from a nested child",
  );
  Assert.equal(
    await countGeometryReads(
      gBrowser.selectedBrowser,
      "#nested-child",
      "#nested-child",
    ),
    1,
    "The nested target geometry should be read as well",
  );
});
