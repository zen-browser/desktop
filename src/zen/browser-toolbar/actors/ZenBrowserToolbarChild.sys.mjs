// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const EDGE_MARGIN_PX = 4;
const MINIMUM_WIDTH_RATIO = 0.9;
const NEARLY_TRANSPARENT = 0.1;
const SCROLL_OPTIONS = { capture: true, passive: true };
const SAMPLE_DEADLINE_MS = 200;

function parseColor(value) {
  const match = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(value);
  if (!match) {
    return null;
  }
  return [
    +match[1],
    +match[2],
    +match[3],
    match[4] === undefined ? 1 : +match[4],
  ];
}

function canvasColor(document, window) {
  const rootStyle = window.getComputedStyle(document.documentElement);
  for (const element of [document.body, document.documentElement]) {
    const layer =
      element && parseColor(window.getComputedStyle(element).backgroundColor);
    if (layer?.[3] > 0) {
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

function isHiddenOrNearlyTransparent(style) {
  return (
    style.visibility === "hidden" ||
    parseFloat(style.opacity) < NEARLY_TRANSPARENT
  );
}

/**
 * The colour of the fixed or sticky bar covering the top edge, following the
 * rules WebKit uses for Safari's tab tinting: one probe just inside the edge,
 * the bar must span the viewport, and the first visible background colour on
 * the way up to it wins.
 *
 * @param {Document} document
 * @param {Window} window
 * @returns {number[] | null | false} The colour, null when no bar covers the
 *   edge, or false when the edge cannot be reduced to a flat colour.
 */
function fixedEdgeColor(document, window) {
  const width = document.documentElement.clientWidth;
  const hit = document.elementFromPoint(width / 2, EDGE_MARGIN_PX);
  let container = null;
  for (let element = hit; element; element = element.parentElement) {
    const { position } = window.getComputedStyle(element);
    if (position === "fixed" || position === "sticky") {
      container = element;
      break;
    }
  }
  if (
    !container ||
    container.getBoundingClientRect().width <
      MINIMUM_WIDTH_RATIO * (width - 2 * EDGE_MARGIN_PX)
  ) {
    return null;
  }
  let color = null;
  for (let element = hit; ; element = element.parentElement) {
    const style = window.getComputedStyle(element);
    if (style.backdropFilter !== "none") {
      return false;
    }
    const layer = parseColor(style.backgroundColor);
    if (!color && !isHiddenOrNearlyTransparent(style) && layer?.[3] > 0) {
      color = layer;
    }
    if (element === container) {
      break;
    }
  }
  return color;
}

export function sampleTopEdgeColor(document, window) {
  if (!document.documentElement?.clientWidth) {
    return null;
  }
  const edge = fixedEdgeColor(document, window);
  if (edge === false) {
    return null;
  }
  const canvas = canvasColor(document, window);
  const [r, g, b, alpha] = edge ?? canvas;
  return [r, g, b].map((channel, i) =>
    Math.round(channel * alpha + canvas[i] * (1 - alpha))
  );
}

export class ZenBrowserToolbarChild extends JSWindowActorChild {
  #observing = false;
  #idle = 0;
  #lastColor = null;

  receiveMessage({ name }) {
    if (name === "ZenBrowserToolbar:Observe") {
      this.#observe();
    } else if (name === "ZenBrowserToolbar:Stop") {
      this.#stop();
    }
  }

  handleEvent() {
    this.#scheduleSample();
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
    for (const type of ["DOMContentLoaded", "pageshow", "resize"]) {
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
    for (const type of ["DOMContentLoaded", "pageshow", "resize"]) {
      window.removeEventListener(type, this);
    }
    window.removeEventListener("scroll", this, SCROLL_OPTIONS);
    this.#cancelSample();
    this.#lastColor = null;
  }

  #scheduleSample() {
    if (this.#idle) {
      return;
    }
    this.#idle = this.contentWindow.requestIdleCallback(
      () => {
        this.#idle = 0;
        this.#sample();
      },
      { timeout: SAMPLE_DEADLINE_MS }
    );
  }

  #cancelSample() {
    if (this.#idle) {
      this.contentWindow?.cancelIdleCallback(this.#idle);
      this.#idle = 0;
    }
  }

  #sample() {
    const color = sampleTopEdgeColor(this.document, this.contentWindow);
    const key = color?.join() ?? "";
    if (key === this.#lastColor) {
      return;
    }
    this.#lastColor = key;
    this.sendAsyncMessage("ZenBrowserToolbar:Color", color);
  }
}
