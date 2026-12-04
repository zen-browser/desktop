// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

class nsHasPolyfill {
  constructor() {
    this.observers = [];
    this.idStore = 0;
  }

  /**
   * @param {HTMLElement} element
   * @param {Array<{selector: string}>} descendantSelectors
   * @param {string} stateAttribute
   * @param {Array<string>} attributeFilter
   */
  observeSelectorExistence(
    element,
    descendantSelectors,
    stateAttribute,
    attributeFilter = []
  ) {
    const updateState = () => {
      let matched = null;
      for (const { selector } of descendantSelectors) {
        const selected = element.querySelector(selector);
        if (!selected || selected.tagName?.toLowerCase() === "menu") {
          continue;
        }
        matched = selector;
        break;
      }

      if (matched) {
        if (gZenCompactModeManager._canDebugLog) {
          gZenCompactModeManager.log(
            `Selector "${matched}" exists for: `,
            element
          );
        }
        if (!element.hasAttribute(stateAttribute)) {
          gZenCompactModeManager._setElementExpandAttribute(
            element,
            true,
            stateAttribute
          );
        }
      } else if (element.hasAttribute(stateAttribute)) {
        gZenCompactModeManager._setElementExpandAttribute(
          element,
          false,
          stateAttribute
        );
      }
    };

    const observer = new MutationObserver(updateState);
    const observerId = this.idStore++;
    this.observers.push({
      id: observerId,
      observer,
      element,
      attributeFilter,
      updateState,
    });
    return observerId;
  }

  disconnectObserver(observerId) {
    const index = this.observers.findIndex(o => o.id === observerId);
    if (index !== -1) {
      this.observers[index].observer.disconnect();
    }
  }

  connectObserver(observerId) {
    const observer = this.observers.find(o => o.id === observerId);
    if (observer) {
      observer.observer.observe(observer.element, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: observer.attributeFilter.length
          ? observer.attributeFilter
          : undefined,
      });
      // The state attribute may be stale: it can be set while the observer
      // was disconnected (e.g. a panel closed after leaving compact mode), so
      // sync it now instead of waiting for the next mutation.
      observer.updateState();
    }
  }

  destroy() {
    this.observers.forEach(observer => observer.observer.disconnect());
    this.observers = [];
  }
}

const hasPolyfillInstance = new nsHasPolyfill();
window.addEventListener("unload", () => hasPolyfillInstance.destroy(), {
  once: true,
});

window.ZenHasPolyfill = hasPolyfillInstance;
