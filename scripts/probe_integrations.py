# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.
#
# Checks every integration provider against the real services, using the
# sessions of a running, logged-in Zen.
#
#   MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 npm start -- -marionette
#   cd engine && ./mach python ../scripts/probe_integrations.py

import json
import sys

from marionette_driver.marionette import Marionette

PROBE = """
const resolve = arguments[arguments.length - 1];
(async () => {
  const { ZenIntegrationsManager } = ChromeUtils.importESModule(
    "resource:///modules/zen/integrations/ZenIntegrationsManager.sys.mjs"
  );
  await ZenIntegrationsManager.init();
  const homes = {
    "google-calendar": "https://calendar.google.com/calendar/u/0/r",
    gmail: "https://mail.google.com/mail/u/0/#inbox",
    notion: "https://app.notion.com/",
  };
  const report = {};
  const created = [];
  for (const [type, ProviderClass] of ZenIntegrationsManager.registry) {
    const prefs = [`zen.integrations.${type}.enabled`, `zen.integrations.${type}.prompted`];
    const saved = prefs.map(name => Services.prefs.prefHasUserValue(name) ? Services.prefs.getBoolPref(name) : null);
    prefs.forEach(name => Services.prefs.setBoolPref(name, true));
    let tab = gBrowser.tabs.find(
      t => ZenIntegrationsManager.isAnchorTab(t) && ZenIntegrationsManager.integrationFor(t)?.type === type
    );
    if (!tab) {
      tab = gBrowser.addTrustedTab(homes[type] ?? `https://${ProviderClass.name}/`, {
        createLazyBrowser: true, inBackground: true, skipAnimation: true,
      });
      gBrowser.pinTab(tab);
      created.push(tab);
    }
    const integration = ZenIntegrationsManager.integrationFor(tab);
    const started = Date.now();
    try {
      const items = await integration.fetchItems();
      report[type] = { ok: true, ms: Date.now() - started, items: items.length, fields: Object.keys(items[0] ?? {}) };
    } catch (error) {
      report[type] = { ok: false, ms: Date.now() - started, error: error.code ?? String(error), detail: error.message };
    }
    prefs.forEach((name, i) => saved[i] === null ? Services.prefs.clearUserPref(name) : Services.prefs.setBoolPref(name, saved[i]));
  }
  for (const tab of created) {
    gBrowser.removeTab(tab);
  }
  resolve(report);
})().catch(e => resolve({ error: String(e), stack: e.stack }));
"""


def main():
    client = Marionette(host="127.0.0.1", port=2828)
    client.start_session()
    client.set_context("chrome")
    try:
        report = client.execute_async_script(PROBE, script_timeout=120000)
    finally:
        client.delete_session()
    print(json.dumps(report, indent=2))
    failed = [name for name, result in report.items() if not isinstance(result, dict) or not result.get("ok")]
    if "error" in report or failed:
        print(f"FAILED: {failed or report.get('error')}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
