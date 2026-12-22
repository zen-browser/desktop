// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const SAMPLE_COLUMNS = 5;
const OPAQUE_THRESHOLD = 0.01;
const SCROLL_OPTIONS = { capture: true, passive: true };

function parseColor(value) {
  // Computed colours keep their colour space, such as oklch(), so let the
  // style engine turn them into sRGB.
  const color = InspectorUtils.colorToRGBA(value);
  return color && [color.r, color.g, color.b, color.a];
}

function canvasColor(document, window) {
  const rootStyle = window.getComputedStyle(document.documentElement);
  for (const element of [document.documentElement, document.body]) {
    const layer =
      element && parseColor(window.getComputedStyle(element).backgroundColor);
    if (layer?.[3] >= 1 - OPAQUE_THRESHOLD) {
      return layer;
    }
  }
  const scheme = rootStyle.colorScheme;
  const dark =
    scheme.includes("dark") &&
    (!scheme.includes("light") ||
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  return dark ? [28, 27, 34, 1] : [255, 255, 255, 1];
}

function layerOf(element, window, layers) {
  let layer = layers.get(element);
  if (layer === undefined) {
    const style = window.getComputedStyle(element);
    const color = parseColor(style.backgroundColor);
    layer = color &&
      (color[3] >= 1 || style.backgroundImage === "none") && [
        color[0],
        color[1],
        color[2],
        color[3] * parseFloat(style.opacity),
      ];
    layers.set(element, layer);
  }
  return layer;
}

function flatColorAtPoint(document, window, x, y, layers) {
  let [r, g, b] = [0, 0, 0];
  let remaining = 1;
  for (const node of window.windowUtils.nodesFromRect(
    x,
    y,
    0,
    0,
    0,
    0,
    false,
    false,
    false
  )) {
    if (node.nodeType !== node.ELEMENT_NODE) {
      continue;
    }
    const layer = layerOf(node, window, layers);
    if (!layer) {
      return null;
    }
    const alpha = layer[3] * remaining;
    r += layer[0] * alpha;
    g += layer[1] * alpha;
    b += layer[2] * alpha;
    remaining -= alpha;
    if (remaining <= OPAQUE_THRESHOLD) {
      break;
    }
  }
  if (remaining > OPAQUE_THRESHOLD) {
    const canvas = canvasColor(document, window);
    r += canvas[0] * remaining;
    g += canvas[1] * remaining;
    b += canvas[2] * remaining;
  }
  return [Math.round(r), Math.round(g), Math.round(b)];
}

export function sampleTopEdgeColor(document, window) {
  const root = document.documentElement;
  const width = root && window.windowUtils.getBoundsWithoutFlushing(root).width;
  if (!width) {
    return null;
  }
  const counts = new Map();
  const layers = new Map();
  let best = null;
  let bestCount = 0;
  for (let column = 0; column < SAMPLE_COLUMNS; column++) {
    const x = (width * (2 * column + 1)) / (2 * SAMPLE_COLUMNS);
    const color = flatColorAtPoint(document, window, x, 1, layers);
    if (!color) {
      continue;
    }
    const count = (counts.get(color.join()) ?? 0) + 1;
    counts.set(color.join(), count);
    if (count > bestCount) {
      best = color;
      bestCount = count;
    }
  }
  return best;
}

export class ZenBrowserToolbarChild extends JSWindowActorChild {
  #observing = false;
  #idle = 0;
  #timer = 0;
  #sampledAt = -Infinity;
  #lastColor = null;

  receiveMessage({ name }) {
    if (name === "ZenBrowserToolbar:Observe") {
      this.#observe();
    } else if (name === "ZenBrowserToolbar:Stop") {
      this.#stop();
    }
  }

  handleEvent(event) {
    if (this.#observing) {
      if (event.type === "pageshow" && event.persisted) {
        // The toolbar may have shown another page's colour since this page
        // last sent its own, so send it again.
        this.#lastColor = null;
      }
      this.#scheduleSample();
    } else if (event.type === "DOMContentLoaded") {
      this.sendAsyncMessage("ZenBrowserToolbar:Loaded");
    }
  }

  didDestroy() {
    this.#cancelSample();
  }

  #observe() {
    if (this.#observing) {
      return;
    }
    this.#observing = true;
    const window = this.contentWindow;
    for (const type of ["pageshow", "resize"]) {
      window.addEventListener(type, this);
    }
    window.addEventListener("scroll", this, SCROLL_OPTIONS);
    if (this.document.readyState !== "loading") {
      this.#scheduleSample();
    }
  }

  #stop() {
    if (!this.#observing) {
      return;
    }
    this.#observing = false;
    const window = this.contentWindow;
    for (const type of ["pageshow", "resize"]) {
      window.removeEventListener(type, this);
    }
    window.removeEventListener("scroll", this, SCROLL_OPTIONS);
    this.#cancelSample();
    this.#lastColor = null;
  }

  #scheduleSample() {
    if (this.#idle || this.#timer) {
      return;
    }
    const window = this.contentWindow;
    const wait = 100 - (window.performance.now() - this.#sampledAt);
    if (wait > 0) {
      this.#timer = window.setTimeout(() => {
        this.#timer = 0;
        this.#scheduleSample();
      }, wait);
      return;
    }
    this.#idle = window.requestIdleCallback(
      () => {
        this.#idle = 0;
        this.#sampledAt = window.performance.now();
        this.#sample(sampleTopEdgeColor(this.document, window));
      },
      { timeout: 200 }
    );
  }

  #cancelSample() {
    if (this.#idle) {
      this.contentWindow?.cancelIdleCallback(this.#idle);
      this.#idle = 0;
    }
    if (this.#timer) {
      this.contentWindow?.clearTimeout(this.#timer);
      this.#timer = 0;
    }
  }

  #sample(color) {
    const last = this.#lastColor;
    if (
      color && last
        ? color.every((channel, i) => Math.abs(channel - last[i]) < 3)
        : color === last
    ) {
      return;
    }
    this.#lastColor = color;
    this.sendAsyncMessage("ZenBrowserToolbar:Color", color);
  }
}
