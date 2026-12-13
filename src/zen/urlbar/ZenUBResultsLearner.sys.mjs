/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  JSONFile: "resource://gre/modules/JSONFile.sys.mjs",
});

const LEGACY_PREF = "zen.urlbar.suggestions-learner";
const HALF_LIFE_MS = 30 * 24 * 60 * 60 * 1000;
const HABIT_THRESHOLD = 0.5;
const FORGET_BELOW = 0.05;
const MAX_INPUT_LENGTH = 24;
const MAX_INPUTS_PER_COMMAND = 16;

/**
 * @param {[number, number]} entry A pick count and when it was last updated.
 * @param {number} now
 */
function decayed([count, lastUsed], now) {
  return count * 0.5 ** (Math.max(now - lastUsed, 0) / HALF_LIFE_MS);
}

export class ZenUrlbarResultsLearner {
  #path;
  #file = null;
  #loading = null;

  /**
   * @param {string} path
   */
  constructor(path) {
    this.#path = path;
  }

  load() {
    this.#loading ??= this.#load();
    return this.#loading;
  }

  async #load() {
    const file = new lazy.JSONFile({ path: this.#path });
    await file.load();
    file.data.picks ??= {};
    this.#file = file;
    this.#migrateLegacyPref();
  }

  #migrateLegacyPref() {
    if (!Services.prefs.prefHasUserValue(LEGACY_PREF)) {
      return;
    }
    try {
      const legacy = JSON.parse(Services.prefs.getStringPref(LEGACY_PREF));
      const now = Date.now();
      for (const [commandId, score] of Object.entries(legacy)) {
        if (typeof score == "number" && score > 0) {
          (this.#file.data.picks[commandId] ??= {})[""] ??= [score, now];
        }
      }
    } catch {}
    Services.prefs.clearUserPref(LEGACY_PREF);
    this.#file.saveSoon();
  }

  /**
   * @param {string} commandId
   * @param {string} input What was typed when the command was picked.
   * @param {number} [now]
   */
  record(commandId, input, now = Date.now()) {
    if (!this.#file || !commandId) {
      return;
    }
    const inputs = (this.#file.data.picks[commandId] ??= {});
    const key = input.trim().toLowerCase().slice(0, MAX_INPUT_LENGTH);
    inputs[key] = [(inputs[key] ? decayed(inputs[key], now) : 0) + 1, now];

    const kept = Object.entries(inputs)
      .filter(([, entry]) => decayed(entry, now) >= FORGET_BELOW)
      .sort(([, a], [, b]) => decayed(b, now) - decayed(a, now))
      .slice(0, MAX_INPUTS_PER_COMMAND);
    this.#file.data.picks[commandId] = Object.fromEntries(kept);
    this.#file.saveSoon();
  }

  /**
   * @param {string} commandId
   * @param {string} query The trimmed, lower case search string.
   * @param {number} [now]
   * @returns {{ score: number, habitual: boolean }}
   */
  rank(commandId, query, now = Date.now()) {
    let score = 0;
    let habit = 0;
    const inputs = this.#file?.data.picks[commandId] ?? {};
    for (const [input, entry] of Object.entries(inputs)) {
      const typedPast = query.startsWith(input);
      if (!typedPast && !input.startsWith(query)) {
        continue;
      }
      const value = decayed(entry, now);
      score += value;
      if (typedPast && input) {
        habit += value;
      }
    }
    return { score, habitual: habit >= HABIT_THRESHOLD };
  }

  async finalize() {
    await this.#file?.finalize();
  }
}

export const zenUrlbarResultsLearner = new ZenUrlbarResultsLearner(
  PathUtils.join(PathUtils.profileDir, "zen-urlbar-commands.json")
);
