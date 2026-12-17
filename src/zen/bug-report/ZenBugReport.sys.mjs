// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * "Report a bug…" in the Help menu, and automatic alerts for new errors.
 *
 * The menu item opens a pre-filled GitHub issue with the build details and
 * the most recent browser errors. You read it, add what happened, and press
 * Submit, so nothing leaves the browser without you seeing it.
 *
 * Alerts are off until zen.bug-report.alert-token holds a GitHub token. Then
 * the first time a new kind of error shows up in Zen's own code, an issue is
 * filed on its own, at most zen.bug-report.max-alerts-per-day a day.
 */

import { ZenUIComponent } from "resource:///modules/zen/ui/ZenUIComponent.sys.mjs";
import { ZenErrorLog } from "resource:///modules/zen/bugreport/ZenErrorLog.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  UpdateUtils: "resource://gre/modules/UpdateUtils.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "enabled",
  "zen.bug-report.enabled",
  true
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "repo",
  "zen.bug-report.repo",
  "abrarzaman2003/zmnbrowser-reports"
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "alertToken",
  "zen.bug-report.alert-token",
  ""
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "alertScope",
  "zen.bug-report.alert-scope",
  "zen"
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "maxAlertsPerDay",
  "zen.bug-report.max-alerts-per-day",
  5
);

const ALERT_DAY_PREF = "zen.bug-report.alerts-day";
const ALERT_COUNT_PREF = "zen.bug-report.alerts-sent";
// GitHub refuses very long URLs, so the report's body is kept under this.
const MAX_URL_BODY = 6000;
const MENU_ITEM_ID = "zen-report-bug-menuitem";

/**
 * @returns {string[]} One line per build detail, as Markdown list items.
 */
export function buildDetails() {
  let channel = "unknown";
  try {
    channel = lazy.UpdateUtils.UpdateChannel;
  } catch (e) {
    // Leave it as unknown.
  }
  const sys = property => {
    try {
      return Services.sysinfo.getProperty(property);
    } catch (e) {
      return "?";
    }
  };
  return [
    `- Zen ${AppConstants.MOZ_APP_VERSION_DISPLAY} (Firefox ${Services.appinfo.version})`,
    `- Build ID ${Services.appinfo.appBuildID}, channel ${channel}`,
    `- ${AppConstants.platform} ${sys("version")} ${sys("arch")}`,
    `- Update URL ${Services.appinfo.updateURL || "none"}`,
  ];
}

/**
 * @param {object} entry - An error from ZenErrorLog.
 * @param {number} frameCount - How many stack frames to keep.
 * @returns {string} The error as a few lines of plain text.
 */
function formatError(entry, frameCount) {
  const timestamp = new Date(entry.time).toISOString();
  const lines = [
    `[${entry.fingerprint}] x${entry.count ?? 1} ${timestamp}`,
    `${entry.message}`,
    `  at ${entry.source}:${entry.line}:${entry.column}`,
  ];
  for (const frame of (entry.stack || []).slice(0, frameCount)) {
    lines.push(`    ${frame}`);
  }
  return lines.join("\n");
}

/**
 * @param {object[]} errors - Recent errors, newest first.
 * @param {number} frameCount - Stack frames per error.
 * @returns {string} Markdown body for a bug report.
 */
export function reportBody(errors, frameCount = 3) {
  const parts = [
    "### What happened",
    "",
    "<!-- What did you do, what did you expect, what happened instead? -->",
    "",
    "### Build",
    ...buildDetails(),
    "",
    `### Recent browser errors (${errors.length}, newest first)`,
  ];
  if (errors.length) {
    parts.push("```", errors.map(e => formatError(e, frameCount)).join("\n\n"));
    parts.push("```");
  } else {
    parts.push("None recorded.");
  }
  parts.push(
    "",
    `<sub>Full log: zen-error-log.json in the profile folder.</sub>`
  );
  return parts.join("\n");
}

/**
 * @returns {string} A GitHub "new issue" URL that fits in a browser URL.
 */
export function reportURL() {
  let errors = ZenErrorLog.recentErrors(15);
  let frameCount = 3;
  let body = reportBody(errors, frameCount);
  while (encodeURIComponent(body).length > MAX_URL_BODY && errors.length) {
    if (frameCount > 0) {
      frameCount--;
    } else {
      errors = errors.slice(0, -1);
    }
    body = reportBody(errors, frameCount);
  }
  const params = new URLSearchParams({ title: "Bug: ", body });
  return `https://github.com/${lazy.repo}/issues/new?${params}`;
}

const ZenErrorAlerts = {
  started: false,

  start() {
    if (this.started) {
      return;
    }
    this.started = true;
    ZenErrorLog.onNewError((entry, known) => this.onNewError(entry, known));
  },

  takeDailySlot() {
    const today = new Date().toISOString().slice(0, 10);
    if (Services.prefs.getStringPref(ALERT_DAY_PREF, "") !== today) {
      Services.prefs.setStringPref(ALERT_DAY_PREF, today);
      Services.prefs.setIntPref(ALERT_COUNT_PREF, 0);
    }
    const sent = Services.prefs.getIntPref(ALERT_COUNT_PREF, 0);
    if (sent >= lazy.maxAlertsPerDay) {
      return false;
    }
    Services.prefs.setIntPref(ALERT_COUNT_PREF, sent + 1);
    return true;
  },

  async onNewError(entry, known) {
    if (!lazy.enabled || !lazy.alertToken || known.alerted) {
      return;
    }
    if (lazy.alertScope !== "all" && !entry.zen) {
      return;
    }
    if (!this.takeDailySlot()) {
      return;
    }
    // Set first, so a failing request can't make the same alert twice.
    ZenErrorLog.markAlerted(entry.fingerprint);
    const body = [
      "A new kind of error showed up in Zen's code. Filed automatically.",
      "",
      "```",
      formatError({ ...entry, count: known.count }, 8),
      "```",
      "",
      "### Build",
      ...buildDetails(),
      "",
      `zen-fingerprint: ${entry.fingerprint}`,
    ].join("\n");
    try {
      const response = await fetch(
        `https://api.github.com/repos/${lazy.repo}/issues`,
        {
          method: "POST",
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${lazy.alertToken}`,
            "X-GitHub-Api-Version": "2022-11-28",
          },
          body: JSON.stringify({
            title: `[auto] ${entry.message.slice(0, 90)}`,
            body,
          }),
        }
      );
      if (!response.ok) {
        dump(`ZenBugReport: alert failed with HTTP ${response.status}\n`);
      }
    } catch (e) {
      dump(`ZenBugReport: alert failed: ${e}\n`);
    }
  },
};

export class ZenBugReport extends ZenUIComponent {
  init() {
    ZenErrorLog.start();
    ZenErrorAlerts.start();
    this.#addMenuItem();
  }

  #addMenuItem() {
    const popup = this.document.getElementById("menu_HelpPopup");
    if (!popup || this.document.getElementById(MENU_ITEM_ID)) {
      return;
    }
    const item = this.document.createXULElement("menuitem");
    item.id = MENU_ITEM_ID;
    item.setAttribute("label", "Report a bug…");
    item.setAttribute("accesskey", "b");
    item.addEventListener("command", () => this.openReport());
    const about = this.document.getElementById("aboutSeparator");
    popup.insertBefore(item, about || null);
  }

  openReport() {
    if (!lazy.enabled) {
      return;
    }
    this.window.openTrustedLinkIn(reportURL(), "tab");
  }
}
