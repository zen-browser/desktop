// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenDOMOperatedFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

const PREF = "zen.tabs.show-shortcut-hints";
const HOLD_DELAY_MS = 200;
const MODIFIER_KEYS = ["Shift", "Control", "Alt", "Meta"];
const COMPACT_SIDEBAR_SHOWN =
  "[zen-has-hover], [zen-user-show], [zen-has-empty-tab], [flash-popup], " +
  "[has-popup-menu], [movingtab], [zen-compact-mode-active]";

const IS_MAC = AppConstants.platform === "macosx";
// <key modifiers> tokens, as KeyEventHandler parses them, to the modifier key
// they need. Assumes the default ui.key.accelKey and ui.key.menuAccessKey.
const MODIFIER_TOKENS = {
  accel: IS_MAC ? "Meta" : "Control",
  access: IS_MAC ? "Control" : "Alt",
  shift: "Shift",
  alt: "Alt",
  control: "Control",
  meta: "Meta",
};

/**
 * Modifier keys as one comparable string.
 *
 * @param {string[]} keys Modifier key names, e.g. "Meta".
 */
const modifierSet = keys => [...new Set(keys)].sort().join();

/**
 * The modifier keys a <key> needs, as modifierSet, or null when the key
 * is disabled or cleared.
 *
 * @param {Element|null} keyEl The <key> element.
 * @returns {string|null}
 */
function keyModifiers(keyEl) {
  if (
    !keyEl ||
    keyEl.hasAttribute("disabled") ||
    !(keyEl.getAttribute("key") || keyEl.getAttribute("keycode"))
  ) {
    return null;
  }
  const tokens = (keyEl.getAttribute("modifiers") ?? "").split(/[\s,]+/);
  return modifierSet(
    tokens.map(token => MODIFIER_TOKENS[token]).filter(Boolean)
  );
}

/**
 * Shows each tab's select-tab shortcut as a badge while the tab-switching
 * modifier is held.
 */
class nsZenTabShortcutHints extends nsZenDOMOperatedFeature {
  #timer = null;
  #shown = false;

  init() {
    XPCOMUtils.defineLazyPreferenceGetter(this, "enabled", PREF, true, () =>
      this.#syncListenersToPref()
    );
    this.#syncListenersToPref();
  }

  /** Adds the key listeners while the pref is on, and removes them when off. */
  #syncListenersToPref() {
    this.#hide();
    const method = this.enabled ? "addEventListener" : "removeEventListener";
    window[method]("keydown", this, true);
    window[method]("keyup", this, true);
    window[method]("blur", this);
  }

  handleEvent(event) {
    if (event.type === "keydown" && event.repeat) {
      return;
    }
    this.#hide();
    if (event.type === "keydown" && MODIFIER_KEYS.includes(event.key)) {
      const heldModifiers = modifierSet(
        MODIFIER_KEYS.filter(key => event.getModifierState(key))
      );
      this.#timer = setTimeout(() => this.#show(heldModifiers), HOLD_DELAY_MS);
    }
  }

  /**
   * Badges every tab whose shortcut uses exactly the held modifiers.
   *
   * @param {string} heldModifiers The held modifier keys, as modifierSet.
   */
  #show(heldModifiers) {
    // A hidden sidebar shows nothing, and holding the modifier never reveals
    // it. Compact mode shows the sidebar on the states sidebar.inc.css lists.
    if (
      !document.documentElement.hasAttribute("zen-sidebar-expanded") ||
      (gZenCompactModeManager.preference &&
        gZenCompactModeManager.canHideSidebar &&
        !gNavToolbox.matches(COMPACT_SIDEBAR_SHOWN))
    ) {
      return;
    }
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
      const keyEl = document.getElementById(keyId);
      if (keyModifiers(keyEl) !== heldModifiers) {
        continue;
      }
      const badge = document.createElement("span");
      badge.className = "zen-tab-shortcut-hint";
      badge.setAttribute("aria-hidden", "true");
      // Essentials are too small for the modifier, so they overlay only the
      // key on their icon.
      if (tab.hasAttribute("zen-essential")) {
        badge.textContent = ShortcutUtils.getKeyString(
          keyEl.getAttribute("keycode"),
          keyEl.getAttribute("key")
        );
        tab.querySelector(".tab-icon-stack").append(badge);
      } else {
        badge.textContent = ShortcutUtils.prettifyShortcut(keyEl);
        tab.querySelector(".tab-close-button").before(badge);
      }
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
