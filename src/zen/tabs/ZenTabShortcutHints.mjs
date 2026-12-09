// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenDOMOperatedFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

const HOLD_DELAY_MS = 200;

// The select-tab shortcuts use accel, or alt on GTK (browser-sets.inc).
// Custom bindings from about:keyboard are not followed yet.
let MODIFIER = "Control";
if (AppConstants.platform === "macosx") {
  MODIFIER = "Meta";
} else if (AppConstants.MOZ_WIDGET_TOOLKIT === "gtk") {
  MODIFIER = "Alt";
}

/**
 * Shows each tab's select-tab shortcut as a badge while the tab-switching
 * modifier is held.
 */
class nsZenTabShortcutHints extends nsZenDOMOperatedFeature {
  #timer = null;
  #shown = false;

  init() {
    window.addEventListener("keydown", this, true);
    window.addEventListener("keyup", this, true);
    window.addEventListener("blur", this);
  }

  handleEvent(event) {
    if (event.type === "keydown" && event.repeat) {
      return;
    }
    this.#hide();
    if (
      event.type === "keydown" &&
      event.key === MODIFIER &&
      !["Shift", "Control", "Alt", "Meta"].some(
        key => key !== MODIFIER && event.getModifierState(key)
      )
    ) {
      this.#timer = setTimeout(() => this.#show(), HOLD_DELAY_MS);
    }
  }

  #show() {
    // Same list as gBrowser.selectTabAtIndex, so a badge never lies.
    const tabs = gBrowser.visibleTabs.filter(
      tab => !tab.hasAttribute("zen-glance-tab")
    );
    const keyIds = new Map(
      tabs.slice(0, 8).map((tab, i) => [tab, `key_selectTab${i + 1}`])
    );
    if (tabs.length && !keyIds.has(tabs.at(-1))) {
      keyIds.set(tabs.at(-1), "key_selectLastTab");
    }
    for (const [tab, keyId] of keyIds) {
      const badge = document.createElement("span");
      badge.className = "zen-tab-shortcut-hint";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = ShortcutUtils.prettifyShortcut(
        document.getElementById(keyId)
      );
      tab.querySelector(".tab-close-button").before(badge);
      tab.setAttribute("zen-shortcut-hint", "true");
    }
    this.#shown = true;
  }

  #hide() {
    clearTimeout(this.#timer);
    if (!this.#shown) {
      return;
    }
    for (const badge of document.querySelectorAll(".zen-tab-shortcut-hint")) {
      badge.closest(".tabbrowser-tab").removeAttribute("zen-shortcut-hint");
      badge.remove();
    }
    this.#shown = false;
  }
}

window.gZenTabShortcutHints = new nsZenTabShortcutHints();
