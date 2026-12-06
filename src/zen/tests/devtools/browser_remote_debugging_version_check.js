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
