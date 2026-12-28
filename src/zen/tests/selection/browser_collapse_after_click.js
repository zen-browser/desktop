/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { PromiseTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/PromiseTestUtils.sys.mjs"
);
PromiseTestUtils.allowMatchingRejectionsGlobally(/menu-bookmark-tab/);

const PREF = "zen.selection.collapse-after-click";

// The gap above "other" keeps it clear of browser UI shown near selected text.
const PAGE = `data:text/html,<!DOCTYPE html><meta charset="utf-8">
  <style>body { font: 20px monospace } p, div { margin: 20px }</style>
  <p id="text">quick brown fox jumps</p>
  <p id="other" style="margin-top: 150px">other words here</p>
  <p><a id="link" href="%23target">quick brown link</a></p>
  <p><button id="button">button</button></p>
  <div id="editable" contenteditable>quick brown editor</div>
  <textarea id="textarea" cols="30">quick brown field</textarea>`;

/**
 * Selects the contents of aSelect, clicks the start of aClick and returns what
 * was selected at each event and once everything has settled.
 */
async function selectAndClick(
  browser,
  { select = "text", click = select, during = "", options = {} } = {}
) {
  await SpecialPowers.spawn(
    browser,
    [select, click, during],
    (selectId, clickId, action) => {
      const doc = content.document;
      const target = doc.getElementById(selectId);
      const isField = target.localName == "textarea";
      const selected = () =>
        isField
          ? target.value.substring(target.selectionStart, target.selectionEnd)
          : content.getSelection().toString();
      if (isField) {
        target.focus();
        target.select();
      } else {
        content.getSelection().selectAllChildren(target);
      }
      const log = (content.wrappedJSObject.testLog = Cu.cloneInto({}, content));
      content.testSelected = selected;
      const clicked = doc.getElementById(clickId);
      for (const type of ["mousedown", "mouseup", "click"]) {
        clicked.addEventListener(
          type,
          event => {
            log[type] = selected();
            if (action == `prevent-${type}`) {
              event.preventDefault();
            }
            if (type != "click") {
              return;
            }
            if (action == "select-other") {
              content
                .getSelection()
                .selectAllChildren(doc.getElementById("other"));
            } else if (action == "remove") {
              clicked.remove();
            } else if (action == "empty") {
              clicked.textContent = "";
            } else if (action == "focus-field") {
              doc.getElementById("textarea").focus();
            }
          },
          { once: true }
        );
      }
    }
  );

  await BrowserTestUtils.synthesizeMouse(`#${click}`, 15, 12, options, browser);

  return SpecialPowers.spawn(browser, [], async () => {
    await new Promise(resolve =>
      content.requestAnimationFrame(() => content.setTimeout(resolve, 0))
    );
    const {
      mousedown,
      mouseup,
      click: atClick,
    } = content.wrappedJSObject.testLog;
    return {
      mousedown,
      mouseup,
      click: atClick,
      settled: content.testSelected(),
      focused: content.document.activeElement.id,
      hash: content.location.hash,
    };
  });
}

function withPage(task) {
  return BrowserTestUtils.withNewTab(PAGE, task);
}

add_task(async function test_selection_survives_until_click() {
  await withPage(async browser => {
    const result = await selectAndClick(browser);
    is(result.mouseup, "quick brown fox jumps", "Selected at mouseup");
    is(result.click, "quick brown fox jumps", "Still selected at click");
    is(result.settled, "", "Collapsed once the click is over");
  });
});

add_task(async function test_pref_off_keeps_old_order() {
  await SpecialPowers.pushPrefEnv({ set: [[PREF, false]] });
  await withPage(async browser => {
    const result = await selectAndClick(browser);
    is(result.mouseup, "quick brown fox jumps", "Selected at mouseup");
    is(result.click, "", "Already collapsed at click");
    is(result.settled, "", "Collapsed afterwards");
  });
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_click_outside_selection() {
  await withPage(async browser => {
    const result = await selectAndClick(browser, { click: "other" });
    is(result.mousedown, "quick brown fox jumps", "Selected at mousedown");
    is(result.click, "", "A click elsewhere collapses before click, as before");
  });
});

add_task(async function test_link_and_button_are_unchanged() {
  for (const args of [
    { select: "link" },
    { click: "link" },
    { click: "button" },
  ]) {
    const label = JSON.stringify(args);
    const results = [];
    for (const enabled of [true, false]) {
      await SpecialPowers.pushPrefEnv({ set: [[PREF, enabled]] });
      await withPage(async browser => {
        results.push(await selectAndClick(browser, args));
      });
      await SpecialPowers.popPrefEnv();
    }
    isnot(results[0].click, undefined, `${label}: got the click`);
    is(
      results[0].hash,
      args.click == "button" ? "" : "#target",
      `${label}: only links navigate`
    );
    Assert.deepEqual(results[0], results[1], `${label}: same with pref off`);
  }
});

add_task(async function test_editable_content_is_unchanged() {
  for (const id of ["editable", "textarea"]) {
    const results = [];
    for (const enabled of [true, false]) {
      await SpecialPowers.pushPrefEnv({ set: [[PREF, enabled]] });
      await withPage(async browser => {
        results.push(await selectAndClick(browser, { select: id }));
      });
      await SpecialPowers.popPrefEnv();
    }
    isnot(results[0].mouseup, "", `${id}: selected at mouseup`);
    is(results[0].click, "", `${id}: collapsed before click`);
    Assert.deepEqual(results[0], results[1], `${id}: same with the pref off`);
  }
});

add_task(async function test_prevented_events() {
  await withPage(async browser => {
    const result = await selectAndClick(browser, { during: "prevent-click" });
    is(result.settled, "", "Preventing click does not keep the selection");
  });
  await withPage(async browser => {
    const result = await selectAndClick(browser, { during: "prevent-mouseup" });
    is(
      result.settled,
      "quick brown fox jumps",
      "Preventing mouseup keeps the selection, as before"
    );
  });
});

add_task(async function test_page_changes_things_during_click() {
  await withPage(async browser => {
    const result = await selectAndClick(browser, { during: "select-other" });
    is(result.settled, "other words here", "The page's selection is kept");
  });
  for (const during of ["remove", "empty"]) {
    await withPage(async browser => {
      const result = await selectAndClick(browser, { during });
      is(result.click, "quick brown fox jumps", `${during}: selected at click`);
      is(result.settled, "", `${during}: nothing selected afterwards`);
    });
  }
  await withPage(async browser => {
    const result = await selectAndClick(browser, { during: "focus-field" });
    is(result.focused, "textarea", "Focus moved by the page is kept");
  });
});

add_task(async function test_shift_and_double_click() {
  for (const options of [{ shiftKey: true }, { clickCount: 2 }]) {
    const results = [];
    for (const enabled of [true, false]) {
      await SpecialPowers.pushPrefEnv({ set: [[PREF, enabled]] });
      await withPage(async browser => {
        results.push(await selectAndClick(browser, { options }));
      });
      await SpecialPowers.popPrefEnv();
    }
    const label = JSON.stringify(options);
    isnot(results[0].settled, "", `${label}: text stays selected`);
    is(results[0].settled, results[1].settled, `${label}: same with pref off`);
  }
});

/**
 * Presses at 15px into the text, moves right and releases, then returns the
 * events seen and what was selected at click and afterwards.
 */
async function pressMoveRelease(browser, { selectFirst }) {
  await SpecialPowers.spawn(browser, [selectFirst], select => {
    const target = content.document.getElementById("text");
    if (select) {
      content.getSelection().selectAllChildren(target);
    }
    const log = (content.wrappedJSObject.testLog = Cu.cloneInto({}, content));
    target.addEventListener("dragstart", event => {
      log.dragstart = content.getSelection().toString();
      // Don't start a real drag session.
      event.preventDefault();
    });
    target.addEventListener("click", () => {
      log.click = content.getSelection().toString();
    });
  });
  for (const [type, x] of [
    ["mousedown", 15],
    ["mousemove", 40],
    ["mousemove", 80],
    ["mousemove", 120],
    ["mouseup", 120],
  ]) {
    await BrowserTestUtils.synthesizeMouse(
      "#text",
      x,
      12,
      { type, buttons: type == "mouseup" ? 0 : 1 },
      browser
    );
  }
  return SpecialPowers.spawn(browser, [], async () => {
    await new Promise(resolve =>
      content.requestAnimationFrame(() => content.setTimeout(resolve, 0))
    );
    const { dragstart, click } = content.wrappedJSObject.testLog;
    return { dragstart, click, settled: content.getSelection().toString() };
  });
}

add_task(async function test_drag() {
  for (const selectFirst of [false, true]) {
    const results = [];
    for (const enabled of [true, false]) {
      await SpecialPowers.pushPrefEnv({ set: [[PREF, enabled]] });
      await withPage(async browser => {
        results.push(await pressMoveRelease(browser, { selectFirst }));
      });
      await SpecialPowers.popPrefEnv();
    }
    if (selectFirst) {
      is(
        results[0].dragstart,
        "quick brown fox jumps",
        "Dragging selected text starts a drag"
      );
      // The page canceled the drag, so the mouseup still causes a click.
      is(results[0].click, "quick brown fox jumps", "Selected at click");
      is(results[1].click, "", "Collapsed before click with the pref off");
      delete results[0].click;
      delete results[1].click;
    } else {
      isnot(results[0].settled, "", "Dragging over text selects it");
      is(results[0].dragstart, undefined, "No drag was started");
    }
    Assert.deepEqual(results[0], results[1], "Same with the pref off");
  }
});
