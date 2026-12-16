// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

/**
 * Pure data shaping for about:historytree: no DOM, no Gecko. Takes the rows
 * the store returns and builds the tree (one node per visit) and the graph
 * (one node per exact URL, which is where cycles appear).
 */

/** How each edge type is labelled and coloured. Order is the legend order. */
export const EDGE_STYLES = Object.freeze({
  root: { label: "Start", color: "#8a8f98", isSwitch: false },
  link: { label: "Link", color: "#4c8df6", isSwitch: false },
  typed: { label: "Typed", color: "#9b6cf0", isSwitch: false },
  bookmark: { label: "Bookmark", color: "#e0a526", isSwitch: false },
  "new-tab": { label: "New tab", color: "#22a67a", isSwitch: false },
  opened: { label: "Opened in tab", color: "#18a3b8", isSwitch: false },
  glance: { label: "Glance", color: "#5cc0e8", isSwitch: false },
  back: { label: "Back", color: "#b0b4bb", isSwitch: false },
  forward: { label: "Forward", color: "#9ea3ab", isSwitch: false },
  reload: { label: "Reload", color: "#c7cacf", isSwitch: false },
  "in-page": { label: "In-page", color: "#7fa7e8", isSwitch: false },
  restore: { label: "Restored", color: "#a58b6f", isSwitch: false },
  switch: { label: "Tab switch", color: "#e5604d", isSwitch: true },
  "newtab-switch": { label: "Cmd+T switch", color: "#e8862f", isSwitch: true },
  "close-switch": { label: "After close", color: "#c98b85", isSwitch: true },
  "space-switch": { label: "Space switch", color: "#d06fb0", isSwitch: true },
});

export function edgeStyle(type) {
  return (
    EDGE_STYLES[type] ?? { label: type, color: "#8a8f98", isSwitch: false }
  );
}

/**
 * A stable hue for a site, so every page of one site shares a colour.
 *
 * @param {string} host
 * @returns {number} Hue in degrees.
 */
export function hostHue(host) {
  const site = siteOf(host);
  let hash = 2166136261;
  for (let i = 0; i < site.length; i++) {
    hash ^= site.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 360;
}

/**
 * "mail.google.com" -> "google.com". Good enough without the PSL.
 *
 * @param {string} host The host name.
 * @returns {string} The site it belongs to.
 */
export function siteOf(host) {
  const parts = (host || "").replace(/^www\./, "").split(".");
  if (parts.length <= 2) {
    return parts.join(".");
  }
  const secondLevel = parts.at(-2);
  // co.uk, com.au, ...
  if (secondLevel.length <= 3 && parts.at(-1).length === 2) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

export function displayTitle(node) {
  if (node.title) {
    return node.title;
  }
  try {
    const url = new URL(node.url);
    return url.host + (url.pathname === "/" ? "" : url.pathname);
  } catch {
    return node.url;
  }
}

// Same-tab moves that continue a tab's path rather than branch off it.
const CONTINUATION_TYPES = new Set([
  "link",
  "typed",
  "bookmark",
  "back",
  "forward",
  "reload",
  "in-page",
]);

function matchesSearch(node, query) {
  return (
    (node.title ?? "").toLowerCase().includes(query) ||
    node.url.toLowerCase().includes(query)
  );
}

/**
 * Builds the visit forest.
 *
 * A node whose own edge type is hidden is folded into its parent: its
 * children move up, and switch edges to or from it are drawn from its
 * nearest shown ancestor. This is how the filters turn the noise down.
 *
 * @param {object} data - What the store's query() returned.
 * @param {object} [options]
 * @param {Set<string>} [options.hidden] - Edge types to hide.
 * @param {string} [options.search] - Only keep branches containing this.
 * @returns {{sessions: {id: number, started: number, roots: object[]}[], shown: number}}
 */
export function buildTree(data, { hidden = new Set(), search = "" } = {}) {
  const byId = new Map();
  for (const node of data.nodes) {
    byId.set(node.id, {
      node,
      children: [],
      next: null,
      switches: [],
      parent: null,
      match: false,
    });
  }

  // Nearest ancestor that is shown, or null if the node is a top level one.
  const shownCache = new Map();
  const shownFor = id => {
    if (shownCache.has(id)) {
      return shownCache.get(id);
    }
    let current = byId.get(id);
    const seen = new Set();
    while (
      current &&
      current.node.edgeType !== "root" &&
      hidden.has(current.node.edgeType) &&
      !seen.has(current.node.id)
    ) {
      seen.add(current.node.id);
      current = byId.get(current.node.parentId);
    }
    const result = current ?? null;
    shownCache.set(id, result);
    return result;
  };

  const tops = [];
  for (const item of byId.values()) {
    if (shownFor(item.node.id) !== item) {
      continue;
    }
    const parentItem =
      item.node.parentId === null ? null : shownFor(item.node.parentId);
    if (parentItem && parentItem !== item) {
      item.parent = parentItem;
      parentItem.children.push(item);
    } else {
      tops.push(item);
    }
  }

  for (const edge of data.edges) {
    if (!edgeStyle(edge.type).isSwitch || hidden.has(edge.type)) {
      continue;
    }
    const from = shownFor(edge.from);
    const to = shownFor(edge.to);
    if (from && to && from !== to) {
      from.switches.push({ edge, target: to });
    }
  }

  const byTime = (a, b) => a.node.time - b.node.time;
  for (const item of byId.values()) {
    item.children.sort(byTime);
    item.switches.sort((a, b) => a.edge.time - b.edge.time);
  }
  tops.sort(byTime);

  // A tab's own path reads top to bottom at one depth: the first same-tab
  // navigation becomes the item's `next`, and only real branches (new tabs,
  // links opened in a tab, a second path after going back) indent.
  for (const item of byId.values()) {
    const index = item.children.findIndex(
      child =>
        child.node.tabId === item.node.tabId &&
        CONTINUATION_TYPES.has(child.node.edgeType)
    );
    if (index !== -1) {
      item.next = item.children.splice(index, 1)[0];
    }
  }

  let roots = tops;
  const query = search.trim().toLowerCase();
  if (query) {
    // Returns the item if its chain or branches hold a match, else the next
    // matching item along its chain, else null.
    const keep = item => {
      if (!item) {
        return null;
      }
      item.match = matchesSearch(item.node, query);
      item.children = item.children.map(keep).filter(Boolean);
      item.next = keep(item.next);
      if (item.match || item.children.length) {
        return item;
      }
      return item.next;
    };
    roots = tops.map(keep).filter(Boolean);
  }

  let shown = 0;
  const count = item => {
    shown++;
    item.children.forEach(count);
    if (item.next) {
      count(item.next);
    }
  };
  roots.forEach(count);

  const sessionsById = new Map(
    (data.sessions ?? []).map(s => [s.id, { ...s, roots: [] }])
  );
  for (const root of roots) {
    let session = sessionsById.get(root.node.sessionId);
    if (!session) {
      session = { id: root.node.sessionId, started: root.node.time, roots: [] };
      sessionsById.set(session.id, session);
    }
    session.roots.push(root);
  }
  const sessions = [...sessionsById.values()]
    .filter(s => s.roots.length)
    .sort((a, b) => b.started - a.started);
  return { sessions, shown };
}

/**
 * Builds the page graph: one vertex per exact URL, one link per
 * (from page, to page, edge type) with a count.
 *
 * @param {object} data - What the store's query() returned.
 * @param {object} [options]
 * @param {Set<string>} [options.hidden] - Edge types to hide.
 * @param {string} [options.search] - Highlight pages containing this.
 * @param {number} [options.maxVertices] - Keep the most visited pages.
 * @returns {{vertices: object[], links: object[], truncated: boolean}}
 */
export function buildGraph(
  data,
  { hidden = new Set(), search = "", maxVertices = 800 } = {}
) {
  const query = search.trim().toLowerCase();
  const byUrl = new Map();
  const urlOfNode = new Map();
  for (const node of data.nodes) {
    urlOfNode.set(node.id, node.url);
    let vertex = byUrl.get(node.url);
    if (!vertex) {
      vertex = {
        id: node.url,
        url: node.url,
        host: node.host,
        site: siteOf(node.host),
        hue: hostHue(node.host),
        title: null,
        visits: 0,
        lastVisit: 0,
        match: false,
      };
      byUrl.set(node.url, vertex);
    }
    vertex.visits++;
    if (node.time >= vertex.lastVisit) {
      vertex.lastVisit = node.time;
      vertex.title = node.title ?? vertex.title;
    }
    if (query && matchesSearch(node, query)) {
      vertex.match = true;
    }
  }

  let vertices = [...byUrl.values()];
  let truncated = false;
  if (vertices.length > maxVertices) {
    truncated = true;
    vertices.sort((a, b) => b.visits - a.visits || b.lastVisit - a.lastVisit);
    vertices = vertices.slice(0, maxVertices);
  }
  const kept = new Set(vertices.map(v => v.url));

  const linksByKey = new Map();
  for (const edge of data.edges) {
    if (hidden.has(edge.type)) {
      continue;
    }
    const from = urlOfNode.get(edge.from);
    const to = urlOfNode.get(edge.to);
    if (!from || !to || !kept.has(from) || !kept.has(to)) {
      continue;
    }
    const key = `${from}\n${to}\n${edge.type}`;
    let link = linksByKey.get(key);
    if (!link) {
      link = { source: from, target: to, type: edge.type, count: 0 };
      linksByKey.set(key, link);
    }
    link.count++;
  }
  const links = [...linksByKey.values()];

  // Drop pages that only exist through hidden edges, so filters thin the
  // picture instead of leaving a cloud of loose dots. Roots always stay.
  if (hidden.size) {
    const linked = new Set();
    for (const link of links) {
      linked.add(link.source);
      linked.add(link.target);
    }
    const rootUrls = new Set(
      data.nodes.filter(n => n.edgeType === "root").map(n => n.url)
    );
    vertices = vertices.filter(v => linked.has(v.url) || rootUrls.has(v.url));
  }

  return { vertices, links, truncated };
}

/**
 * Visible rows of a rendered tree in order, for arrow-key navigation.
 *
 * @param {object[]} sessions The rendered sessions.
 * @param {Set<number>} collapsed Ids of collapsed nodes.
 * @returns {object[]} The visible items, top to bottom.
 */
export function flattenVisible(sessions, collapsed) {
  const rows = [];
  const walk = item => {
    rows.push(item);
    if (!collapsed.has(item.node.id)) {
      item.children.forEach(walk);
    }
    if (item.next) {
      walk(item.next);
    }
  };
  for (const session of sessions) {
    session.roots.forEach(walk);
  }
  return rows;
}

// --- colour contrast ---------------------------------------------------------
// Edge and site colours are fixed hues, so on a space's own gradient some of
// them nearly vanish (pastel blue on pink, say). These helpers nudge a colour
// lighter or darker until it stands out from the background behind it.

/**
 * Every colour written in a CSS value (hex, rgb() or rgba()), as [r, g, b, a].
 *
 * @param {string} text - A colour or a gradient.
 * @returns {number[][]}
 */
export function parseColors(text) {
  const colors = [];
  const pattern =
    /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)|#([0-9a-f]{3,8})\b/gi;
  for (const match of (text ?? "").matchAll(pattern)) {
    if (match[5]) {
      let hex = match[5];
      if (hex.length <= 4) {
        hex = [...hex].map(c => c + c).join("");
      }
      const n = parseInt(hex.slice(0, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1;
      colors.push([(n >> 16) & 255, (n >> 8) & 255, n & 255, a]);
    } else {
      let a = match[4] === undefined ? 1 : parseFloat(match[4]);
      if (match[4]?.endsWith("%")) {
        a /= 100;
      }
      colors.push([+match[1], +match[2], +match[3], a]);
    }
  }
  return colors;
}

/**
 * The average colour of a background: the gradient's stops laid over the
 * page's base colour.
 *
 * @param {string} gradient - The space gradient, or "".
 * @param {string} base - The solid colour underneath.
 * @returns {number[]} [r, g, b]
 */
export function averageBackground(gradient, base) {
  const [baseColor = [255, 255, 255, 1]] = parseColors(base);
  const stops = parseColors(gradient);
  if (!stops.length) {
    return baseColor.slice(0, 3);
  }
  const sum = [0, 0, 0];
  for (const [r, g, b, a] of stops) {
    sum[0] += r * a + baseColor[0] * (1 - a);
    sum[1] += g * a + baseColor[1] * (1 - a);
    sum[2] += b * a + baseColor[2] * (1 - a);
  }
  return sum.map(v => v / stops.length);
}

function luminance([r, g, b]) {
  const channel = v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) {
    h = (g - b) / d + (g < b ? 6 : 0);
  } else if (max === g) {
    h = (b - r) / d + 2;
  } else {
    h = (r - g) / d + 4;
  }
  return [h * 60, s, l];
}

export function hslToRgb([h, s, l]) {
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/**
 * `color` made lighter or darker (keeping its hue) until it reaches
 * `minRatio` contrast against `background`.
 *
 * @param {string} color - Any CSS colour parseColors understands.
 * @param {number[]} background - [r, g, b]
 * @param {number} [minRatio] - 3 is WCAG's bar for graphics.
 * @returns {string} An rgb() colour.
 */
export function readableColor(color, background, minRatio = 3) {
  const [parsed] = parseColors(color);
  if (!parsed) {
    return color;
  }
  let rgb = parsed.slice(0, 3);
  if (contrastRatio(rgb, background) < minRatio) {
    const hsl = rgbToHsl(rgb);
    // Go towards whichever of black or white can stand out more here, so
    // mid-tone gradients get darker lines instead of washed-out white ones.
    const darken =
      contrastRatio([0, 0, 0], background) >=
      contrastRatio([255, 255, 255], background);
    // A little more saturation keeps darkened pastels from turning grey.
    hsl[1] = Math.min(1, hsl[1] * 1.15);
    for (let i = 0; i < 25 && contrastRatio(rgb, background) < minRatio; i++) {
      hsl[2] = Math.max(0, Math.min(1, hsl[2] + (darken ? -0.03 : 0.03)));
      rgb = hslToRgb(hsl);
    }
  }
  return `rgb(${rgb.map(Math.round).join(", ")})`;
}
