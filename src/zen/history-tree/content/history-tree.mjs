// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import {
  EDGE_STYLES,
  buildGraph,
  buildTree,
  displayTitle,
  edgeStyle,
  flattenVisible,
  averageBackground,
  hostHue,
  readableColor,
  siteOf,
} from "./history-tree-model.mjs";
import { HistoryGraphView } from "./history-tree-graph.mjs";

const DAY = 24 * 60 * 60 * 1000;

// Remembered between visits, and read by the Library's history pane to show
// a tree or a graph icon on its button.
const LAST_VIEW_PREF = "zen.history-tree.last-view";

const PRESETS = {
  all: [],
  quiet: [
    "reload",
    "in-page",
    "back",
    "forward",
    "close-switch",
    "space-switch",
  ],
  nav: ["switch", "newtab-switch", "close-switch", "space-switch"],
};

const $ = id => document.getElementById(id);

// about: pages with the system principal have no sessionStorage (it throws),
// so remember the chosen space for this page's lifetime only when it fails.
const gMemoryStore = new Map();
const pageStore = {
  get(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return gMemoryStore.get(key) ?? null;
    }
  },
  set(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      gMemoryStore.set(key, value);
    }
  },
};

/** Where the data comes from: the real store inside Zen, made-up data elsewhere. */
async function getSource() {
  const chromeWindow =
    typeof ChromeUtils !== "undefined" &&
    (window.browsingContext?.topChromeWindow ??
      window.docShell?.chromeEventHandler?.ownerGlobal);
  if (!chromeWindow) {
    return (await import("./history-tree-demo.mjs")).DemoSource;
  }
  const { ZenHistoryTreeStore } = ChromeUtils.importESModule(
    "resource:///modules/zen/historytree/ZenHistoryTreeStore.sys.mjs"
  );
  return {
    isDemo: false,
    get lastView() {
      return Services.prefs.getStringPref(LAST_VIEW_PREF, "tree");
    },
    set lastView(view) {
      Services.prefs.setStringPref(LAST_VIEW_PREF, view);
    },
    activeSpace: chromeWindow.gZenWorkspaces?.activeWorkspace ?? null,
    async listSpaces() {
      const recorded = await ZenHistoryTreeStore.listSpaces();
      const recordedIds = new Set(recorded.map(s => s.spaceId));
      const known = chromeWindow.gZenWorkspaces?.getWorkspaces?.() ?? [];
      const spaces = known.map(ws => ({
        spaceId: ws.uuid,
        name: ws.name,
        icon: ws.icon && !ws.icon.includes("/") ? ws.icon : "",
      }));
      const knownIds = new Set(spaces.map(s => s.spaceId));
      for (const id of recordedIds) {
        if (!knownIds.has(id)) {
          spaces.push({
            spaceId: id,
            name: id ? "Deleted space" : "No space",
            icon: "",
          });
        }
      }
      return spaces;
    },
    query(options) {
      return ZenHistoryTreeStore.query({
        ...options,
        limit: Services.prefs.getIntPref("zen.history-tree.max-nodes", 5000),
      });
    },
    open(url) {
      chromeWindow.switchToTabHavingURI(url, true, {
        triggeringPrincipal:
          Services.scriptSecurityManager.getSystemPrincipal(),
      });
    },
    favicon(url) {
      return "page-icon:" + url;
    },
    clear() {
      return ZenHistoryTreeStore.clearAll();
    },
    /**
     * The colours Zen paints a space with, or null for no theme.
     *
     * @param {string} spaceId
     */
    spaceTheme(spaceId) {
      try {
        const workspace =
          chromeWindow.gZenWorkspaces?.getWorkspaceFromId(spaceId);
        const picker = chromeWindow.gZenThemePicker;
        if (!workspace || !picker) {
          return null;
        }
        const theme = picker.getGradientForWorkspace(workspace);
        return {
          gradient: theme.gradient,
          isDarkMode: theme.isDarkMode,
          accent: theme.primaryColor,
          text: theme.paletteStyles?.["--toolbox-textcolor"],
        };
      } catch (e) {
        console.error("ZenHistoryTree: could not read the space theme", e);
        return null;
      }
    },
    /**
     * Calls `callback` whenever a space's theme or data changes.
     *
     * @param {Function} callback Called with no arguments.
     */
    onSpaceThemeChanged(callback) {
      const observer = () => callback();
      chromeWindow.addEventListener("ZenWorkspaceDataChanged", observer);
      Services.obs.addObserver(observer, "zen-space-gradient-update");
      window.addEventListener("unload", () => {
        chromeWindow.removeEventListener("ZenWorkspaceDataChanged", observer);
        Services.obs.removeObserver(observer, "zen-space-gradient-update");
      });
    },
  };
}

class HistoryTreePage {
  #source;
  #data = { nodes: [], edges: [], sessions: [] };
  #hidden = new Set();
  #view = "tree";
  #collapsed = new Set();
  #rows = [];
  #rowElements = new Map();
  #focusedId = null;
  #graph = null;
  #searchTimer = 0;
  #dateFormat = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  #timeFormat = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  async init() {
    this.#source = await getSource();
    document.body.classList.toggle("ht-demo", this.#source.isDemo);
    this.#buildChips();
    this.#bindControls();
    this.#source.onSpaceThemeChanged?.(() => this.#applySpaceTheme());
    await this.#loadSpaces();
    const lastView = this.#source.lastView === "graph" ? "graph" : "tree";
    this.#applyView(lastView);
    await this.reload();
    this.#focusView();
  }

  // --- data -----------------------------------------------------------------

  async #loadSpaces() {
    const select = $("ht-space");
    const spaces = await this.#source.listSpaces();
    select.replaceChildren(
      ...spaces.map(space => {
        const option = document.createElement("option");
        option.value = space.spaceId;
        option.textContent = [space.icon, space.name]
          .filter(Boolean)
          .join("  ");
        return option;
      })
    );
    const preferred = pageStore.get("ht-space") ?? this.#source.activeSpace;
    if (preferred !== null && spaces.some(s => s.spaceId === preferred)) {
      select.value = preferred;
    }
  }

  /** Paints the page with the selected space's gradient and colours. */
  #applySpaceTheme() {
    const root = document.documentElement;
    const theme = this.#source.spaceTheme?.($("ht-space").value);
    // A transparent gradient (Zen's default on macOS) means "no theme": the
    // page can't show the window's vibrancy through itself.
    if (!theme?.gradient || theme.gradient === "transparent") {
      delete root.dataset.themed;
      delete root.dataset.scheme;
      for (const prop of ["--ht-space-gradient", "--ht-accent", "--ht-text"]) {
        root.style.removeProperty(prop);
      }
    } else {
      const gradient = /gradient\(/.test(theme.gradient)
        ? theme.gradient
        : `linear-gradient(${theme.gradient}, ${theme.gradient})`;
      root.dataset.themed = "true";
      root.dataset.scheme = theme.isDarkMode ? "dark" : "light";
      root.style.setProperty("--ht-space-gradient", gradient);
      if (theme.accent) {
        root.style.setProperty("--ht-accent", theme.accent);
      }
      if (theme.text) {
        root.style.setProperty("--ht-text", theme.text);
      } else {
        root.style.removeProperty("--ht-text");
      }
    }
    this.#updateReadableColors();
    this.#graph?.refreshColors();
  }

  /**
   * Edge colours that stand out from the current background, as CSS
   * variables (--edge-<type>) that chips, badges and switch links use.
   */
  #updateReadableColors() {
    const root = document.documentElement;
    const computed = getComputedStyle(root);
    const background = averageBackground(
      computed.getPropertyValue("--ht-space-gradient"),
      computed.getPropertyValue("--ht-bg")
    );
    for (const [type, style] of Object.entries(EDGE_STYLES)) {
      root.style.setProperty(
        `--edge-${type}`,
        readableColor(style.color, background)
      );
    }
  }

  async reload() {
    this.#applySpaceTheme();
    const days = Number($("ht-range").value);
    this.#data = await this.#source.query({
      spaceId: $("ht-space").value,
      since: days ? Date.now() - days * DAY : 0,
    });
    this.render();
  }

  // --- controls ---------------------------------------------------------------

  #buildChips() {
    const container = $("ht-chips");
    for (const [type, style] of Object.entries(EDGE_STYLES)) {
      if (type === "root") {
        continue;
      }
      const chip = document.createElement("button");
      chip.className = "ht-chip";
      chip.dataset.type = type;
      chip.style.setProperty("--edge-color", `var(--edge-${type})`);
      chip.setAttribute("aria-pressed", "true");
      chip.title = style.isSwitch
        ? "Tab switch edge (no new page)"
        : "How the page was reached";
      const swatch = document.createElement("span");
      swatch.className = style.isSwitch
        ? "ht-swatch ht-swatch-dashed"
        : "ht-swatch";
      const label = document.createElement("span");
      label.textContent = style.label;
      const count = document.createElement("span");
      count.className = "ht-chip-count";
      chip.append(swatch, label, count);
      chip.addEventListener("click", () => {
        if (this.#hidden.has(type)) {
          this.#hidden.delete(type);
        } else {
          this.#hidden.add(type);
        }
        this.#syncChips();
        this.render();
      });
      container.append(chip);
    }
  }

  #syncChips() {
    for (const chip of document.querySelectorAll(".ht-chip")) {
      chip.setAttribute(
        "aria-pressed",
        String(!this.#hidden.has(chip.dataset.type))
      );
    }
    for (const button of document.querySelectorAll(".ht-preset")) {
      const preset = PRESETS[button.dataset.preset];
      const same =
        preset.length === this.#hidden.size &&
        preset.every(t => this.#hidden.has(t));
      button.setAttribute("aria-pressed", String(same));
    }
  }

  #bindControls() {
    $("ht-space").addEventListener("change", () => {
      pageStore.set("ht-space", $("ht-space").value);
      this.#collapsed.clear();
      this.reload();
    });
    $("ht-range").addEventListener("change", () => this.reload());
    $("ht-search").addEventListener("input", () => {
      clearTimeout(this.#searchTimer);
      this.#searchTimer = setTimeout(() => this.render(), 120);
    });
    $("ht-search").addEventListener("keydown", e => {
      if (e.key === "Escape") {
        e.target.value = "";
        this.render();
        this.#focusView();
      } else if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        this.#focusView();
      }
    });
    $("ht-view-tree").addEventListener("click", () => this.setView("tree"));
    $("ht-view-graph").addEventListener("click", () => this.setView("graph"));
    for (const button of document.querySelectorAll(".ht-preset")) {
      button.addEventListener("click", () => {
        this.#hidden = new Set(PRESETS[button.dataset.preset]);
        this.#syncChips();
        this.render();
      });
    }
    $("ht-refresh").addEventListener("click", () => this.reload());
    $("ht-clear").addEventListener("click", async () => {
      // eslint-disable-next-line no-alert
      if (
        !this.#source.isDemo &&
        window.confirm(
          "Delete the whole history tree? Normal browser history is not touched."
        )
      ) {
        await this.#source.clear();
        await this.reload();
      }
    });
    $("ht-fit").addEventListener("click", () => this.#graph?.fit());
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        this.reload();
      }
    });
    $("ht-tree").addEventListener("keydown", e => this.#onTreeKey(e));
    $("ht-canvas").addEventListener("keydown", e => this.#onGraphKey(e));
    document.addEventListener("keydown", e => {
      if (e.target.closest?.("input, select")) {
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        $("ht-search").focus();
      } else if (e.key === "t") {
        this.setView("tree");
      } else if (e.key === "g") {
        this.setView("graph");
      }
    });
  }

  setView(view) {
    if (view === this.#view) {
      return;
    }
    this.#applyView(view);
    this.#source.lastView = view;
    this.render();
    this.#focusView();
  }

  #applyView(view) {
    this.#view = view;
    $("ht-view-tree").setAttribute("aria-selected", String(view === "tree"));
    $("ht-view-graph").setAttribute("aria-selected", String(view === "graph"));
  }

  #focusView() {
    if (this.#view === "tree") {
      $("ht-tree").focus();
      if (!this.#focusedId && this.#rows.length) {
        this.#focusRow(this.#rows.at(-1).node.id);
      }
    } else {
      $("ht-canvas").focus();
    }
  }

  // --- rendering ----------------------------------------------------------------

  render() {
    const search = $("ht-search").value;
    const isTree = this.#view === "tree";
    $("ht-tree").hidden = !isTree;
    $("ht-graph").hidden = isTree;
    this.#updateCounts();

    if (!this.#data.nodes.length) {
      this.#showEmpty(
        "Nothing recorded for this space yet. Browse a little and come back: every page, new tab and tab switch shows up here."
      );
      return;
    }
    $("ht-empty").hidden = true;

    if (isTree) {
      this.#renderTree(search);
    } else {
      this.#renderGraph(search);
    }
  }

  #showEmpty(text) {
    $("ht-tree").hidden = true;
    $("ht-graph").hidden = true;
    $("ht-empty").hidden = false;
    $("ht-empty").textContent = text;
    $("ht-status").textContent = "";
  }

  #updateCounts() {
    const counts = new Map();
    for (const edge of this.#data.edges) {
      counts.set(edge.type, (counts.get(edge.type) ?? 0) + 1);
    }
    for (const chip of document.querySelectorAll(".ht-chip")) {
      const n = counts.get(chip.dataset.type) ?? 0;
      chip.querySelector(".ht-chip-count").textContent = n ? String(n) : "";
      chip.classList.toggle("ht-chip-empty", !n);
    }
  }

  #renderTree(search) {
    const { sessions, shown } = buildTree(this.#data, {
      hidden: this.#hidden,
      search,
    });
    const container = $("ht-tree");
    this.#rowElements.clear();
    const fragment = document.createDocumentFragment();
    const latest = sessions[0]?.id;
    for (const session of sessions) {
      const block = document.createElement("section");
      block.className = "ht-session";
      const header = document.createElement("h2");
      header.className = "ht-session-header";
      header.textContent =
        (session.id === latest ? "Latest session · " : "Session · ") +
        this.#dateFormat.format(session.started);
      const list = document.createElement("ul");
      list.className = "ht-list";
      list.setAttribute("role", "group");
      for (const root of session.roots) {
        list.append(this.#renderChain(root, search));
      }
      block.append(header, list);
      fragment.append(block);
    }
    container.replaceChildren(fragment);
    if (!sessions.length) {
      container.textContent = "No pages match.";
    }

    this.#rows = flattenVisible(sessions, search ? new Set() : this.#collapsed);
    if (!this.#rowElements.has(this.#focusedId)) {
      this.#focusedId = null;
    } else {
      this.#focusRow(this.#focusedId, false);
    }
    const switches = this.#data.edges.filter(
      e => edgeStyle(e.type).isSwitch
    ).length;
    $("ht-status").textContent =
      `${shown} of ${this.#data.nodes.length} visits · ${switches} tab switches` +
      (this.#data.truncated ? " · oldest visits not loaded" : "") +
      (this.#source.isDemo ? " · demo data" : "");
  }

  /**
   * An item followed by the rest of its tab's path, all at one depth.
   *
   * @param {object} item The first item of the chain.
   * @param {string} search The active search text, if any.
   * @returns {DocumentFragment} The rendered rows.
   */
  #renderChain(item, search) {
    const fragment = document.createDocumentFragment();
    let isFirst = true;
    for (let current = item; current; current = current.next) {
      const li = this.#renderItem(current, search);
      li.classList.toggle("ht-continued", !isFirst);
      li.classList.toggle("ht-continues", !!current.next);
      fragment.append(li);
      isFirst = false;
    }
    return fragment;
  }

  #renderItem(item, search) {
    const { node } = item;
    const li = document.createElement("li");
    li.className = "ht-item";
    li.setAttribute("role", "treeitem");

    const row = document.createElement("div");
    row.className = "ht-row";
    row.dataset.id = node.id;
    row.style.setProperty("--site-hue", hostHue(node.host));
    if (item.match) {
      row.classList.add("ht-match");
    }
    const hasChildren = !!item.children.length;
    const isCollapsed = !search && this.#collapsed.has(node.id);
    if (hasChildren) {
      li.setAttribute("aria-expanded", String(!isCollapsed));
    }

    const twisty = document.createElement("button");
    twisty.className = "ht-twisty";
    twisty.tabIndex = -1;
    twisty.setAttribute("aria-label", isCollapsed ? "Expand" : "Collapse");
    twisty.hidden = !hasChildren;
    twisty.addEventListener("click", e => {
      e.stopPropagation();
      this.#toggle(node.id);
    });

    const edge = document.createElement("span");
    const style = edgeStyle(node.edgeType);
    edge.className = "ht-edge";
    edge.style.setProperty(
      "--edge-color",
      `var(--edge-${node.edgeType}, ${style.color})`
    );
    edge.textContent = style.label;

    const icon = this.#makeIcon(node);

    const title = document.createElement("span");
    title.className = "ht-title";
    title.textContent = displayTitle(node);
    title.title = node.url;

    const host = document.createElement("span");
    host.className = "ht-host";
    host.textContent = node.host.replace(/^www\./, "");

    const time = document.createElement("time");
    time.className = "ht-time";
    time.dateTime = new Date(node.time).toISOString();
    time.textContent = this.#timeFormat.format(node.time);
    time.title = this.#dateFormat.format(node.time);

    row.append(twisty, edge, icon, title, host, time);
    if (hasChildren && isCollapsed) {
      const more = document.createElement("span");
      more.className = "ht-more";
      more.textContent = `+${countDescendants(item)}`;
      row.insertBefore(more, time);
    }
    row.addEventListener("click", () => this.#focusRow(node.id));
    row.addEventListener("dblclick", () => this.#source.open(node.url));
    li.append(row);
    this.#rowElements.set(node.id, row);

    if (item.switches.length) {
      const switches = document.createElement("div");
      switches.className = "ht-switches";
      for (const { edge: sw, target } of item.switches) {
        const link = document.createElement("button");
        link.className = "ht-switch";
        link.tabIndex = -1;
        link.style.setProperty(
          "--edge-color",
          `var(--edge-${sw.type}, ${edgeStyle(sw.type).color})`
        );
        link.textContent = `${edgeStyle(sw.type).label} → ${truncate(displayTitle(target.node), 48)}`;
        link.title = `${this.#timeFormat.format(sw.time)} · jump to that visit`;
        link.addEventListener("click", e => {
          e.stopPropagation();
          this.#revealAndFocus(target.node.id);
        });
        switches.append(link);
      }
      li.append(switches);
    }

    if (hasChildren && !isCollapsed) {
      const children = document.createElement("ul");
      children.className = "ht-list ht-children";
      children.setAttribute("role", "group");
      for (const child of item.children) {
        children.append(this.#renderChain(child, search));
      }
      li.append(children);
    }
    return li;
  }

  #makeIcon(node) {
    const letter = document.createElement("span");
    letter.className = "ht-favicon ht-favicon-letter";
    letter.textContent = (siteOf(node.host)[0] ?? "?").toUpperCase();
    const src = this.#source.favicon(node.url);
    if (!src) {
      return letter;
    }
    const img = document.createElement("img");
    img.className = "ht-favicon";
    img.alt = "";
    img.src = src;
    img.addEventListener("error", () => img.replaceWith(letter), {
      once: true,
    });
    return img;
  }

  #toggle(id) {
    if (this.#collapsed.has(id)) {
      this.#collapsed.delete(id);
    } else {
      this.#collapsed.add(id);
    }
    this.#focusedId = id;
    this.render();
  }

  #revealAndFocus(id) {
    // Expand every collapsed ancestor of the target first.
    const byId = new Map(this.#data.nodes.map(n => [n.id, n]));
    let current = byId.get(id);
    while (current?.parentId != null) {
      this.#collapsed.delete(current.parentId);
      current = byId.get(current.parentId);
    }
    this.render();
    this.#focusRow(id);
    const row = this.#rowElements.get(id);
    row?.classList.add("ht-flash");
    setTimeout(() => row?.classList.remove("ht-flash"), 900);
  }

  #focusRow(id, shouldScroll = true) {
    this.#rowElements.get(this.#focusedId)?.classList.remove("ht-focused");
    this.#focusedId = id;
    const row = this.#rowElements.get(id);
    if (!row) {
      return;
    }
    row.classList.add("ht-focused");
    $("ht-tree").setAttribute("aria-activedescendant", "");
    if (shouldScroll) {
      row.scrollIntoView({ block: "nearest" });
    }
  }

  #onTreeKey(e) {
    const rows = this.#rows;
    if (!rows.length) {
      return;
    }
    let index = rows.findIndex(r => r.node.id === this.#focusedId);
    const item = rows[index];
    switch (e.key) {
      case "ArrowDown":
        index = Math.min(rows.length - 1, index + 1);
        break;
      case "ArrowUp":
        if (index <= 0) {
          $("ht-search").focus();
          e.preventDefault();
          return;
        }
        index -= 1;
        break;
      case "ArrowRight":
        if (item?.children.length && this.#collapsed.has(item.node.id)) {
          this.#toggle(item.node.id);
          e.preventDefault();
          return;
        }
        if (item?.children.length) {
          index += 1;
        } else if (item?.switches.length) {
          // Leaf with a switch: follow it, which is the "cycle" in the tree.
          e.preventDefault();
          this.#revealAndFocus(item.switches.at(-1).target.node.id);
          return;
        }
        break;
      case "ArrowLeft":
        if (item?.children.length && !this.#collapsed.has(item.node.id)) {
          this.#toggle(item.node.id);
          e.preventDefault();
          return;
        }
        if (item?.parent) {
          // Climb to the item this branch hangs off, skipping its own tab path.
          let branchOwner = item.parent;
          let child = item;
          while (branchOwner && branchOwner.next === child) {
            child = branchOwner;
            branchOwner = branchOwner.parent;
          }
          if (branchOwner) {
            index = rows.indexOf(branchOwner);
          }
        }
        break;
      case "Home":
        index = 0;
        break;
      case "End":
        index = rows.length - 1;
        break;
      case "Enter":
        if (item) {
          this.#source.open(item.node.url);
        }
        e.preventDefault();
        return;
      default:
        return;
    }
    e.preventDefault();
    if (index < 0) {
      index = rows.length - 1;
    }
    this.#focusRow(rows[index].node.id);
  }

  // --- graph ------------------------------------------------------------------------

  #renderGraph(search) {
    const graph = buildGraph(this.#data, { hidden: this.#hidden, search });
    const firstTime = !this.#graph;
    if (!this.#graph) {
      this.#graph = new HistoryGraphView($("ht-canvas"), $("ht-tooltip"), {
        onOpen: vertex => this.#source.open(vertex.url),
        onSelect: vertex => this.#showInfo(vertex),
      });
    }
    this.#graph.setData(graph);
    if (firstTime) {
      this.#graph.settle();
    }
    const switches = graph.links
      .filter(l => edgeStyle(l.type).isSwitch)
      .reduce((n, l) => n + l.count, 0);
    $("ht-status").textContent =
      `${graph.vertices.length} pages · ${graph.links.length} connections · ${switches} tab switches` +
      (graph.truncated ? " · only the most visited pages are drawn" : "") +
      (this.#source.isDemo ? " · demo data" : "");
  }

  #showInfo(vertex) {
    const info = $("ht-info");
    if (!vertex) {
      info.hidden = true;
      return;
    }
    const visits = this.#data.nodes.filter(n => n.url === vertex.url);
    const ids = new Set(visits.map(n => n.id));
    const urlOf = new Map(this.#data.nodes.map(n => [n.id, n]));
    const outgoing = new Map();
    const incoming = new Map();
    for (const edge of this.#data.edges) {
      if (this.#hidden.has(edge.type)) {
        continue;
      }
      if (ids.has(edge.from) && urlOf.get(edge.to)) {
        const n = urlOf.get(edge.to);
        outgoing.set(n.url, n);
      }
      if (ids.has(edge.to) && urlOf.get(edge.from)) {
        const n = urlOf.get(edge.from);
        incoming.set(n.url, n);
      }
    }
    info.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = displayTitle(vertex);
    const url = document.createElement("div");
    url.className = "ht-info-url";
    url.textContent = vertex.url;
    const meta = document.createElement("div");
    meta.className = "ht-info-meta";
    meta.textContent = `${vertex.visits} visit${vertex.visits === 1 ? "" : "s"} · last ${this.#dateFormat.format(vertex.lastVisit)}`;
    const openButton = document.createElement("button");
    openButton.className = "ht-info-open";
    openButton.textContent = "Open  ↵";
    openButton.addEventListener("click", () => this.#source.open(vertex.url));
    info.append(title, url, meta, openButton);
    const section = (label, map) => {
      if (!map.size) {
        return;
      }
      const h = document.createElement("h4");
      h.textContent = label;
      const ul = document.createElement("ul");
      for (const n of [...map.values()].slice(0, 8)) {
        const li = document.createElement("li");
        li.textContent = truncate(displayTitle(n), 40);
        li.title = n.url;
        li.style.setProperty("--site-hue", hostHue(n.host));
        ul.append(li);
      }
      info.append(h, ul);
    };
    section("Came from", incoming);
    section("Went to", outgoing);
    info.hidden = false;
  }

  #onGraphKey(e) {
    const graph = this.#graph;
    if (!graph) {
      return;
    }
    const moves = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    if (moves[e.key]) {
      e.preventDefault();
      graph.moveSelection(...moves[e.key]);
    } else if (e.key === "Enter" && graph.selected) {
      this.#source.open(graph.selected.url);
    } else if (e.key === "Escape") {
      graph.select(null);
    } else if (e.key === "f") {
      graph.fit();
    }
  }
}

function countDescendants(item) {
  let n = 0;
  const walk = child => {
    for (let c = child; c; c = c.next) {
      n++;
      c.children.forEach(walk);
    }
  };
  item.children.forEach(walk);
  return n;
}

function truncate(text, max) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

new HistoryTreePage().init().catch(console.error);
