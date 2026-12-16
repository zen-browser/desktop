// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import {
  averageBackground,
  displayTitle,
  edgeStyle,
  hslToRgb,
  readableColor,
} from "./history-tree-model.mjs";

/**
 * A small force-directed graph on a canvas: pages repel each other, edges
 * pull like springs, and pages of the same site drift towards each other.
 * No library, so nothing extra ships with the browser.
 *
 * Interactions: wheel to zoom, drag the background to pan, drag a page to
 * move it, hover for details, click to select (highlights its neighbours),
 * double-click or Enter to open the selected page.
 */
export class HistoryGraphView {
  #canvas;
  #ctx;
  #tooltip;
  #callbacks;
  #vertices = [];
  #links = [];
  #byId = new Map();
  #neighbours = new Map();
  #view = { x: 0, y: 0, scale: 1 };
  #alpha = 0;
  #frame = 0;
  #hover = null;
  #selected = null;
  #drag = null;
  #dpr = 1;
  #resizeObserver;
  #colors = {};
  #readable = new Map();

  /**
   * An edge or site colour adjusted to stand out from this background.
   *
   * @param {string} color The colour to adjust.
   * @returns {string} The adjusted colour.
   */
  #readableColor(color) {
    let result = this.#readable.get(color);
    if (!result) {
      result = readableColor(color, this.#colors.background);
      this.#readable.set(color, result);
    }
    return result;
  }

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {HTMLElement} tooltip
   * @param {object} callbacks
   * @param {Function} callbacks.onOpen - Called with a vertex to open it.
   * @param {Function} [callbacks.onSelect] - Called with a vertex or null.
   */
  constructor(canvas, tooltip, callbacks) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext("2d");
    this.#tooltip = tooltip;
    this.#callbacks = callbacks;
    this.#bindEvents();
    this.#resizeObserver = new ResizeObserver(() => this.#resize());
    this.#resizeObserver.observe(canvas);
    this.#readColors();
    matchMedia("(prefers-color-scheme: dark)").addEventListener(
      "change",
      () => {
        this.#readColors();
        this.#draw();
      }
    );
  }

  #readColors() {
    const style = getComputedStyle(this.#canvas);
    const root = getComputedStyle(document.documentElement);
    const background = averageBackground(
      root.getPropertyValue("--ht-space-gradient"),
      root.getPropertyValue("--ht-bg")
    );
    this.#readable = new Map();
    this.#colors = {
      background,
      halo: `rgba(${background.map(Math.round).join(", ")}, 0.75)`,
      text: style.getPropertyValue("--ht-text").trim() || "#222",
      muted: style.getPropertyValue("--ht-muted").trim() || "#888",
      bg: style.getPropertyValue("--ht-bg").trim() || "#fff",
      dark:
        document.documentElement.dataset.scheme === "dark" ||
        (document.documentElement.dataset.scheme !== "light" &&
          matchMedia("(prefers-color-scheme: dark)").matches),
    };
  }

  /** Re-reads colours after the page's theme changed. */
  refreshColors() {
    this.#readColors();
    this.#draw();
  }

  /**
   * Replaces what the graph shows, keeping positions of pages it already had.
   *
   * @param {{vertices: object[], links: object[]}} graph
   */
  setData({ vertices, links }) {
    const previous = this.#byId;
    this.#byId = new Map();
    // Seed new pages near a page of the same site, or on a spiral.
    const siteAnchor = new Map();
    for (const v of previous.values()) {
      siteAnchor.set(v.site, v);
    }
    this.#vertices = vertices.map((v, i) => {
      const old = previous.get(v.id);
      const anchor = siteAnchor.get(v.site);
      const angle = i * 2.399963;
      const radius = 12 * Math.sqrt(i + 1);
      const vertex = {
        ...v,
        x:
          old?.x ??
          (anchor
            ? anchor.x + (Math.random() - 0.5) * 40
            : Math.cos(angle) * radius),
        y:
          old?.y ??
          (anchor
            ? anchor.y + (Math.random() - 0.5) * 40
            : Math.sin(angle) * radius),
        vx: 0,
        vy: 0,
        fixed: false,
        radius: 4 + 3 * Math.sqrt(v.visits),
      };
      this.#byId.set(v.id, vertex);
      siteAnchor.set(v.site, vertex);
      return vertex;
    });
    this.#links = links
      .map(l => ({
        ...l,
        source: this.#byId.get(l.source),
        target: this.#byId.get(l.target),
      }))
      .filter(l => l.source && l.target);

    // Edges both ways between the same two pages get bent apart so both show.
    const pairCount = new Map();
    for (const link of this.#links) {
      const key = [link.source.id, link.target.id].sort().join("\n");
      const n = pairCount.get(key) ?? 0;
      pairCount.set(key, n + 1);
      link.bend = n;
    }

    this.#neighbours = new Map(this.#vertices.map(v => [v, new Set()]));
    for (const link of this.#links) {
      this.#neighbours.get(link.source).add(link.target);
      this.#neighbours.get(link.target).add(link.source);
    }
    if (this.#selected) {
      this.#selected = this.#byId.get(this.#selected.id) ?? null;
    }
    this.#hover = null;
    if (!previous.size) {
      this.#view = { x: 0, y: 0, scale: 1 };
    }
    this.#reheat(1);
  }

  destroy() {
    cancelAnimationFrame(this.#frame);
    this.#resizeObserver.disconnect();
  }

  // --- simulation -------------------------------------------------------------

  #reheat(alpha = 0.5) {
    this.#alpha = Math.max(this.#alpha, alpha);
    if (!this.#frame) {
      this.#frame = requestAnimationFrame(() => this.#tick());
    }
  }

  #tick() {
    this.#frame = 0;
    // A few steps per frame settles big graphs faster.
    const steps = this.#vertices.length > 300 ? 1 : 3;
    for (let i = 0; i < steps && this.#alpha > 0.005; i++) {
      this.#step();
    }
    this.#draw();
    if (this.#alpha > 0.005 || this.#drag) {
      this.#frame = requestAnimationFrame(() => this.#tick());
    }
  }

  #step() {
    const vertices = this.#vertices;
    const alpha = this.#alpha;
    const n = vertices.length;

    // Repulsion between every pair.
    for (let i = 0; i < n; i++) {
      const a = vertices[i];
      for (let j = i + 1; j < n; j++) {
        const b = vertices[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 0.01) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
          d2 = 0.25;
        }
        if (d2 > 250000) {
          continue;
        }
        const force = (500 * alpha) / d2;
        const fx = dx * force;
        const fy = dy * force;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    // Springs along edges. Navigation edges are shorter than switches, so
    // a tab's own path stays together and switches stretch across.
    for (const link of this.#links) {
      const { source: a, target: b } = link;
      if (a === b) {
        continue;
      }
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const rest = edgeStyle(link.type).isSwitch ? 90 : 45;
      const strength = edgeStyle(link.type).isSwitch ? 0.02 : 0.06;
      const k = ((d - rest) / d) * strength * alpha * Math.min(3, link.count);
      a.vx += dx * k;
      a.vy += dy * k;
      b.vx -= dx * k;
      b.vy -= dy * k;
    }

    // Pages of one site pull towards that site's centre.
    const centres = new Map();
    for (const v of vertices) {
      const c = centres.get(v.site) ?? { x: 0, y: 0, n: 0 };
      c.x += v.x;
      c.y += v.y;
      c.n++;
      centres.set(v.site, c);
    }
    for (const v of vertices) {
      const c = centres.get(v.site);
      if (c.n > 1) {
        v.vx += (c.x / c.n - v.x) * 0.03 * alpha;
        v.vy += (c.y / c.n - v.y) * 0.03 * alpha;
      }
      // Weak gravity keeps disconnected pieces on screen.
      v.vx -= v.x * 0.004 * alpha;
      v.vy -= v.y * 0.004 * alpha;
    }

    for (const v of vertices) {
      if (v.fixed) {
        v.vx = v.vy = 0;
        continue;
      }
      v.vx *= 0.6;
      v.vy *= 0.6;
      v.x += Math.max(-30, Math.min(30, v.vx));
      v.y += Math.max(-30, Math.min(30, v.vy));
    }
    this.#alpha *= 0.985;
  }

  // --- drawing ------------------------------------------------------------------

  #resize() {
    this.#dpr = window.devicePixelRatio || 1;
    const { width, height } = this.#canvas.getBoundingClientRect();
    this.#canvas.width = Math.max(1, Math.round(width * this.#dpr));
    this.#canvas.height = Math.max(1, Math.round(height * this.#dpr));
    this.#draw();
  }

  #toWorld(clientX, clientY) {
    const rect = this.#canvas.getBoundingClientRect();
    const v = this.#view;
    return [
      (clientX - rect.left - rect.width / 2 - v.x) / v.scale,
      (clientY - rect.top - rect.height / 2 - v.y) / v.scale,
    ];
  }

  #vertexFill(v, alpha = 1) {
    const light = this.#colors.dark ? 62 : 52;
    const rgb = hslToRgb([v.hue, 0.62, light / 100]).map(Math.round);
    const color = this.#readableColor(`rgb(${rgb.join(", ")})`);
    return color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
  }

  #draw() {
    const ctx = this.#ctx;
    const { width, height } = this.#canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const dpr = this.#dpr;
    const v = this.#view;
    ctx.setTransform(
      v.scale * dpr,
      0,
      0,
      v.scale * dpr,
      width / 2 + v.x * dpr,
      height / 2 + v.y * dpr
    );

    const focused = this.#selected ?? this.#hover;
    const focusSet = focused ? this.#neighbours.get(focused) : null;
    const isDim = vertex =>
      focused && vertex !== focused && !focusSet?.has(vertex);

    for (const link of this.#links) {
      const dim = focused && link.source !== focused && link.target !== focused;
      this.#drawLink(link, dim ? 0.12 : 0.85);
    }

    for (const vertex of this.#vertices) {
      const dim = isDim(vertex);
      ctx.beginPath();
      ctx.arc(vertex.x, vertex.y, vertex.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.#vertexFill(vertex, dim ? 0.2 : 1);
      ctx.fill();
      if (vertex === this.#selected || vertex.match) {
        ctx.lineWidth = 2.5 / v.scale;
        ctx.strokeStyle =
          vertex.match && vertex !== this.#selected
            ? "#f5c518"
            : this.#colors.text;
        ctx.stroke();
      }
    }

    // Labels: big pages always, everything when zoomed in, plus focus.
    ctx.font = `${12 / v.scale}px system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    for (const vertex of this.#vertices) {
      const show =
        vertex === focused ||
        focusSet?.has(vertex) ||
        (!focused &&
          (this.#vertices.length <= 80 || vertex.visits >= 3 || v.scale > 1.6));
      if (!show || isDim(vertex)) {
        continue;
      }
      const label = truncate(displayTitle(vertex), 34);
      const x = vertex.x + vertex.radius + 4 / v.scale;
      // A soft halo in the background colour keeps labels readable where
      // they cross edges or a busy gradient.
      ctx.globalAlpha = vertex === focused ? 1 : 0.9;
      ctx.lineJoin = "round";
      ctx.lineWidth = 3 / v.scale;
      ctx.strokeStyle = this.#colors.halo;
      ctx.strokeText(label, x, vertex.y);
      ctx.fillStyle = this.#colors.text;
      ctx.fillText(label, x, vertex.y);
      ctx.globalAlpha = 1;
    }
  }

  #drawLink(link, alpha) {
    const ctx = this.#ctx;
    const scale = this.#view.scale;
    const { source: a, target: b } = link;
    const color = this.#readableColor(edgeStyle(link.type).color);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = (1 + Math.log2(link.count)) / scale;
    if (edgeStyle(link.type).isSwitch) {
      ctx.setLineDash([4 / scale, 3 / scale]);
    }

    if (a === b) {
      ctx.beginPath();
      ctx.arc(a.x + a.radius, a.y - a.radius, a.radius * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      return;
    }

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    // Bend: alternate sides for the 2nd, 3rd... edge between a pair, and
    // always bend the reverse direction the other way.
    const sign = a.id < b.id ? 1 : -1;
    const bend = (link.bend ? 18 * Math.ceil(link.bend / 2) : 8) * sign;
    const mx = (a.x + b.x) / 2 - (dy / d) * bend;
    const my = (a.y + b.y) / 2 + (dx / d) * bend;

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrow head where the curve meets the target's circle.
    const tx = b.x - mx;
    const ty = b.y - my;
    const td = Math.sqrt(tx * tx + ty * ty) || 1;
    const ux = tx / td;
    const uy = ty / td;
    const tipX = b.x - ux * (b.radius + 1.5 / scale);
    const tipY = b.y - uy * (b.radius + 1.5 / scale);
    const size = 6 / scale;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(
      tipX - ux * size - uy * size * 0.55,
      tipY - uy * size + ux * size * 0.55
    );
    ctx.lineTo(
      tipX - ux * size + uy * size * 0.55,
      tipY - uy * size - ux * size * 0.55
    );
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // --- interaction ------------------------------------------------------------

  #vertexAt(clientX, clientY) {
    const [x, y] = this.#toWorld(clientX, clientY);
    const slop = 4 / this.#view.scale;
    for (let i = this.#vertices.length - 1; i >= 0; i--) {
      const v = this.#vertices[i];
      const r = v.radius + slop;
      if ((v.x - x) ** 2 + (v.y - y) ** 2 <= r * r) {
        return v;
      }
    }
    return null;
  }

  #bindEvents() {
    const canvas = this.#canvas;
    canvas.addEventListener(
      "wheel",
      e => {
        e.preventDefault();
        const [wx, wy] = this.#toWorld(e.clientX, e.clientY);
        const factor = Math.exp(-e.deltaY * 0.0015);
        const scale = Math.min(6, Math.max(0.15, this.#view.scale * factor));
        const rect = canvas.getBoundingClientRect();
        // Keep the point under the cursor still.
        this.#view.x = e.clientX - rect.left - rect.width / 2 - wx * scale;
        this.#view.y = e.clientY - rect.top - rect.height / 2 - wy * scale;
        this.#view.scale = scale;
        this.#draw();
      },
      { passive: false }
    );

    canvas.addEventListener("pointerdown", e => {
      canvas.setPointerCapture(e.pointerId);
      const vertex = this.#vertexAt(e.clientX, e.clientY);
      this.#drag = {
        vertex,
        startX: e.clientX,
        startY: e.clientY,
        viewX: this.#view.x,
        viewY: this.#view.y,
        moved: false,
      };
      if (vertex) {
        vertex.fixed = true;
      }
    });

    canvas.addEventListener("pointermove", e => {
      const drag = this.#drag;
      if (drag) {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (Math.abs(dx) + Math.abs(dy) > 3) {
          drag.moved = true;
        }
        if (drag.vertex) {
          const [x, y] = this.#toWorld(e.clientX, e.clientY);
          drag.vertex.x = x;
          drag.vertex.y = y;
          this.#reheat(0.3);
        } else {
          this.#view.x = drag.viewX + dx;
          this.#view.y = drag.viewY + dy;
          this.#draw();
        }
        return;
      }
      const vertex = this.#vertexAt(e.clientX, e.clientY);
      if (vertex !== this.#hover) {
        this.#hover = vertex;
        canvas.style.cursor = vertex ? "pointer" : "grab";
        this.#draw();
      }
      this.#showTooltip(vertex, e);
    });

    const endDrag = e => {
      const drag = this.#drag;
      this.#drag = null;
      if (!drag) {
        return;
      }
      if (drag.vertex) {
        drag.vertex.fixed = false;
      }
      if (!drag.moved) {
        this.select(this.#vertexAt(e.clientX, e.clientY));
      }
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", () => {
      this.#hover = null;
      this.#tooltip.hidden = true;
      this.#draw();
    });
    canvas.addEventListener("dblclick", e => {
      const vertex = this.#vertexAt(e.clientX, e.clientY);
      if (vertex) {
        this.#callbacks.onOpen(vertex);
      }
    });
  }

  /**
   * Select a page (or null), as a click would.
   *
   * @param {object|null} vertex The page to select.
   */
  select(vertex) {
    this.#selected = vertex;
    this.#callbacks.onSelect?.(vertex);
    this.#draw();
  }

  get selected() {
    return this.#selected;
  }

  /**
   * Arrow keys walk to the nearest neighbour in that direction.
   *
   * @param {number} dx -1, 0 or 1 horizontally.
   * @param {number} dy -1, 0 or 1 vertically.
   */
  moveSelection(dx, dy) {
    const from = this.#selected ?? this.#vertices[0];
    if (!from) {
      return;
    }
    if (!this.#selected) {
      this.select(from);
      return;
    }
    const pool = this.#neighbours.get(from)?.size
      ? [...this.#neighbours.get(from)]
      : this.#vertices;
    let best = null;
    let bestScore = Infinity;
    for (const v of pool) {
      if (v === from) {
        continue;
      }
      const vx = v.x - from.x;
      const vy = v.y - from.y;
      const along = vx * dx + vy * dy;
      if (along <= 0) {
        continue;
      }
      const across = Math.abs(vx * dy - vy * dx);
      const score = along + across * 2;
      if (score < bestScore) {
        bestScore = score;
        best = v;
      }
    }
    if (best) {
      this.select(best);
    }
  }

  /** Zoom so everything fits. */
  fit() {
    if (!this.#vertices.length) {
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const v of this.#vertices) {
      minX = Math.min(minX, v.x - v.radius);
      minY = Math.min(minY, v.y - v.radius);
      maxX = Math.max(maxX, v.x + v.radius + 120);
      maxY = Math.max(maxY, v.y + v.radius);
    }
    const rect = this.#canvas.getBoundingClientRect();
    const scale = Math.min(
      2,
      Math.max(
        0.15,
        Math.min(
          rect.width / (maxX - minX + 40),
          rect.height / (maxY - minY + 40)
        )
      )
    );
    this.#view.scale = scale;
    this.#view.x = -((minX + maxX) / 2) * scale;
    this.#view.y = -((minY + maxY) / 2) * scale;
    this.#draw();
  }

  /**
   * Lets the simulation run to rest without animating (for first load).
   *
   * @param {number} [maxSteps] The most simulation steps to run.
   */
  settle(maxSteps = 400) {
    for (let i = 0; i < maxSteps && this.#alpha > 0.02; i++) {
      this.#step();
    }
    this.fit();
  }

  #showTooltip(vertex, mouseEvent) {
    const tip = this.#tooltip;
    if (!vertex) {
      tip.hidden = true;
      return;
    }
    tip.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = displayTitle(vertex);
    const url = document.createElement("div");
    url.className = "ht-tooltip-url";
    url.textContent = vertex.url;
    const meta = document.createElement("div");
    meta.className = "ht-tooltip-meta";
    const degree = this.#neighbours.get(vertex)?.size ?? 0;
    meta.textContent = `${vertex.visits} visit${vertex.visits === 1 ? "" : "s"} · ${degree} connected page${degree === 1 ? "" : "s"}`;
    tip.append(title, url, meta);
    tip.hidden = false;
    const rect = this.#canvas.getBoundingClientRect();
    const x = Math.min(mouseEvent.clientX - rect.left + 14, rect.width - 280);
    const y = Math.min(mouseEvent.clientY - rect.top + 14, rect.height - 80);
    tip.style.transform = `translate(${x}px, ${y}px)`;
  }
}

function truncate(text, max) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}
