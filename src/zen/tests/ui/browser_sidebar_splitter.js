/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const inheritedWidth = () =>
  gNavToolbox.style.getPropertyValue("--zen-sidebar-width");

add_task(async function test_inherited_width_settles_when_the_drag_ends() {
  const splitter = document.getElementById("zen-sidebar-splitter");
  const initialWidth = gNavToolbox.style.width;
  registerCleanupFunction(() => {
    gNavToolbox.style.width = initialWidth;
    gNavToolbox.style.setProperty("--zen-sidebar-width", initialWidth);
    gNavToolbox.setAttribute("width", initialWidth);
  });

  const { left, width } = splitter.getBoundingClientRect();
  const x = left + width / 2;
  const y = window.innerHeight / 2;
  const mouse = (type, offset = 0) =>
    EventUtils.synthesizeMouseAtPoint(x + offset, y, { type, button: 0 });

  mouse("mousemove");
  mouse("mousedown");
  mouse("mousemove", 40);
  await TestUtils.waitForCondition(
    () => gNavToolbox.style.width !== initialWidth,
    "The sidebar follows the pointer"
  );
  is(
    inheritedWidth(),
    initialWidth,
    "Dragging doesn't change what every tab inherits"
  );

  mouse("mouseup", 40);
  await TestUtils.waitForCondition(
    () => !splitter.hasAttribute("zen-resizing"),
    "The drag ends"
  );
  is(inheritedWidth(), gNavToolbox.style.width, "The width settles");
  is(gNavToolbox.getAttribute("width"), inheritedWidth(), "The width is saved");
});
