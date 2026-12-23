/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const inheritedProperties = () =>
  [...gNavToolbox.style]
    .filter(name => name.startsWith("--"))
    .map(name => `${name}: ${gNavToolbox.style.getPropertyValue(name)}`)
    .join("; ");

add_task(async function test_dragging_only_changes_the_toolbox_width() {
  const splitter = document.getElementById("zen-sidebar-splitter");
  const initialWidth = gNavToolbox.style.width;
  const initialProperties = inheritedProperties();
  registerCleanupFunction(() => {
    gNavToolbox.style.width = initialWidth;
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
    inheritedProperties(),
    initialProperties,
    "Dragging doesn't change anything every tab inherits"
  );

  mouse("mouseup", 40);
  await TestUtils.waitForCondition(
    () => !splitter.hasAttribute("zen-resizing"),
    "The drag ends"
  );
  is(
    gNavToolbox.getAttribute("width"),
    gNavToolbox.style.width,
    "The width is saved"
  );
});

add_task(async function test_hidden_essentials_match_the_visible_ones() {
  const visible = gZenWorkspaces.getCurrentEssentialsContainer();
  const hidden = gZenWorkspaces.getEssentialsSection(1);
  registerCleanupFunction(() => hidden.remove());

  is(getComputedStyle(hidden).visibility, "hidden", "The section is hidden");
  is(
    hidden.getBoundingClientRect().width,
    visible.getBoundingClientRect().width,
    "Hidden essentials wrap the same way as the visible ones"
  );
});
