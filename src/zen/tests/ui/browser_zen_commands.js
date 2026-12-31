/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

ChromeUtils.defineESModuleGetters(this, {
  sinon: "resource://testing-common/Sinon.sys.mjs",
});

let sandbox;

add_setup(function () {
  sandbox = sinon.createSandbox();
  registerCleanupFunction(() => sandbox.restore());
});

function runCommand(id) {
  const command = document.getElementById(id);
  ok(command, `<command id="${id}"> exists`);
  command.doCommand();
}

add_task(function test_table_commands() {
  const forward = sandbox.stub(gZenWorkspaces, "changeWorkspaceShortcut");
  runCommand("cmd_zenWorkspaceForward");
  sinon.assert.calledOnce(forward);
  Assert.deepEqual(forward.firstCall.args, [], "Forward takes no argument");

  runCommand("cmd_zenWorkspaceBackward");
  sinon.assert.calledTwice(forward);
  Assert.deepEqual(forward.secondCall.args, [-1], "Backward passes -1");

  const toggle = sandbox.stub(gZenCompactModeManager, "toggle");
  runCommand("cmd_zenCompactModeToggle");
  sinon.assert.calledOnce(toggle);
  Assert.deepEqual(toggle.firstCall.args, [], "Toggle takes no argument");

  const split = sandbox.stub(gZenViewSplitter, "toggleShortcut");
  runCommand("cmd_zenSplitViewVertical");
  sinon.assert.calledOnce(split);
  Assert.deepEqual(split.firstCall.args, ["vsep"], "Split passes its kind");

  sandbox.restore();
});

add_task(function test_space_switch_commands() {
  const switchTo = sandbox.stub(gZenWorkspaces, "shortcutSwitchTo");
  runCommand("cmd_zenWorkspaceSwitch1");
  runCommand("cmd_zenWorkspaceSwitch10");
  sinon.assert.calledTwice(switchTo);
  Assert.deepEqual(switchTo.firstCall.args, [0], "Switch 1 is index 0");
  Assert.deepEqual(switchTo.secondCall.args, [9], "Switch 10 is index 9");
  sandbox.restore();
});

add_task(function test_expand_expands_a_glance() {
  const expand = sandbox.stub(gZenGlanceManager, "fullyOpenGlance");
  runCommand("cmd_zenExpand");
  sinon.assert.calledOnce(expand);
  sandbox.restore();
});

add_task(function test_glance_fallback() {
  const glance = sandbox.stub(gZenGlanceManager, "handleMainCommandSet");
  runCommand("cmd_zenGlanceClose");
  sinon.assert.calledOnce(glance);
  is(
    glance.firstCall.args[0]?.target?.id,
    "cmd_zenGlanceClose",
    "Glance commands fall through with the command event"
  );
  sandbox.restore();
});

add_task(async function test_toolbar_layout_toggle() {
  const SINGLE_PREF = "zen.view.use-single-toolbar";
  const EXPANDED_PREF = "zen.view.sidebar-expanded";
  const waitForSingleToolbar = (expected, message) =>
    TestUtils.waitForCondition(
      () =>
        document.documentElement.hasAttribute("zen-single-toolbar") == expected,
      message
    );
  await SpecialPowers.pushPrefEnv({
    set: [
      [SINGLE_PREF, true],
      [EXPANDED_PREF, true],
    ],
  });
  await waitForSingleToolbar(true, "the window to start with a single toolbar");

  runCommand("cmd_zenToggleToolbarLayout");
  ok(!Services.prefs.getBoolPref(SINGLE_PREF), "Toggling saves the layout");
  await waitForSingleToolbar(false, "the window to use multiple toolbars");

  runCommand("cmd_zenToggleToolbarLayout");
  ok(Services.prefs.getBoolPref(SINGLE_PREF), "Toggling again saves it back");
  await waitForSingleToolbar(true, "the window to return to a single toolbar");

  Services.prefs.setBoolPref(EXPANDED_PREF, false);
  await waitForSingleToolbar(false, "the collapsed sidebar to take over");
  runCommand("cmd_zenToggleToolbarLayout");
  ok(
    Services.prefs.getBoolPref(EXPANDED_PREF),
    "Toggling from a collapsed sidebar expands it"
  );
  await waitForSingleToolbar(true, "the single toolbar to come back");

  await SpecialPowers.popPrefEnv();
});
