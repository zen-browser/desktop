/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { ZenUrlbarResultsLearner, zenUrlbarResultsLearner } =
  ChromeUtils.importESModule("resource:///modules/ZenUBResultsLearner.sys.mjs");

ChromeUtils.defineESModuleGetters(this, {
  UrlbarShared: "chrome://browser/content/urlbar/UrlbarShared.mjs",
  UrlbarTestUtils: "resource://testing-common/UrlbarTestUtils.sys.mjs",
});

const DAY = 24 * 60 * 60 * 1000;

let learnerFiles = 0;
async function newLearner() {
  const path = PathUtils.join(
    PathUtils.tempDir,
    `zen-learner-test-${Date.now()}-${learnerFiles++}.json`
  );
  registerCleanupFunction(() => IOUtils.remove(path, { ignoreAbsent: true }));
  const learner = new ZenUrlbarResultsLearner(path);
  await learner.load();
  return { learner, path };
}

add_task(async function test_ranking_follows_the_typed_input() {
  const { learner } = await newLearner();
  const now = Date.now();
  learner.record("cmd_settings", "set", now);
  learner.record("cmd_split", "sp", now);
  learner.record("cmd_split", "sp", now);

  Assert.equal(learner.rank("cmd_unknown", "set", now).score, 0);
  Assert.equal(
    learner.rank("cmd_split", "set", now).score,
    0,
    "A pick made for another input does not count"
  );
  Assert.greater(
    learner.rank("cmd_split", "sp", now).score,
    learner.rank("cmd_settings", "se", now).score,
    "More picks rank higher"
  );
  Assert.greater(
    learner.rank("cmd_settings", "", now).score,
    0,
    "Every pick counts for an empty query"
  );

  Assert.ok(learner.rank("cmd_settings", "set", now).habitual);
  Assert.ok(
    learner.rank("cmd_settings", "settings", now).habitual,
    "Typing past the remembered input keeps the habit"
  );
  Assert.ok(
    !learner.rank("cmd_settings", "s", now).habitual,
    "Typing less than the remembered input orders without taking over"
  );
  Assert.greater(learner.rank("cmd_settings", "s", now).score, 0);
});

add_task(async function test_picks_decay() {
  const { learner } = await newLearner();
  const now = Date.now();
  learner.record("cmd_settings", "set", now);

  const fresh = learner.rank("cmd_settings", "set", now);
  const month = learner.rank("cmd_settings", "set", now + 30 * DAY);
  const old = learner.rank("cmd_settings", "set", now + 90 * DAY);
  Assert.equal(fresh.score, 1);
  Assert.equal(month.score, 0.5, "A pick halves in thirty days");
  Assert.ok(month.habitual);
  Assert.ok(!old.habitual, "An old habit stops taking the first slot");

  learner.record("cmd_settings", "set", now + 30 * DAY);
  Assert.equal(
    learner.rank("cmd_settings", "set", now + 30 * DAY).score,
    1.5,
    "A new pick adds to what is left of the old ones"
  );

  learner.record("cmd_settings", "other", now + 400 * DAY);
  Assert.equal(
    learner.rank("cmd_settings", "set", now + 400 * DAY).score,
    0,
    "Forgotten inputs are dropped on the next pick"
  );
});

add_task(async function test_picks_persist() {
  const { learner, path } = await newLearner();
  learner.record("cmd_settings", "Set ");
  await learner.finalize();

  const reloaded = new ZenUrlbarResultsLearner(path);
  await reloaded.load();
  Assert.ok(reloaded.rank("cmd_settings", "set").habitual);
});

add_task(async function test_habitual_command_takes_the_first_slot() {
  UrlbarTestUtils.init(this);
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    value: "copy current",
  });
  let first = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
  Assert.notEqual(
    first.result.source,
    UrlbarShared.RESULT_SOURCE.ZEN_ACTIONS,
    "A command never picked does not take the first slot"
  );
  await UrlbarTestUtils.promisePopupClose(window);

  await zenUrlbarResultsLearner.load();
  zenUrlbarResultsLearner.record("cmd_zenCopyCurrentURL", "copy current");
  await UrlbarTestUtils.promiseAutocompleteResultPopup({
    window,
    value: "copy current",
  });
  first = await UrlbarTestUtils.getDetailsOfResultAt(window, 0);
  Assert.equal(first.result.source, UrlbarShared.RESULT_SOURCE.ZEN_ACTIONS);
  Assert.equal(first.result.commandId, "cmd_zenCopyCurrentURL");
  Assert.ok(first.result.heuristic);
  await UrlbarTestUtils.promisePopupClose(window);
});
