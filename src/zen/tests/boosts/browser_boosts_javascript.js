/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { gZenBoostsManager } = ChromeUtils.importESModule(
  "resource:///modules/zen/boosts/ZenBoostsManager.sys.mjs"
);

const DOMAIN = "example.com";
const SCRIPT = `
  const marker = "ran";
  document.documentElement.dataset.zenBoost = marker;
  window.zenBoostRuns = (window.zenBoostRuns || 0) + 1;
`;

function addScriptBoost() {
  const boost = gZenBoostsManager.createNewBoost(DOMAIN);
  boost.boostEntry.boostData.customJS = SCRIPT;
  boost.boostEntry.boostData.changeWasMade = true;
  gZenBoostsManager.saveBoostToStore(boost);
  gZenBoostsManager.makeBoostActiveForDomain(DOMAIN, boost.id);
  return boost;
}

function boostMarker(browser) {
  return SpecialPowers.spawn(browser, [], () => ({
    marker: content.document.documentElement.dataset.zenBoost ?? null,
    runs: content.wrappedJSObject.zenBoostRuns ?? 0,
  }));
}

add_task(async function test_boost_script_runs_on_its_site_only() {
  const boost = addScriptBoost();
  try {
    await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
      await TestUtils.waitForCondition(
        async () => (await boostMarker(browser)).marker === "ran",
        "The boost script should run on its site"
      );
      is(
        (await boostMarker(browser)).runs,
        1,
        "The script runs once, in the page's own world"
      );
    });
    await BrowserTestUtils.withNewTab("https://example.org/", async browser => {
      // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
      await new Promise(resolve => setTimeout(resolve, 500));
      Assert.deepEqual(
        await boostMarker(browser),
        { marker: null, runs: 0 },
        "The script does not run on another site"
      );
    });
    gZenBoostsManager.toggleBoostActiveForDomain(DOMAIN, boost.id);
    await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
      // eslint-disable-next-line mozilla/no-arbitrary-setTimeout
      await new Promise(resolve => setTimeout(resolve, 500));
      is(
        (await boostMarker(browser)).marker,
        null,
        "The script does not run while the boost is off"
      );
    });
  } finally {
    gZenBoostsManager.deleteBoost(boost);
  }
});

add_task(async function test_boost_script_is_stored_beside_the_css() {
  const boost = addScriptBoost();
  const path = PathUtils.join(
    PathUtils.profileDir,
    "zen-boosts",
    `${boost.id}.js`
  );
  try {
    await TestUtils.waitForCondition(
      async () =>
        (await IOUtils.exists(path)) &&
        (await IOUtils.readUTF8(path)) === SCRIPT,
      "The script is saved in its own file"
    );
  } finally {
    gZenBoostsManager.deleteBoost(boost);
  }
});

add_task(async function test_boosts_with_script_stay_on_this_profile() {
  const boost = addScriptBoost();
  const { boostData } = boost.boostEntry;
  try {
    is(
      gZenBoostsManager.boostDataFromShared(boostData, "Shared").customJS,
      "",
      "Shared boost data never carries a script"
    );
    is(
      await gZenBoostsManager.exportBoost(window, boostData),
      false,
      "A boost with a script is not exported"
    );
    is(
      await gZenBoostsManager.receiveBoost(window, {
        type: "boost",
        name: "Shared",
        domain: DOMAIN,
        boostData,
      }),
      false,
      "A shared boost with a script is not offered"
    );
    await gZenBoostsManager.shareBoost(window, boost);
    ok(!window.gDialogBox.isOpen, "A boost with a script is not shared");
  } finally {
    gZenBoostsManager.deleteBoost(boost);
    for (const id of [
      "zen-boost-export-js-toast",
      "zen-boost-import-js-toast",
      "zen-boost-share-js-toast",
    ]) {
      gZenUIManager.hideToast(id);
    }
  }
});

add_task(async function test_share_needs_a_change() {
  await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
    const boost = gZenBoostsManager.createNewBoost(DOMAIN);
    const editor = gZenBoostsManager.openBoostWindow(
      window,
      boost,
      Services.io.newURI("https://example.com/"),
      { browser }
    );
    await BrowserTestUtils.waitForEvent(editor, "load");
    await TestUtils.waitForCondition(
      () => editor.boostEditor?.codeEditorReady,
      "The editor should finish loading"
    );
    const share = editor.document.getElementById("zen-boost-share");
    ok(share.disabled, "Share is off for an untouched boost");

    editor.boostEditor.setCodeLanguage("js");
    editor._editor.setText("document.title = 'boosted';");
    is(
      editor.boostEditor.currentBoostData.customJS,
      "document.title = 'boosted';",
      "The JavaScript view edits the boost's script"
    );
    is(
      editor.boostEditor.currentBoostData.customCSS,
      "",
      "The CSS is left alone"
    );
    ok(!share.disabled, "Share turns on once the boost changes something");

    const notice = editor.document.getElementById("zen-boost-js-notice");
    const run = editor.document.getElementById("zen-boost-js-run");
    ok(!notice.hidden, "The JavaScript view says such boosts stay private");
    ok(!run.hidden, "The JavaScript view offers a refresh");
    editor.boostEditor.onCodeButtonPressed();
    await TestUtils.waitForCondition(() => {
      const bar = editor.document
        .getElementById("zen-boost-code-bottom-bar")
        .getBoundingClientRect();
      return bar.height && bar.bottom <= editor.innerHeight;
    }, "The notice does not push the bottom bar out of the window");
    const reloaded = BrowserTestUtils.browserLoaded(browser);
    editor.document.getElementById("zen-boost-js-refresh").click();
    await reloaded;
    await TestUtils.waitForCondition(
      () => browser.contentTitle === "boosted",
      "Refreshing runs the edited script"
    );
    ok(!editor.closed, "The editor stays open across the refresh");
    editor.document.getElementById("zen-boost-js-notice-close").click();
    editor.boostEditor.setCodeLanguage("css");
    ok(run.hidden, "The CSS view has no refresh");
    editor.boostEditor.setCodeLanguage("js");
    ok(notice.hidden, "A dismissed notice stays away");
    Services.prefs.clearUserPref("zen.boosts.js-notice.dismissed");

    editor.boostEditor.currentBoostData.changeWasMade = false;
    const closed = BrowserTestUtils.windowClosed(editor);
    editor.close();
    await closed;
  });
});

add_task(async function test_intro_shows_until_a_boost_is_made() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.boosts.intro.dismissed", false]],
  });
  await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
    const openEditor = async () => {
      const editor = gZenBoostsManager.openBoostWindow(
        window,
        gZenBoostsManager.createNewBoost(DOMAIN),
        Services.io.newURI("https://example.com/"),
        { browser }
      );
      await BrowserTestUtils.waitForEvent(editor, "load");
      await TestUtils.waitForCondition(
        () => editor.boostEditor?.codeEditorReady,
        "The editor should finish loading"
      );
      return editor;
    };

    let editor = await openEditor();
    let intro = editor.document.getElementById("zen-boost-intro");
    ok(!intro.hidden, "The intro covers the editor the first time");
    let closed = BrowserTestUtils.windowClosed(editor);
    editor.document.getElementById("zen-boost-intro-later").click();
    await closed;

    editor = await openEditor();
    intro = editor.document.getElementById("zen-boost-intro");
    ok(!intro.hidden, "Maybe Later brings the intro back next time");
    editor.document.getElementById("zen-boost-intro-accept").click();
    await TestUtils.waitForCondition(
      () => intro.hidden,
      "Make a Boost slides the intro away"
    );
    closed = BrowserTestUtils.windowClosed(editor);
    editor.close();
    await closed;

    editor = await openEditor();
    ok(
      editor.document.getElementById("zen-boost-intro").hidden,
      "The intro stays away once a boost was made"
    );
    closed = BrowserTestUtils.windowClosed(editor);
    editor.close();
    await closed;
  });
  Services.prefs.clearUserPref("zen.boosts.intro.dismissed");
});
