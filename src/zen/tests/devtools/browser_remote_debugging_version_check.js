/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { require } = ChromeUtils.importESModule(
  "resource://devtools/shared/loader/Loader.sys.mjs"
);
const {
  DevToolsClient,
} = require("resource://devtools/client/devtools-client.js");
const {
  DevToolsServer,
} = require("resource://devtools/server/devtools-server.js");
const {
  checkVersionCompatibility,
  COMPATIBILITY_STATUS,
} = require("resource://devtools/client/shared/remote-debugging/version-checker.js");

add_task(async function test_this_zen_runtime_is_compatible() {
  DevToolsServer.init();
  DevToolsServer.registerAllActors();
  DevToolsServer.allowChromeProcess = true;

  const client = new DevToolsClient(DevToolsServer.connectPipe());
  await client.connect();
  registerCleanupFunction(async () => {
    await client.close();
    DevToolsServer.destroy();
    DevToolsServer.allowChromeProcess = false;
  });

  const report = await checkVersionCompatibility(client);
  is(
    report.localVersion,
    Services.appinfo.platformVersion,
    "Local version is the platform version"
  );
  is(
    report.status,
    COMPATIBILITY_STATUS.COMPATIBLE,
    "This Zen is reported as compatible with itself"
  );
});

function waitForDispatch(store, actionType) {
  return new Promise(resolve => {
    store.dispatch({
      type: "@@service/waitUntil",
      predicate: action => action.type === actionType,
      run: resolve,
    });
  });
}

add_task(async function test_this_zen_page_has_no_compatibility_warning() {
  await BrowserTestUtils.withNewTab("about:debugging", async browser => {
    const doc = browser.contentDocument;
    await TestUtils.waitForCondition(
      () => doc.querySelector(".qa-connect-page"),
      "The about:debugging Setup page is rendered"
    );

    const { store } = browser.contentWindow.AboutDebugging;
    const requestsDone = Promise.all(
      [
        "REQUEST_EXTENSIONS_SUCCESS",
        "REQUEST_TABS_SUCCESS",
        "REQUEST_WORKERS_SUCCESS",
      ].map(type => waitForDispatch(store, type))
    );
    doc.location.hash = "#/runtime/this-firefox";
    await requestsDone;
    await TestUtils.waitForCondition(
      () => doc.querySelector(".qa-runtime-page"),
      "The This Zen runtime page is rendered"
    );

    ok(
      !doc.querySelector(".qa-compatibility-warning"),
      "The This Zen page shows no compatibility warning"
    );
  });
});
