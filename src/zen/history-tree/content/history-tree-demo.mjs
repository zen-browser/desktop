// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * Made-up history used when the page is opened outside Zen (for example
 * straight from disk while working on its design). Inside Zen the real
 * database is used and this file is never loaded.
 */

const PAGES = {
  gh: ["https://github.com/", "GitHub"],
  ghRepo: ["https://github.com/zen-browser/desktop", "zen-browser/desktop"],
  ghPr: [
    "https://github.com/zen-browser/desktop/pull/17307",
    "Preserve pinned tab order · Pull Request #17307",
  ],
  ghIssues: [
    "https://github.com/zen-browser/desktop/issues",
    "Issues · zen-browser/desktop",
  ],
  ghIssue: [
    "https://github.com/zen-browser/desktop/issues/17210",
    "Workspace theme dots · Issue #17210",
  ],
  mdn: [
    "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API",
    "Canvas API - Web APIs | MDN",
  ],
  mdnCtx: [
    "https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D",
    "CanvasRenderingContext2D - MDN",
  ],
  searchfox: [
    "https://searchfox.org/mozilla-central/source/browser/components/tabbrowser",
    "tabbrowser - mozsearch",
  ],
  searchfoxFile: [
    "https://searchfox.org/mozilla-central/source/browser/components/tabbrowser/content/tabbrowser.js",
    "tabbrowser.js - mozsearch",
  ],
  google: [
    "https://www.google.com/search?q=places+from_visit",
    "places from_visit - Google Search",
  ],
  so: [
    "https://stackoverflow.com/questions/1234/firefox-places-visit-type",
    "Firefox places visit type - Stack Overflow",
  ],
  gmail: ["https://mail.google.com/mail/u/0/#inbox", "Inbox - Gmail"],
  cal: ["https://calendar.google.com/calendar/u/0/r", "Google Calendar - Week"],
  slack: ["https://app.slack.com/client/T01/C01", "#browser-team - Slack"],
  linear: [
    "https://linear.app/team/issue/ZEN-42",
    "ZEN-42 Split new tab panel",
  ],
  linearBoard: ["https://linear.app/team/board", "Board · Linear"],
  docs: [
    "https://docs.google.com/document/d/abc/edit",
    "History tree spec - Google Docs",
  ],
  yt: ["https://www.youtube.com/", "YouTube"],
  ytVid: [
    "https://www.youtube.com/watch?v=dQw4",
    "Force-directed graphs explained - YouTube",
  ],
  ytVid2: [
    "https://www.youtube.com/watch?v=x9Kq",
    "Building a browser from scratch - YouTube",
  ],
  hn: ["https://news.ycombinator.com/", "Hacker News"],
  hnItem: [
    "https://news.ycombinator.com/item?id=4242",
    "Show HN: A graph of your browsing | Hacker News",
  ],
  blog: [
    "https://example.dev/posts/graph-history",
    "Your history is a graph · example.dev",
  ],
  reddit: ["https://www.reddit.com/r/firefox/", "r/firefox"],
  wiki: [
    "https://en.wikipedia.org/wiki/Force-directed_graph_drawing",
    "Force-directed graph drawing - Wikipedia",
  ],
  wiki2: [
    "https://en.wikipedia.org/wiki/Graph_drawing",
    "Graph drawing - Wikipedia",
  ],
  arc: ["https://arc.net/", "Arc from The Browser Company"],
};

/**
 * Plays a little script through the same rules the recorder uses and returns
 * rows shaped like ZenHistoryTreeStore.query().
 *
 * @param {number} spaceId The demo Space the rows belong to.
 * @param {number} sessionId The demo session, also used to seed node ids.
 * @param {number} start The first visit's time in milliseconds.
 * @param {Array} script The steps to play, as [op, a, b] arrays.
 * @returns {object} The simulated nodes, edges and session.
 */
function simulate(spaceId, sessionId, start, script) {
  const nodes = [];
  const edges = [];
  const tabs = new Map();
  let nextId = sessionId * 1000;
  let time = start;
  let current = null;
  let root = null;
  const addNode = (tab, key, parentId, edgeType) => {
    const [url, title] = PAGES[key];
    const id = nextId++;
    const node = {
      id,
      sessionId,
      tabId: tab,
      url,
      host: new URL(url).host,
      title,
      time,
      parentId: parentId ?? null,
      edgeType: parentId == null ? "root" : edgeType,
    };
    nodes.push(node);
    if (parentId != null) {
      edges.push({
        id: nextId++,
        sessionId,
        from: parentId,
        to: id,
        type: node.edgeType,
        time,
      });
    }
    root ??= id;
    tabs.set(tab, id);
    return id;
  };
  for (const [op, a, b] of script) {
    time += 20_000 + ((nextId * 7919) % 90_000);
    switch (op) {
      case "go": {
        // go(tab, page): follow a link within a tab
        const parentId = tabs.get(a) ?? root;
        addNode(a, b, parentId, "link");
        current = a;
        break;
      }
      case "typed":
        addNode(a, b, tabs.get(a) ?? root, "typed");
        current = a;
        break;
      case "back":
        addNode(a, b, tabs.get(a), "back");
        current = a;
        break;
      case "new": {
        // new(tab, page): Cmd+T from the current tab
        const from = current === null ? null : tabs.get(current);
        addNode(a, b, from, "new-tab");
        current = a;
        break;
      }
      case "open": {
        // open(tab, page): link opened in a new tab from the current tab
        addNode(a, b, tabs.get(current), "opened");
        break;
      }
      case "switch":
      case "newtab-switch": {
        const from = tabs.get(current);
        const to = tabs.get(a);
        if (from != null && to != null && from !== to) {
          edges.push({ id: nextId++, sessionId, from, to, type: op, time });
        }
        current = a;
        break;
      }
    }
  }
  return { nodes, edges, session: { id: sessionId, started: start } };
}

const HOUR = 60 * 60 * 1000;

function buildDemo() {
  const now = Date.now();
  const work = [
    simulate("work", 1, now - 26 * HOUR, [
      ["new", 1, "gmail"],
      ["new", 2, "cal"],
      ["switch", 1],
      ["new", 3, "slack"],
      ["open", 4, "linear"],
      ["switch", 4],
      ["go", 4, "linearBoard"],
      ["newtab-switch", 1],
      ["switch", 3],
    ]),
    simulate("work", 2, now - 3 * HOUR, [
      ["new", 1, "slack"],
      ["open", 2, "ghPr"],
      ["switch", 2],
      ["go", 2, "ghRepo"],
      ["go", 2, "ghIssues"],
      ["go", 2, "ghIssue"],
      ["back", 2, "ghIssues"],
      ["new", 3, "searchfox"],
      ["go", 3, "searchfoxFile"],
      ["new", 4, "google"],
      ["go", 4, "so"],
      ["open", 5, "mdn"],
      ["switch", 5],
      ["go", 5, "mdnCtx"],
      ["switch", 3],
      ["switch", 2],
      ["newtab-switch", 1],
      ["new", 6, "docs"],
      ["switch", 5],
      ["switch", 6],
      ["open", 7, "linear"],
      ["switch", 7],
      ["switch", 1],
      ["typed", 1, "gmail"],
      ["switch", 6],
    ]),
  ];
  const personal = [
    simulate("personal", 3, now - 5 * HOUR, [
      ["new", 1, "hn"],
      ["open", 2, "hnItem"],
      ["switch", 2],
      ["go", 2, "blog"],
      ["open", 3, "wiki"],
      ["switch", 3],
      ["go", 3, "wiki2"],
      ["back", 3, "wiki"],
      ["new", 4, "yt"],
      ["go", 4, "ytVid"],
      ["go", 4, "ytVid2"],
      ["switch", 2],
      ["switch", 4],
      ["new", 5, "reddit"],
      ["newtab-switch", 1],
      ["typed", 1, "arc"],
    ]),
  ];
  const merge = runs => ({
    nodes: runs.flatMap(r => r.nodes),
    edges: runs.flatMap(r => r.edges),
    sessions: runs.map(r => r.session),
    truncated: false,
  });
  return { work: merge(work), personal: merge(personal) };
}

let gDemo = null;

export const DemoSource = {
  isDemo: true,
  lastView: "tree",
  async listSpaces() {
    return [
      { spaceId: "work", name: "Work", icon: "💼" },
      { spaceId: "personal", name: "Personal", icon: "🏠" },
    ];
  },
  async query({ spaceId, since = 0 }) {
    gDemo ??= buildDemo();
    const data = gDemo[spaceId] ?? { nodes: [], edges: [], sessions: [] };
    const nodes = data.nodes.filter(n => n.time >= since);
    const ids = new Set(nodes.map(n => n.id));
    return {
      nodes,
      edges: data.edges.filter(e => ids.has(e.from) && ids.has(e.to)),
      sessions: data.sessions,
      truncated: false,
    };
  },
  open(url) {
    window.open(url, "_blank", "noopener");
  },
  favicon() {
    return null;
  },
  async clear() {},
  spaceTheme(spaceId) {
    return {
      work: {
        gradient:
          "linear-gradient(135deg, rgb(52, 40, 92) 0%, rgb(24, 52, 86) 100%)",
        isDarkMode: true,
        accent: "rgb(150, 130, 255)",
        text: "rgba(240, 238, 255, 0.95)",
      },
      personal: {
        gradient:
          "linear-gradient(135deg, rgb(196, 128, 156) 0%, rgb(170, 118, 142) 100%)",
        isDarkMode: false,
        accent: "rgb(120, 40, 80)",
        text: "rgba(40, 20, 30, 0.9)",
      },
    }[spaceId];
  },
};
