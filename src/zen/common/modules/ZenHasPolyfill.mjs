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

    const canChangeState = record => {
      if (record.type === "attributes") {
        return true;
      }
      for (const node of record.removedNodes) {
        if (
          node.nodeType === Node.ELEMENT_NODE &&
          element.hasAttribute(stateAttribute)
        ) {
          return true;
        }
      }
      for (const node of record.addedNodes) {
        if (
          node.nodeType === Node.ELEMENT_NODE &&
          descendantSelectors.some(
            ({ selector }) =>
              node.matches(selector) || node.querySelector(selector)
          )
        ) {
          return true;
        }
      }
      return false;
    };

    const observer = new MutationObserver(records => {
      if (records.some(canChangeState)) {
        updateState();
      }
    });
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
