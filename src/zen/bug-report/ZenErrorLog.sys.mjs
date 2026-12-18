// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * Keeps a small log of the browser's own errors (not web pages' errors) in
 * the profile, so a bug report can say what went wrong, and so a new kind of
 * error can raise an alert.
 *
 * Every error gets a fingerprint made from its file and its message with the
 * numbers taken out, so the same bug seen twice counts as one.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  DeferredTask: "resource://gre/modules/DeferredTask.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "enabled",
  "zen.bug-report.enabled",
  true
);

const LOG_FILE_NAME = "zen-error-log.json";
const LOG_VERSION = 1;
const MAX_RECENT = 200;
const MAX_FINGERPRINTS = 1000;
const MAX_STACK_FRAMES = 8;
const MAX_MESSAGE_LENGTH = 1000;

// Only errors from the browser's own code. Web pages' errors stay out.
const BROWSER_SOURCE = /^(chrome|resource|moz-src):/;

// Code that Zen (or this fork) adds, as opposed to Firefox's own code.
const ZEN_SOURCE = /zen/i;

/**
 * Turns a message into a fingerprint: same file and same message, with
 * numbers and long quoted values removed, gives the same fingerprint.
 *
 * @param {string} source - File the error came from, without a line number.
 * @param {string} message - The error message.
 * @returns {string} Eight hex digits.
 */
export function fingerprintFor(source, message) {
  const normalized =
    source.replace(/[?#].*$/, "") +
    "|" +
    message
      .replace(/"[^"]{20,}"/g, '"…"')
      .replace(/'[^']{20,}'/g, "'…'")
      .replace(/\d+/g, "N")
      .slice(0, 300);
  // FNV-1a, 32 bit.
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/**
 * Lists the first few frames of a SavedFrame stack.
 *
 * @param {object|null} frame - The error's stack, if it has one.
 * @returns {string[]} Lines like "fn@chrome://file.mjs:12:3".
 */
function formatStack(frame) {
  const lines = [];
  while (frame && lines.length < MAX_STACK_FRAMES) {
    lines.push(
      `${frame.functionDisplayName || "(anonymous)"}@${frame.source}:${frame.line}:${frame.column}`
    );
    frame = frame.parent;
  }
  return lines;
}

class ZenErrorLogImpl {
  QueryInterface = ChromeUtils.generateQI([
    "nsIConsoleListener",
    "nsIObserver",
  ]);

  #started = false;
  #loaded = null;
  /** @type {object[]} Newest last. */
  #recent = [];
  /** @type {Map<string, object>} */
  #fingerprints = new Map();
  #saveTask = null;
  #listeners = new Set();

  get path() {
    return PathUtils.join(PathUtils.profileDir, LOG_FILE_NAME);
  }

  /**
   * Starts listening once per browser session. Safe to call from every
   * window.
   *
   * @returns {Promise<void>} Resolves when the saved log has been read.
   */
  start() {
    if (this.#started) {
      return this.#loaded;
    }
    this.#started = true;
    this.#saveTask = new lazy.DeferredTask(() => this.#save(), 2000);
    this.#loaded = this.#load().then(() => {
      // Errors from before the first window finished starting up.
      for (const message of Services.console.getMessageArray() || []) {
        this.observe(message, { early: true });
      }
      Services.console.registerListener(this);
      Services.obs.addObserver(this, "profile-before-change");
    });
    return this.#loaded;
  }

  /**
   * Calls the function with each error whose fingerprint was never seen.
   *
   * @param {Function} callback - Gets the new entry.
   * @returns {Function} Call it to stop listening.
   */
  onNewError(callback) {
    this.#listeners.add(callback);
    return () => this.#listeners.delete(callback);
  }

  /**
   * nsIConsoleListener. Also an observer for profile-before-change.
   *
   * @param {nsIConsoleMessage|nsISupports} message - The console message.
   * @param {object|string} [extra] - { early } when replaying old messages.
   */
  observe(message, extra) {
    if (extra === "profile-before-change") {
      this.#shutdown();
      return;
    }
    if (!lazy.enabled || !(message instanceof Ci.nsIScriptError)) {
      return;
    }
    if (message.logLevel !== Ci.nsIConsoleMessage.error) {
      return;
    }
    if (message.isFromPrivateWindow) {
      return;
    }
    const source = message.sourceName || "";
    if (!BROWSER_SOURCE.test(source)) {
      return;
    }
    try {
      this.#record(message, source, !!extra?.early);
    } catch (e) {
      // Never report on our own reporting, that way lies a loop.
      dump(`ZenErrorLog: could not record an error: ${e}\n`);
    }
  }

  #record(message, source, early) {
    const text = (message.errorMessage || message.message || "").slice(
      0,
      MAX_MESSAGE_LENGTH
    );
    const fingerprint = fingerprintFor(source, text);
    const now = Date.now();
    const time = message.microSecondTimeStamp
      ? Math.floor(message.microSecondTimeStamp / 1000)
      : now;
    let known = this.#fingerprints.get(fingerprint);
    // Replayed messages may already be in the saved log.
    if (early && known && known.lastSeen >= time) {
      return;
    }
    const isNew = !known;
    if (!known) {
      known = {
        fingerprint,
        message: text,
        source,
        firstSeen: time,
        lastSeen: time,
        count: 0,
        alerted: false,
      };
      this.#fingerprints.set(fingerprint, known);
    }
    known.count++;
    known.lastSeen = time;
    const entry = {
      fingerprint,
      time,
      message: text,
      source,
      line: message.lineNumber,
      column: message.columnNumber,
      category: message.category,
      stack: formatStack(message.stack),
      zen: ZEN_SOURCE.test(source),
    };
    this.#recent.push(entry);
    if (this.#recent.length > MAX_RECENT) {
      this.#recent.splice(0, this.#recent.length - MAX_RECENT);
    }
    this.#trimFingerprints();
    this.#saveTask.arm();
    if (isNew) {
      for (const callback of this.#listeners) {
        try {
          callback(entry, known);
        } catch (e) {
          dump(`ZenErrorLog: listener failed: ${e}\n`);
        }
      }
    }
  }

  #trimFingerprints() {
    if (this.#fingerprints.size <= MAX_FINGERPRINTS) {
      return;
    }
    const oldest = [...this.#fingerprints.values()].sort(
      (a, b) => a.lastSeen - b.lastSeen
    );
    for (const item of oldest.slice(0, oldest.length - MAX_FINGERPRINTS)) {
      this.#fingerprints.delete(item.fingerprint);
    }
  }

  /**
   * Marks a fingerprint as already sent as an alert.
   *
   * @param {string} fingerprint - The error's fingerprint.
   */
  markAlerted(fingerprint) {
    const known = this.#fingerprints.get(fingerprint);
    if (known) {
      known.alerted = true;
      this.#saveTask.arm();
    }
  }

  /**
   * The most recent errors, newest first, one per fingerprint.
   *
   * @param {number} limit - How many to return.
   * @returns {object[]} Entries with their fingerprint's total count.
   */
  recentErrors(limit = 15) {
    const seen = new Set();
    const result = [];
    for (
      let i = this.#recent.length - 1;
      i >= 0 && result.length < limit;
      i--
    ) {
      const entry = this.#recent[i];
      if (seen.has(entry.fingerprint)) {
        continue;
      }
      seen.add(entry.fingerprint);
      result.push({
        ...entry,
        count: this.#fingerprints.get(entry.fingerprint)?.count ?? 1,
      });
    }
    return result;
  }

  async #load() {
    try {
      const data = await IOUtils.readJSON(this.path);
      if (data?.version !== LOG_VERSION) {
        return;
      }
      this.#recent = Array.isArray(data.recent) ? data.recent : [];
      for (const item of data.fingerprints || []) {
        this.#fingerprints.set(item.fingerprint, item);
      }
    } catch (e) {
      if (e.name !== "NotFoundError") {
        dump(`ZenErrorLog: could not read ${LOG_FILE_NAME}: ${e}\n`);
      }
    }
  }

  async #save() {
    try {
      await IOUtils.writeJSON(
        this.path,
        {
          version: LOG_VERSION,
          recent: this.#recent,
          fingerprints: [...this.#fingerprints.values()],
        },
        { tmpPath: this.path + ".tmp" }
      );
    } catch (e) {
      dump(`ZenErrorLog: could not save ${LOG_FILE_NAME}: ${e}\n`);
    }
  }

  #shutdown() {
    Services.console.unregisterListener(this);
    Services.obs.removeObserver(this, "profile-before-change");
    this.#saveTask?.finalize();
  }
}

export const ZenErrorLog = new ZenErrorLogImpl();
