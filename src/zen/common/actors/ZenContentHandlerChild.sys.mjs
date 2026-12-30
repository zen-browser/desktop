// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserUtils: "resource://gre/modules/BrowserUtils.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "blockJavascript",
  "browser.link.alternative_click.block_javascript",
  true
);

const LINK_ACTIONS = [
  {
    message: "ZenContentHandler:OpenGlance",
    modifiersPref: "zen.glance.activation-modifiers",
  },
  {
    message: "ZenContentHandler:OpenSplit",
    modifiersPref: "zen.splitView.link-activation-method",
  },
  {
    message: "ZenContentHandler:OpenLittleWindow",
    modifiersPref: "zen.little-window.link-activation-method",
  },
];

const MODIFIER_BITS = new Map([
  ["ctrl", 1 << 0],
  ["alt", 1 << 1],
  ["shift", 1 << 2],
  ["meta", 1 << 3],
]);
const ACCEL = AppConstants.platform == "macosx" ? "meta" : "ctrl";

// A small threshold to allow for minor mouse jitter during a normal click.
// Anything beyond this is likely an intentional drag (like selecting text).
const CLICK_DRAG_THRESHOLD_PX = 4;

// Keep in sync with the TOUCH_* constants in ZenCompactMode.mjs.
const TOUCH_EDGE_SIZE = 80;
const TOUCH_SWIPE_DISTANCE = 24;
const TOUCH_SWIPE_RATIO = 1.2;

function parseModifierMask(pref) {
  let mask = 0;
  for (const part of pref.split("+")) {
    let name = part.trim().toLowerCase();
    if (name == "accel") {
      name = ACCEL;
    }
    const bit = MODIFIER_BITS.get(name);
    if (!bit) {
      return 0;
    }
    mask |= bit;
  }
  return mask;
}

for (const action of LINK_ACTIONS) {
  XPCOMUtils.defineLazyPreferenceGetter(
    action,
    "modifierMask",
    action.modifiersPref,
    "",
    null,
    parseModifierMask
  );
}

function eventModifierMask(event) {
  return (
    (event.ctrlKey ? 1 << 0 : 0) |
    (event.altKey ? 1 << 1 : 0) |
    (event.shiftKey ? 1 << 2 : 0) |
    (event.metaKey ? 1 << 3 : 0)
  );
}

export class ZenContentHandlerChild extends JSWindowActorChild {
  #mouseDownX = null;
  #mouseDownY = null;
  #touchStart = null;

  handleEvent(event) {
    const handler = this[`on_${event.type}`];
    if (typeof handler === "function") {
      handler.call(this, event);
    }
  }

  #actionForEvent(event) {
    const mask = eventModifierMask(event);
    if (!mask) {
      return null;
    }
    return LINK_ACTIONS.find(action => action.modifierMask === mask);
  }

  #sendClickDataToParent(node, originalTarget) {
    if (!node) {
      node = originalTarget;
    }
    if (!node || node.nodeType !== node.ELEMENT_NODE) {
      return;
    }
    const windowUtils = this.contentWindow?.windowUtils;
    if (!windowUtils) {
      return;
    }
    // Get the largest element we can get. If the `A` element
    // is a parent of the original target, use the anchor element,
    // otherwise use the original target.
    let rect = windowUtils.getBoundsWithoutFlushing(node);
    // Reading the geometry of the same element twice is pointless, so only
    // read it again when the two targets actually differ.
    if (
      originalTarget &&
      originalTarget !== node &&
      originalTarget.nodeType === originalTarget.ELEMENT_NODE
    ) {
      const originalTargetRect =
        windowUtils.getBoundsWithoutFlushing(originalTarget);
      if (
        originalTargetRect.width * originalTargetRect.height >
        rect.width * rect.height
      ) {
        rect = originalTargetRect;
      }
    }
    // Change the rect to make sure we take into account zoom.
    const zoom = this.browsingContext.fullZoom;
    this.sendAsyncMessage("ZenContentHandler:RecordLinkClickData", {
      clientX: rect.left * zoom,
      clientY: rect.top * zoom,
      width: rect.width * zoom,
      height: rect.height * zoom,
    });
  }

  /**
   * Returns the closest A element from the event target
   * and the element to record (originalTarget or target)
   *
   * @param {Event} event
   */
  #getTargetFromEvent(event) {
    // get closest A element
    let [href, node, principal] =
      lazy.BrowserUtils.hrefAndLinkNodeForClickEvent(event);
    return {
      href,
      node,
      principal,
    };
  }

  #checkSecurity(href, principal) {
    if (
      lazy.blockJavascript &&
      Services.io.extractScheme(href) == "javascript"
    ) {
      // We don't want to open new tabs or windows for javascript: links.
      return true;
    }

    try {
      Services.scriptSecurityManager.checkLoadURIStrWithPrincipal(
        principal,
        href
      );
    } catch (e) {
      return true;
    }
    return false;
  }

  on_mousedown(event) {
    const { node } = this.#getTargetFromEvent(event);
    // We record the link data anyway, even if the glance may be invoked
    // or not. We have some cases where glance would open, for example,
    // when clicking on a link with a different domain where glance would open.
    // The problem is that at that stage we don't know the rect or even what
    // element has been clicked, so we send the data here.
    this.#sendClickDataToParent(node, event.target);

    this.#mouseDownX = event.clientX;
    this.#mouseDownY = event.clientY;
  }

  on_click(event) {
    // If the user drags to select text inside a link, we shouldn't open it.
    if (this.#mouseDownX !== null && this.#mouseDownY !== null) {
      const deltaX = Math.abs(event.clientX - this.#mouseDownX);
      const deltaY = Math.abs(event.clientY - this.#mouseDownY);
      this.#mouseDownX = null;
      this.#mouseDownY = null;
      if (
        deltaX > CLICK_DRAG_THRESHOLD_PX ||
        deltaY > CLICK_DRAG_THRESHOLD_PX
      ) {
        return;
      }
    }

    if (event.button !== 0 || event.defaultPrevented) {
      return;
    }
    const action = this.#actionForEvent(event);
    if (!action) {
      return;
    }
    const { node, href, principal } = this.#getTargetFromEvent(event);
    if (!node || this.#checkSecurity(href, principal)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.sendAsyncMessage(action.message, {
      url: href,
      triggeringPrincipal: principal,
    });
  }

  on_keydown(event) {
    if (event.defaultPrevented || event.key !== "Escape") {
      return;
    }
    this.sendAsyncMessage("ZenContentHandler:CloseGlance", {
      hasFocused:
        this.contentWindow.document.activeElement !==
        this.contentWindow.document.body,
    });
  }

  on_touchstart(event) {
    this.#touchStart = null;
    const win = this.contentWindow;
    if (!win || !event.isTrusted || event.touches.length !== 1) {
      return;
    }
    const touch = event.changedTouches[0];
    const zoom = this.browsingContext.fullZoom;
    const left = touch.clientX * zoom;
    const right = (win.innerWidth - touch.clientX) * zoom;
    const top = touch.clientY * zoom;
    let side = null;
    if (left <= TOUCH_EDGE_SIZE) {
      side = "left";
    } else if (right <= TOUCH_EDGE_SIZE) {
      side = "right";
    }
    this.#touchStart = {
      id: touch.identifier,
      x: touch.clientX,
      y: touch.clientY,
      zoom,
      side,
      edgeOffset: side === "left" ? left : side === "right" ? right : 0,
      topOffset: top,
    };
  }

  on_touchmove(event) {
    const start = this.#touchStart;
    if (!start || !event.isTrusted) {
      return;
    }
    if (
      event.touches.length !== 1 ||
      event.touches[0].identifier !== start.id
    ) {
      this.#touchStart = null;
      return;
    }
    const touch = event.touches[0];
    const deltaX = (touch.clientX - start.x) * start.zoom;
    const deltaY = (touch.clientY - start.y) * start.zoom;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    if (absX < TOUCH_SWIPE_DISTANCE && absY < TOUCH_SWIPE_DISTANCE) {
      return;
    }
    const vertical = absY >= absX * TOUCH_SWIPE_RATIO;
    const horizontal = absX >= absY * TOUCH_SWIPE_RATIO;
    if (!vertical && !horizontal) {
      return;
    }
    this.#touchStart = null;
    if (vertical) {
      if (deltaY > 0) {
        this.sendAsyncMessage("ZenContentHandler:RevealToolbar", {
          edgeOffset: start.topOffset,
        });
      } else {
        this.sendAsyncMessage("ZenContentHandler:HideToolbar");
      }
      return;
    }
    if (start.side) {
      const inward = start.side === "right" ? -deltaX : deltaX;
      if (inward > 0) {
        this.sendAsyncMessage("ZenContentHandler:RevealSidebar", {
          side: start.side,
          edgeOffset: start.edgeOffset,
        });
        return;
      }
    }
    this.sendAsyncMessage("ZenContentHandler:HideSidebar", {
      side: deltaX < 0 ? "left" : "right",
    });
  }
}
