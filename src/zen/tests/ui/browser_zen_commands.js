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

add_task(function test_expand_ejects_a_split_pane_without_a_glance() {
  const eject = sandbox.stub(gZenViewSplitter, "ejectSelectedPane");
  const expand = sandbox.stub(gZenGlanceManager, "fullyOpenGlance");

  eject.returns(true);
  runCommand("cmd_zenExpand");
  sinon.assert.calledOnce(eject);
  sinon.assert.notCalled(expand);

  eject.returns(false);
  runCommand("cmd_zenExpand");
  sinon.assert.calledTwice(eject);
  sinon.assert.calledOnce(expand);
  sandbox.restore();
});

add_task(function test_expand_expands_a_glance_in_front_of_a_split() {
  const eject = sandbox.stub(gZenViewSplitter, "ejectSelectedPane");
  const expand = sandbox.stub(gZenGlanceManager, "fullyOpenGlance");
  const tab = gBrowser.selectedTab;
  tab.setAttribute("zen-glance-tab", "true");
  try {
    runCommand("cmd_zenExpand");
  } finally {
    tab.removeAttribute("zen-glance-tab");
  }
  sinon.assert.notCalled(eject);
  sinon.assert.calledOnce(expand);
  sandbox.restore();
});

add_task(function test_expand_in_a_little_window_does_not_eject() {
  const eject = sandbox.stub(gZenViewSplitter, "ejectSelectedPane");
  const openInSpace = sandbox.stub();
  window.gZenLittleWindow = { openInSpace };
  try {
    runCommand("cmd_zenExpand");
  } finally {
    delete window.gZenLittleWindow;
  }
  sinon.assert.calledOnce(openInSpace);
  sinon.assert.notCalled(eject);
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
