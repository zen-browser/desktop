/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function waitForLibrary(open) {
  const lib = document.querySelector("zen-library");
  const Library = customElements.get("zen-library");
  return TestUtils.waitForCondition(
    () =>
      !lib.hasAttribute("transitioning") &&
      (open
        ? Library.libraryProgress === 1 && !lib.hidden
        : Library.libraryProgress === 0 && lib.hidden),
    `library settles ${open ? "open" : "closed"}`
  );
}

async function useCollapsedLayout(rightSide) {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.sidebar-expanded", false],
      ["zen.tabs.vertical.right-side", rightSide],
    ],
  });
  const root = document.documentElement;
  await TestUtils.waitForCondition(
    () =>
      root.getAttribute("zen-sidebar-expanded") !== "true" &&
      (root.getAttribute("zen-right-side") === "true") === rightSide,
    "the collapsed sidebar layout is applied"
  );
}

// The top toolbar reaches over the collapsed sidebar, so the library has to
// push it further than the web content to keep it out of its way.
async function checkToolbarBesideLibrary(rightSide) {
  await useCollapsedLayout(rightSide);
  const Library = customElements.get("zen-library");
  const navBar = document.getElementById("nav-bar");

  Library.toggle();
  await waitForLibrary(true);
  const library = document.querySelector("zen-library").getBoundingClientRect();
  const toolbar = navBar.getBoundingClientRect();
  if (rightSide) {
    Assert.lessOrEqual(
      Math.round(toolbar.right),
      Math.round(library.left),
      "the top toolbar ends where the library on the right starts"
    );
  } else {
    Assert.greaterOrEqual(
      Math.round(toolbar.left),
      Math.round(library.right),
      "the top toolbar starts where the library on the left ends"
    );
  }

  Library.toggle();
  await waitForLibrary(false);
  ok(!navBar.style.transform, "the top toolbar is back in place");
  await SpecialPowers.popPrefEnv();
}

add_task(async function test_toolbar_beside_library_on_the_left() {
  await checkToolbarBesideLibrary(false);
});

add_task(async function test_toolbar_beside_library_on_the_right() {
  await checkToolbarBesideLibrary(true);
});
