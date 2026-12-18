/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Guesses which page you'll want next when you press Cmd+T.
 *
 * It mixes three signals:
 *   - habit: which site you usually switch to after the one you're on,
 *     learned from tab switches and kept in zen-tab-predictor.json;
 *   - recency: when the tab was last used, or the page last visited;
 *   - frequency: Places frecency (how often and how recently you visit).
 * Open tabs get a boost, since most of the time the next tab is one
 * that's already open and switching to it is instant.
 *
 * Places history doesn't know which space a page was opened in, so the
 * same file also keeps a small per-space log of the pages you've been on.
 * That log is what keeps the suggestions inside the current space.
 *
 * The scoring is plain functions so it can be tested outside the browser.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  JSONFile: "resource://gre/modules/JSONFile.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
});

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** How fast a learned "A then B" habit fades. */
const HABIT_HALF_LIFE_MS = 14 * DAY_MS;
/** How fast "you used this recently" fades. */
const RECENCY_HALF_LIFE_MS = 2 * HOUR_MS;
/** A switch only counts once you've stayed on the new tab this long. */
export const DWELL_MS = 1500;
const MAX_FROM_SITES = 300;
const MAX_TO_SITES_PER_FROM = 20;
const FORGET_BELOW = 0.05;
const MAX_PAGES_PER_SPACE = 400;
const MAX_SPACES = 60;

export const WEIGHTS = Object.freeze({
  habit: 0.5,
  recency: 0.3,
  frequency: 0.2,
  openTab: 0.2,
});

/**
 * The key a habit is stored under: the host without "www.", so different
 * pages of the same site share what was learned.
 *
 * @param {string} url
 * @returns {string|null}
 */
export function siteKey(url) {
  try {
    const { protocol, host } = new URL(url);
    if (protocol != "http:" && protocol != "https:") {
      return null;
    }
    return host.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

/**
 * The same page, ignoring the fragment and a trailing slash, for de-duping
 * open tabs against history.
 *
 * @param {string} url
 */
export function pageKey(url) {
  return (url || "").replace(/#.*$/, "").replace(/\/$/, "");
}

/**
 * @param {[number, number]} entry A count and when it was last updated.
 * @param {number} now
 */
function decayed([count, lastUsed], now) {
  return count * 0.5 ** (Math.max(now - lastUsed, 0) / HABIT_HALF_LIFE_MS);
}

/**
 * @param {number} lastUsed ms since epoch, 0 if unknown.
 * @param {number} now
 */
export function recencyScore(lastUsed, now) {
  if (!lastUsed) {
    return 0;
  }
  return 0.5 ** (Math.max(now - lastUsed, 0) / RECENCY_HALF_LIFE_MS);
}

/**
 * How well a candidate matches what was typed: 0 means no match (drop it),
 * then 1 (somewhere), 2 (start of a word), 3 (start of the title or host).
 *
 * @param {{title: string, url: string}} candidate
 * @param {string[]} tokens Lower case, non-empty.
 */
export function matchScore(candidate, tokens) {
  if (!tokens.length) {
    return 1;
  }
  const title = (candidate.title || "").toLowerCase();
  const url = (candidate.url || "")
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "");
  if (!tokens.every(t => title.includes(t) || url.includes(t))) {
    return 0;
  }
  const first = tokens[0];
  if (title.startsWith(first) || url.startsWith(first)) {
    return 3;
  }
  if (
    new RegExp(
      `[\\s\\-_./|:]${first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`
    ).test(title + " " + url)
  ) {
    return 2;
  }
  return 1;
}

/**
 * Ranks candidates, best first.
 *
 * @param {Array<{url: string, title: string, lastUsed: number,
 *   frecency: number, isOpen: boolean}>} candidates
 * @param {object} context
 * @param {(toSite: string) => number} context.habit P(next site | current).
 * @param {string[]} [context.tokens] What was typed, split into words.
 * @param {number} [context.now]
 * @returns {Array<object>} The candidates that match, each with `score`.
 */
export function rankCandidates(
  candidates,
  { habit, tokens = [], now = Date.now() }
) {
  const maxFrecency = Math.max(1, ...candidates.map(c => c.frecency || 0));
  return candidates
    .map(candidate => {
      const match = matchScore(candidate, tokens);
      if (!match) {
        return null;
      }
      const site = siteKey(candidate.url);
      const score =
        WEIGHTS.habit * (site ? habit(site) : 0) +
        WEIGHTS.recency * recencyScore(candidate.lastUsed, now) +
        WEIGHTS.frequency *
          (Math.log1p(Math.max(candidate.frecency || 0, 0)) /
            Math.log1p(maxFrecency)) +
        (candidate.isOpen ? WEIGHTS.openTab : 0);
      return { ...candidate, match, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.match - a.match || b.score - a.score);
}

/**
 * Remembers "after site A you went to site B" with counts that fade.
 */
export class ZenTabHabits {
  #path;
  #file = null;
  #loading = null;

  /** @param {string|null} path Where to persist; null keeps it in memory. */
  constructor(path) {
    this.#path = path;
  }

  /** For tests and as the store before the file has loaded. */
  #memory = { from: {}, spaces: {} };

  get #data() {
    return this.#file ? this.#file.data : this.#memory;
  }

  load() {
    if (!this.#path) {
      return Promise.resolve();
    }
    this.#loading ??= (async () => {
      const file = new lazy.JSONFile({ path: this.#path });
      await file.load();
      file.data.from ??= {};
      file.data.spaces ??= {};
      this.#file = file;
    })();
    return this.#loading;
  }

  /**
   * @param {string} fromUrl
   * @param {string} toUrl
   * @param {number} [now]
   */
  record(fromUrl, toUrl, now = Date.now()) {
    const from = siteKey(fromUrl);
    const to = siteKey(toUrl);
    if (!from || !to || from == to) {
      return;
    }
    const all = this.#data.from;
    const targets = (all[from] ??= {});
    targets[to] = [(targets[to] ? decayed(targets[to], now) : 0) + 1, now];

    all[from] = Object.fromEntries(
      Object.entries(targets)
        .filter(([, entry]) => decayed(entry, now) >= FORGET_BELOW)
        .sort(([, a], [, b]) => decayed(b, now) - decayed(a, now))
        .slice(0, MAX_TO_SITES_PER_FROM)
    );

    const fromKeys = Object.keys(all);
    if (fromKeys.length > MAX_FROM_SITES) {
      // Drop the "from" site whose newest habit is oldest.
      const newest = key => Math.max(...Object.values(all[key]).map(e => e[1]));
      fromKeys.sort((a, b) => newest(a) - newest(b));
      for (const key of fromKeys.slice(0, fromKeys.length - MAX_FROM_SITES)) {
        delete all[key];
      }
    }
    this.#file?.saveSoon();
  }

  /**
   * @param {string} fromUrl The page you're on now.
   * @param {number} [now]
   * @returns {(toSite: string) => number} Share of past switches from this
   *   site that went to `toSite`, between 0 and 1.
   */
  habitFrom(fromUrl, now = Date.now()) {
    const from = siteKey(fromUrl);
    const targets = (from && this.#data.from[from]) || {};
    const weights = Object.fromEntries(
      Object.entries(targets).map(([to, entry]) => [to, decayed(entry, now)])
    );
    // +1 so a single switch doesn't look like a certainty.
    const total = Object.values(weights).reduce((a, b) => a + b, 0) + 1;
    return toSite => (weights[toSite] || 0) / total;
  }

  // Section: pages per space

  /**
   * Notes that a page was open in a space. Reloading or coming back to the
   * same page bumps its count instead of adding a row.
   *
   * @param {string} spaceId
   * @param {string} url
   * @param {object} [options]
   * @param {string} [options.title] Kept from before when empty.
   * @param {number} [options.now]
   * @param {boolean} [options.ifMissing] Only add pages not seen yet, for
   *   seeding from tabs that were already open.
   */
  recordVisit(spaceId, url, { title = "", now = Date.now(), ifMissing } = {}) {
    if (!spaceId || !siteKey(url)) {
      return;
    }
    const spaces = this.#data.spaces;
    const pages = (spaces[spaceId] ??= {});
    const key = pageKey(url);
    const old = pages[key];
    if (old && ifMissing) {
      return;
    }
    const count = old ? decayed([old[2], old[3]], now) + 1 : 1;
    pages[key] = [url, title || old?.[1] || "", count, now];

    const keys = Object.keys(pages);
    if (keys.length > MAX_PAGES_PER_SPACE) {
      keys.sort((a, b) => pages[a][3] - pages[b][3]);
      for (const k of keys.slice(0, keys.length - MAX_PAGES_PER_SPACE)) {
        delete pages[k];
      }
    }
    const spaceIds = Object.keys(spaces);
    if (spaceIds.length > MAX_SPACES) {
      // Drop the space you haven't used for the longest (most likely deleted).
      const newest = id =>
        Math.max(0, ...Object.values(spaces[id]).map(p => p[3]));
      spaceIds.sort((a, b) => newest(a) - newest(b));
      for (const id of spaceIds.slice(0, spaceIds.length - MAX_SPACES)) {
        delete spaces[id];
      }
    }
    this.#file?.saveSoon();
  }

  /**
   * Updates the title of a page already logged, once the page has one.
   *
   * @param {string} spaceId
   * @param {string} url
   * @param {string} title
   */
  setVisitTitle(spaceId, url, title) {
    const page = spaceId && this.#data.spaces[spaceId]?.[pageKey(url)];
    if (page && title && page[1] !== title) {
      page[1] = title;
      this.#file?.saveSoon();
    }
  }

  /**
   * Pages you've been on in one space, most recent first, shaped like the
   * rows of queryHistory() so they rank the same way. `frecency` here is
   * the fading visit count.
   *
   * @param {string} spaceId
   * @param {object} [options]
   * @param {number} [options.days]
   * @param {number} [options.limit]
   * @param {number} [options.now]
   */
  spaceVisits(spaceId, { days = 14, limit = 200, now = Date.now() } = {}) {
    const pages = (spaceId && this.#data.spaces[spaceId]) || {};
    const since = now - days * DAY_MS;
    return Object.values(pages)
      .filter(([, , , lastUsed]) => lastUsed > since)
      .sort((a, b) => b[3] - a[3])
      .slice(0, limit)
      .map(([url, title, count, lastUsed]) => ({
        url,
        title,
        lastUsed,
        frecency: decayed([count, lastUsed], now),
      }));
  }

  /** Whether open tabs were already copied into the per-space log. */
  get seeded() {
    return !!this.#data.seeded;
  }

  markSeeded() {
    this.#data.seeded = true;
    this.#file?.saveSoon();
  }

  async finalize() {
    await this.#file?.finalize();
  }
}

/**
 * Recently visited pages from Places, newest-frecency first.
 *
 * @param {object} options
 * @param {string[]} [options.tokens] Words that must appear in the title or URL.
 * @param {number} [options.days] How far back to look.
 * @param {number} [options.limit]
 * @returns {Promise<Array<{url: string, title: string, lastUsed: number,
 *   frecency: number}>>}
 */
export async function queryHistory({
  tokens = [],
  days = 14,
  limit = 60,
} = {}) {
  const conn = await lazy.PlacesUtils.promiseDBConnection();
  const params = {
    since: (Date.now() - days * DAY_MS) * 1000,
    limit,
    // Sqlite.sys.mjs refuses LIKE with a literal pattern, so bind these too.
    https: "https://%",
    http: "http://%",
  };
  let where = "";
  tokens.slice(0, 5).forEach((token, i) => {
    params[`t${i}`] = `%${token.replace(/[/%_]/g, "/$&")}%`;
    where += ` AND (h.title LIKE :t${i} ESCAPE '/' OR h.url LIKE :t${i} ESCAPE '/')`;
  });
  const rows = await conn.executeCached(
    `SELECT h.url, h.title, h.frecency, h.last_visit_date
       FROM moz_places h
      WHERE h.last_visit_date > :since
        AND h.hidden = 0
        AND (h.url LIKE :https OR h.url LIKE :http)
        ${where}
      ORDER BY h.frecency DESC
      LIMIT :limit`,
    params
  );
  return rows.map(row => ({
    url: row.getResultByName("url"),
    title: row.getResultByName("title") || "",
    frecency: row.getResultByName("frecency") || 0,
    lastUsed: Math.floor((row.getResultByName("last_visit_date") || 0) / 1000),
  }));
}

export const zenTabHabits = new ZenTabHabits(
  PathUtils.join(PathUtils.profileDir, "zen-tab-predictor.json")
);
