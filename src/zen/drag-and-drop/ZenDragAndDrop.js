/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* eslint-disable consistent-return */

"use strict";

// Wrap in a block to prevent leaking to window scope.
{
  const isTab = element => gBrowser.isTab(element);
  const isTabGroupLabel = element => gBrowser.isTabGroupLabel(element);
  const isEssentialsPromo = element =>
    element?.tagName.toUpperCase() == "ZEN-ESSENTIALS-PROMO";

  /**
   * The elements in the tab strip from `this.ariaFocusableItems` that contain
   * logical information are:
   *
   * - <tab> (.tabbrowser-tab)
   * - <tab-group> label element (.tab-group-label)
   *
   * The elements in the tab strip that contain the space inside of the <tabs>
   * element are:
   *
   * - <tab> (.tabbrowser-tab)
   * - <tab-group> label element wrapper (.tab-group-label-container)
   *
   * When working with tab strip items, if you need logical information, you
   * can get it directly, e.g. `element.elementIndex` or `element._index`. If
   * you need spatial information like position or dimensions, then you should
   * call this function. For example, `elementToMove(element).getBoundingClientRect()`
   * or `elementToMove(element).style.top`.
   *
   * @param {MozTabbrowserTab|typeof MozTabbrowserTabGroup.labelElement} element
   * @returns {MozTabbrowserTab|vbox}
   */
  const elementToMove = element => {
    if (
      !element ||
      element.closest(".zen-current-workspace-indicator") ||
      element.hasAttribute("split-view-group") ||
      element.classList.contains("zen-drop-target") ||
      element.hasAttribute("zen-drag-placeholder") ||
      isEssentialsPromo(element)
    ) {
      return element;
    }
    if (element.group?.hasAttribute("split-view-group")) {
      return element.group;
    }
    if (isTab(element)) {
      return element;
    }
    if (isTabGroupLabel(element)) {
      return element.closest(".tab-group-label-container");
    }
    if (gBrowser.isTabGroup(element)) {
      return element.labelContainerElement;
    }
    throw new Error(`Element "${element.tagName}" is not expected to move`);
  };

  const { TabDragAndDrop } = ChromeUtils.importESModule(
    "chrome://browser/content/tabbrowser/drag-and-drop.mjs",
    { global: "current" }
  );
  window.ZenDragAndDrop = class extends TabDragAndDrop {
    #dragOverBackground = null;
    #lastDropTarget = null;
    originalDragImageArgs = [];
    #isOutOfWindow = false;
    #maxTabsPerRow = 0;
    #changeSpaceTimer = null;
    #isAnimatingTabMove = false;
    #firstHapticFeedbackPlayed = false;
    #dragImageEssential = false;

    #dragOverSplit = {};

    constructor(tabbrowserTabs) {
      super(tabbrowserTabs);

      XPCOMUtils.defineLazyServiceGetter(
        this,
        "ZenDragAndDropService",
        "@mozilla.org/zen/drag-and-drop;1",
        Ci.nsIZenDragAndDrop
      );

      XPCOMUtils.defineLazyPreferenceGetter(
        this,
        "_dndSplitEnabled",
        "zen.splitView.enable-drag-over-split",
        true
      );
      XPCOMUtils.defineLazyPreferenceGetter(
        this,
        "_dndSplitThreshold",
        "zen.splitView.drag-over-split-threshold",
        25
      );
      XPCOMUtils.defineLazyPreferenceGetter(
        this,
        "_dndSplitDelay",
        "zen.splitView.drag-over-split-delayMC",
        300
      );
      XPCOMUtils.defineLazyPreferenceGetter(
        this,
        "_dndSwitchSpaceDelay",
        "zen.tabs.dnd-switch-space-delay",
        1000
      );
      XPCOMUtils.defineLazyPreferenceGetter(
        this,
        "_prefsShowNewTabButtonTop",
        "zen.view.show-newtab-button-top",
        true
      );

      ChromeUtils.defineESModuleGetters(
        this,
        {
          createZenEssentialsPromo:
            "chrome://browser/content/zen-components/ZenEssentialsPromo.mjs",
        },
        { global: "current" }
      );
    }

    init() {
      super.init();
      this.handle_windowDragEnter = this.handle_windowDragEnter.bind(this);
      if (gZenWorkspaces.workspaceEnabled) {
        gZenWorkspaces.workspaceIcons.addEventListener(
          "dragover",
          this.handle_spaceIconDragOver.bind(this)
        );
      }
      window.addEventListener(
        "dragleave",
        this.handle_windowDragLeave.bind(this),
        {
          capture: true,
        }
      );
    }

    startTabDrag(event, tab, ...args) {
      const options = args[0] ?? {};
      this.ZenDragAndDropService.onDragStart(1);
      this.#isOutOfWindow = false;
      gZenCompactModeManager._isTabBeingDragged = true;
      super.startTabDrag(event, tab, ...args);
      const dt = event.dataTransfer;
      if (isTabGroupLabel(tab)) {
        tab = tab.group;
      }
      const shown = options.dragImageSource ?? tab;
      let draggingTabs;
      if (options.dragImageSource) {
        draggingTabs = [shown];
      } else {
        draggingTabs = tab.multiselected ? gBrowser.selectedTabs : [tab];
      }
      const { offsetX, offsetY } = this.#getDragImageOffset(
        event,
        shown,
        draggingTabs
      );
      const dragImage = this._createDragImageForTabs(draggingTabs);
      this.originalDragImageArgs = [dragImage, offsetX, offsetY];
      this.#dragImageEssential = tab.hasAttribute("zen-essential");
      dt.setDragImage(...this.originalDragImageArgs);
      if (tab.hasAttribute("zen-essential")) {
        tab.style.visibility = "hidden";
      }
      this._dropLandingArmed =
        options.armLanding ??
        (!args[0]?.fromTabList &&
          this.getDropEffectForTabDrag(event) == "move");
      this.ZenDragAndDropService.armDropLanding(this._dropLandingArmed);
    }

    _createDragImageForTabs(movingTabs) {
      const periphery = gZenWorkspaces.activeWorkspaceElement.querySelector(
        "#tabbrowser-arrowscrollbox-periphery"
      );
      const tabRect = window.windowUtils.getBoundsWithoutFlushing(
        movingTabs[0]
      );
      const native = AppConstants.platform == "macosx";
      const stacked = native ? 1 : Math.min(movingTabs.length, 3);
      const wrapper = this.#createDragImageWrapper(periphery, tabRect, stacked);
      for (let i = 0; i < stacked; i++) {
        this.#appendDragImageClone(wrapper, movingTabs[i], tabRect, i);
      }
      this._dragImageTabs = native ? [...movingTabs] : [movingTabs[0]];
      this._extraDragImages = [];
      if (native) {
        for (const tab of movingTabs.slice(1)) {
          const extra = this.#createDragImageWrapper(periphery, tabRect, 1);
          this.#appendDragImageClone(extra, tab, tabRect, 0);
          this.ZenDragAndDropService.addDragImage(extra);
          this._extraDragImages.push(extra);
        }
      } else {
        this.#maybeCreateDragImageDot(movingTabs, wrapper);
      }
      this._tempDragImageParent = wrapper;
      return wrapper;
    }

    #createDragImageWrapper(periphery, tabRect, count) {
      const wrapper = document.createElement("div");
      wrapper.style.width = tabRect.width + "px";
      wrapper.style.height = tabRect.height * count + "px";
      wrapper.style.position = "fixed";
      wrapper.style.top = "-9999px";
      periphery.appendChild(wrapper);
      return wrapper;
    }

    #appendDragImageClone(wrapper, tab, tabRect, i) {
      const tabClone = tab.cloneNode(true);
      if (tab.hasAttribute("zen-essential")) {
        const rect = tab.getBoundingClientRect();
        tabClone.style.minWidth = tabClone.style.maxWidth = `${rect.width}px`;
        tabClone.style.minHeight =
          tabClone.style.maxHeight = `${rect.height}px`;
        if (tabClone.hasAttribute("visuallyselected")) {
          tabClone.style.transform = "translate(-50%, -50%)";
        }
      } else if (AppConstants.platform == "win" && !tab.isZenFolder) {
        // On windows, the shell applies its own translucency to the drag
        // image which we can't control, so force some extra contrast for
        // the tab to be more visible. This is a hacky workaround.
        tabClone.style.colorScheme = "light";
        tabClone.style.setProperty("--tab-text-color-selected", "black");
      }
      if (i > 0) {
        tabClone.style.transform = `translate(${i * 4}px, -${i * (tabRect.height - 4)}px)`;
        tabClone.style.opacity = "0.2";
        tabClone.style.zIndex = `${-i}`;
      }
      tabClone.setAttribute("drag-image", "true");
      wrapper.appendChild(tabClone);
      if (isTab(tabClone)) {
        // We need to limit the label content so the drag image doesn't grow too big.
        const label = tabClone.textLabel;
        const tabLabelParentWidth =
          label.parentElement.getBoundingClientRect().width;
        label.textContent = label.textContent.slice(
          0,
          Math.floor(tabLabelParentWidth / 6)
        );
      } else if (
        gBrowser.isTabGroup(tabClone) &&
        tabClone.hasAttribute("split-view-group")
      ) {
        for (const tabInGroup of tab.tabs) {
          tabClone.appendChild(tabInGroup.cloneNode(true));
        }
      }
    }

    #maybeCreateDragImageDot(movingTabs, wrapper) {
      if (movingTabs.length > 1) {
        const dot = document.createElement("div");
        dot.textContent = movingTabs.length;
        dot.style.position = "absolute";
        dot.style.top = "-10px";
        dot.style.left = "-16px";
        dot.style.background = "red";
        dot.style.borderRadius = "50%";
        dot.style.fontWeight = "bold";
        dot.style.fontSize = "10px";
        dot.style.lineHeight = "16px";
        dot.style.justifyContent = dot.style.alignItems = "center";
        dot.style.height = dot.style.minWidth = "16px";
        dot.style.textAlign = "center";
        dot.style.color = "white";
        wrapper.appendChild(dot);
      }
    }

    // eslint-disable-next-line complexity
    _animateTabMove(event) {
      let draggedTab = event.dataTransfer.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (
        event.target.closest("#zen-essentials") &&
        !isEssentialsPromo(event.target)
      ) {
        const isSplitViewLabel =
          isTabGroupLabel(draggedTab) &&
          draggedTab.group?.hasAttribute("split-view-group");
        if (!isTab(draggedTab) && !isSplitViewLabel) {
          this.clearDragOverVisuals();
          return;
        }
        return this.#animateVerticalPinnedGridDragOver(event);
      } else if (
        this.#dragImageEssential &&
        !event.target.closest("zen-essentials-promo")
      ) {
        this.#makeDragImageNonEssential(event);
      }
      let dragData = draggedTab._dragData;
      let movingTabs = dragData.movingTabs;
      let movingTabsSet = dragData.movingTabsSet;

      dragData.animLastScreenPos ??= this._tabbrowserTabs.verticalMode
        ? dragData.screenY
        : dragData.screenX;
      let allTabs = this._tabbrowserTabs.ariaFocusableItems;
      let tabs = allTabs;
      if (!tabs.length) {
        tabs = [...movingTabs];
      }

      let screen = this._tabbrowserTabs.verticalMode
        ? event.screenY
        : event.screenX;
      if (screen == dragData.animLastScreenPos) {
        return;
      }
      let screenForward = screen > dragData.animLastScreenPos;
      dragData.animLastScreenPos = screen;

      this._clearDragOverGroupingTimer();

      if (this._rtlMode) {
        tabs.reverse();
      }

      let bounds = ele => window.windowUtils.getBoundsWithoutFlushing(ele);
      let logicalForward = screenForward != this._rtlMode;
      let screenAxis = this._tabbrowserTabs.verticalMode
        ? "screenY"
        : "screenX";
      let size = this._tabbrowserTabs.verticalMode ? "height" : "width";
      let { width: tabWidth, height: tabHeight } = bounds(draggedTab);
      let tabSize = this._tabbrowserTabs.verticalMode ? tabHeight : tabWidth;
      let translateX = event.screenX - dragData.screenX;
      let translateY = event.screenY - dragData.screenY;

      dragData.tabWidth = tabWidth;
      dragData.tabHeight = tabHeight;
      dragData.translateX = translateX;
      dragData.translateY = translateY;

      // Move the dragged tab based on the mouse position.
      let periphery = gZenWorkspaces.activeWorkspaceElement.querySelector(
        "#tabbrowser-arrowscrollbox-periphery"
      );
      let lastMovingTab = movingTabs.at(-1);
      let firstMovingTab = movingTabs[0];
      let endEdge = ele => ele[screenAxis] + bounds(ele)[size];
      let lastMovingTabScreen = endEdge(lastMovingTab);
      let firstMovingTabScreen = firstMovingTab[screenAxis];
      let shiftSize = lastMovingTabScreen - firstMovingTabScreen;
      let translate = screen - draggedTab[screenAxis] - tabSize / 2;

      // Constrain the range over which the moving tabs can move between the edge of the tabstrip and periphery.
      // Add 1 to periphery so we don't overlap it.
      let startBound = this._rtlMode
        ? endEdge(periphery) + 1 - firstMovingTabScreen
        : this._tabbrowserTabs[screenAxis] - firstMovingTabScreen;
      let endBound = this._rtlMode
        ? endEdge(this._tabbrowserTabs) - lastMovingTabScreen
        : periphery[screenAxis] - 1 - lastMovingTabScreen;
      let firstTab = tabs.at(this._rtlMode ? -1 : 0);
      let lastTab = tabs.at(this._rtlMode ? 0 : -1);
      startBound = firstTab[screenAxis] - firstMovingTabScreen;
      endBound = endEdge(lastTab) - lastMovingTabScreen;
      translate = Math.min(Math.max(translate, startBound), endBound);

      dragData.translatePos = translate;

      tabs = tabs.filter(t => !movingTabsSet.has(t) || t == draggedTab);

      /**
       * When the `draggedTab` is just starting to move, the `draggedTab` is in
       * its original location and the `dropElementIndex == draggedTab.elementIndex`.
       * Any tabs or tab group labels passed in as `item` will result in a 0 shift
       * because all of those items should also continue to appear in their original
       * locations.
       *
       * Once the `draggedTab` is more "backward" in the tab strip than its original
       * position, any tabs or tab group labels between the `draggedTab`'s original
       * `elementIndex` and the current `dropElementIndex` should shift "forward"
       * out of the way of the dragging tabs.
       *
       * When the `draggedTab` is more "forward" in the tab strip than its original
       * position, any tabs or tab group labels between the `draggedTab`'s original
       * `elementIndex` and the current `dropElementIndex` should shift "backward"
       * out of the way of the dragging tabs.
       *
       * @param {MozTabbrowserTab|MozTabbrowserTabGroup.label} item
       * @param {number} dropElementIndex
       * @returns {number}
       */
      let getTabShift = (item, dropElementIndex) => {
        if (
          item.elementIndex < draggedTab.elementIndex &&
          item.elementIndex >= dropElementIndex
        ) {
          return this._rtlMode ? -shiftSize : shiftSize;
        }
        if (
          item.elementIndex > draggedTab.elementIndex &&
          item.elementIndex < dropElementIndex
        ) {
          return this._rtlMode ? shiftSize : -shiftSize;
        }
        return 0;
      };

      let oldDropElementIndex =
        dragData.animDropElementIndex ?? movingTabs[0].elementIndex;

      /**
       * Returns the higher % by which one element overlaps another
       * in the tab strip.
       *
       * When element 1 is further forward in the tab strip:
       *
       *   p1            p2      p1+s1    p2+s2
       *    |             |        |        |
       *    ---------------------------------
       *    ========================
       *               s1
       *                  ===================
       *                           s2
       *                  ==========
       *                   overlap
       *
       * When element 2 is further forward in the tab strip:
       *
       *   p2            p1      p2+s2    p1+s1
       *    |             |        |        |
       *    ---------------------------------
       *    ========================
       *               s2
       *                  ===================
       *                           s1
       *                  ==========
       *                   overlap
       *
       * @param {number} p1
       *   Position (x or y value in screen coordinates) of element 1.
       * @param {number} s1
       *   Size (width or height) of element 1.
       * @param {number} p2
       *   Position (x or y value in screen coordinates) of element 2.
       * @param {number} s2
       *   Size (width or height) of element 1.
       * @returns {number}
       *   Percent between 0.0 and 1.0 (inclusive) of element 1 or element 2
       *   that is overlapped by the other element. If the elements have
       *   different sizes, then this returns the larger overlap percentage.
       */
      function greatestOverlap(p1, s1, p2, s2) {
        let overlapSize;
        if (p1 < p2) {
          // element 1 starts first
          overlapSize = p1 + s1 - p2;
        } else {
          // element 2 starts first
          overlapSize = p2 + s2 - p1;
        }

        // No overlap if size is <= 0
        if (overlapSize <= 0) {
          return 0;
        }

        // Calculate the overlap fraction from each element's perspective.
        let overlapPercent = Math.max(overlapSize / s1, overlapSize / s2);

        return Math.min(overlapPercent, 1);
      }

      /**
       * Determine what tab/tab group label we're dragging over.
       *
       * When dragging right or downwards, the reference point for overlap is
       * the right or bottom edge of the most forward moving tab.
       *
       * When dragging left or upwards, the reference point for overlap is the
       * left or top edge of the most backward moving tab.
       *
       * @returns {Element|null}
       *   The tab or tab group label that should be used to visually shift tab
       *   strip elements out of the way of the dragged tab(s) during a drag
       *   operation. Note: this is not used to determine where the dragged
       *   tab(s) will be dropped, it is only used for visual animation at this
       *   time.
       */
      let getOverlappedElement = () => {
        let point =
          (screenForward ? lastMovingTabScreen : firstMovingTabScreen) +
          translate;
        let low = 0;
        let high = tabs.length - 1;
        while (low <= high) {
          let mid = Math.floor((low + high) / 2);
          if (tabs[mid] == draggedTab && ++mid > high) {
            break;
          }
          let element = tabs[mid];
          let elementForSize = elementToMove(element);
          screen =
            elementForSize[screenAxis] +
            getTabShift(element, oldDropElementIndex);

          if (screen > point) {
            high = mid - 1;
          } else if (screen + bounds(elementForSize)[size] < point) {
            low = mid + 1;
          } else {
            return element;
          }
        }
        return null;
      };

      let dropElement = getOverlappedElement();

      let newDropElementIndex;
      if (dropElement) {
        newDropElementIndex = dropElement.elementIndex;
      } else {
        // When the dragged element(s) moves past a tab strip item, the dragged
        // element's leading edge starts dragging over empty space, resulting in
        // no overlapping `dropElement`. In these cases, try to fall back to the
        // previous animation drop element index to avoid unstable animations
        // (tab strip items snapping back and forth to shift out of the way of
        // the dragged element(s)).
        newDropElementIndex = oldDropElementIndex;

        // We always want to have a `dropElement` so that we can determine where to
        // logically drop the dragged element(s).
        //
        // It's tempting to set `dropElement` to
        // `this.ariaFocusableItems.at(oldDropElementIndex)`, and that is correct
        // for most cases, but there are edge cases:
        //
        // 1) the drop element index range needs to be one larger than the number of
        //    items that can move in the tab strip. The simplest example is when all
        //    tabs are ungrouped and unpinned: for 5 tabs, the drop element index needs
        //    to be able to go from 0 (become the first tab) to 5 (become the last tab).
        //    `this.ariaFocusableItems.at(5)` would be `undefined` when dragging to the
        //    end of the tab strip. In this specific case, it works to fall back to
        //    setting the drop element to the last tab.
        //
        // 2) the `elementIndex` values of the tab strip items do not change during
        //    the drag operation. When dragging the last tab or multiple tabs at the end
        //    of the tab strip, having `dropElement` fall back to the last tab makes the
        //    drop element one of the moving tabs. This can have some unexpected behavior
        //    if not careful. Falling back to the last tab that's not moving (instead of
        //    just the last tab) helps ensure that `dropElement` is always a stable target
        //    to drop next to.
        //
        // 3) all of the elements in the tab strip are moving, in which case there can't
        //    be a drop element and it should stay `undefined`.
        //
        // 4) we just started dragging and the `oldDropElementIndex` has its default
        //    valuë of `movingTabs[0].elementIndex`. In this case, the drop element
        //    shouldn't be a moving tab, so keep it `undefined`.
        let lastPossibleDropElement = this._rtlMode
          ? tabs.find(t => t != draggedTab)
          : undefined;
        let maxElementIndexForDropElement =
          lastPossibleDropElement?.elementIndex;
        if (Number.isInteger(maxElementIndexForDropElement)) {
          let index = Math.min(
            oldDropElementIndex,
            maxElementIndexForDropElement
          );
          let oldDropElementCandidate =
            this._tabbrowserTabs.ariaFocusableItems.at(index);
          if (!movingTabsSet.has(oldDropElementCandidate)) {
            dropElement = oldDropElementCandidate;
          }
        }
      }

      let moveOverThreshold;
      let overlapPercent;
      let dropBefore;
      if (dropElement) {
        let dropElementForOverlap = elementToMove(dropElement);

        let dropElementScreen = dropElementForOverlap[screenAxis];
        let dropElementPos =
          dropElementScreen + getTabShift(dropElement, oldDropElementIndex);
        let dropElementSize = bounds(dropElementForOverlap)[size];
        let firstMovingTabPos = firstMovingTabScreen + translate;
        overlapPercent = greatestOverlap(
          firstMovingTabPos,
          shiftSize,
          dropElementPos,
          dropElementSize
        );

        moveOverThreshold = gBrowser.tabGroupsEnabled
          ? Services.prefs.getIntPref(
              "browser.tabs.dragDrop.moveOverThresholdPercent"
            ) / 100
          : 0.5;
        moveOverThreshold = Math.min(1, Math.max(0, moveOverThreshold));
        let shouldMoveOver = overlapPercent > moveOverThreshold;
        if (logicalForward && shouldMoveOver) {
          newDropElementIndex++;
        } else if (!logicalForward && !shouldMoveOver) {
          newDropElementIndex++;
          if (newDropElementIndex > oldDropElementIndex) {
            // FIXME: Not quite sure what's going on here, but this check
            // prevents jittery back-and-forth movement of background tabs
            // in certain cases.
            newDropElementIndex = oldDropElementIndex;
          }
        }

        // Recalculate the overlap with the updated drop index for when the
        // drop element moves over.
        dropElementPos =
          dropElementScreen + getTabShift(dropElement, newDropElementIndex);
        overlapPercent = greatestOverlap(
          firstMovingTabPos,
          shiftSize,
          dropElementPos,
          dropElementSize
        );
        dropBefore = firstMovingTabPos < dropElementPos;
        if (this._rtlMode) {
          dropBefore = !dropBefore;
        }
      }

      this._tabbrowserTabs.removeAttribute("movingtab-group");
      this._resetGroupTarget(document.querySelector("[dragover-groupTarget]"));

      delete dragData.shouldDropIntoCollapsedTabGroup;

      [dropBefore, dropElement] = this.#applyDragoverIndicator(
        event,
        dropElement,
        movingTabs,
        draggedTab
      ) ?? [dropBefore, dropElement];

      // Default to dropping into `dropElement`'s tab group, if it exists.
      let dropElementGroup = dropElement?.group;
      let colorCode = dropElementGroup?.color;

      if (isTabGroupLabel(dropElement)) {
        // Dropping right before the first tab in the tab group.
        dropElement = dropElementGroup.tabs[0];
        dropBefore = true;
      }
      this._setDragOverGroupColor(colorCode);
      this._tabbrowserTabs.toggleAttribute("movingtab-addToGroup", !!colorCode);
      this._tabbrowserTabs.toggleAttribute("movingtab-ungroup", !colorCode);

      if (
        newDropElementIndex == oldDropElementIndex &&
        dropBefore == dragData.dropBefore &&
        dropElement == dragData.dropElement
      ) {
        return;
      }

      dragData.dropElement = dropElement;
      dragData.dropBefore = dropBefore;
      dragData.animDropElementIndex = newDropElementIndex;
    }

    #isMovingTab() {
      return this._tabbrowserTabs.hasAttribute("movingtab");
    }

    get #dragShiftableItems() {
      // This getter is called from the dragover hot path (once per dragover
      // event), so doing a querySelector + building a new array each time is
      // wasteful. Cache the result, keyed on the values it was derived from so
      // that it is invalidated when the active workspace changes mid-drag
      // (e.g. when dragging a tab over the workspace switcher) or when the
      // pref is toggled.
      const workspace = gZenWorkspaces.activeWorkspace;
      const showNewTabButtonTop = this._prefsShowNewTabButtonTop;
      const cache = this._dragShiftableItemsCache;
      if (
        cache?.workspace === workspace &&
        cache.showNewTabButtonTop === showNewTabButtonTop
      ) {
        return cache.items;
      }
      const separator = gZenWorkspaces.pinnedTabsContainer.querySelector(
        ".pinned-tabs-container-separator"
      );
      // Make sure to always return the separator at the start of the array
      const items = showNewTabButtonTop
        ? [separator, gZenWorkspaces.activeWorkspaceElement.newTabButton]
        : [separator];
      this._dragShiftableItemsCache = { workspace, showNewTabButtonTop, items };
      return items;
    }

    handle_dragover(event) {
      if (gZenViewSplitter.getDraggedSplitTab(event)) {
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "move";
        return;
      }
      super.handle_dragover(event);
      if (!gZenVerticalTabsManager._prefsSidebarExpanded) {
        return;
      }
      this.#handle_sidebarDragOver(event);
      this._handle_tabDragOverToSplit(event);
    }

    #shouldSwitchSpace(event) {
      if (document.documentElement.hasAttribute("customizing")) {
        return { isNearLeftEdge: false, isNearRightEdge: false };
      }

      const padding = Services.prefs.getIntPref(
        "zen.workspaces.dnd-switch-padding"
      );
      let rect = window.windowUtils.getBoundsWithoutFlushing(gNavToolbox);
      // If we are hovering over the essentials container, we can't change the workspace
      const essentialsContainer = event.target.closest(
        ".zen-essentials-container"
      );
      if (essentialsContainer) {
        return { isNearLeftEdge: false, isNearRightEdge: false };
      }
      const { clientX } = event;
      const isNearLeftEdge =
        clientX >= rect.left - padding && clientX <= rect.left + padding;
      const isNearRightEdge =
        clientX >= rect.right - padding && clientX <= rect.right + padding;
      return { isNearLeftEdge, isNearRightEdge };
    }

    clearSpaceSwitchTimer() {
      if (this.#changeSpaceTimer) {
        clearTimeout(this.#changeSpaceTimer);
        this.#changeSpaceTimer = null;
      }
    }

    #onSpaceChanged(spaceChanged, dt) {
      if (AppConstants.platform !== "macosx") {
        // See the hack in _createDragImageForTabs for more details which
        // explains why we need to do this on non-macOS platforms.
        return;
      }
      this._recolorDragImage(spaceChanged);
      this._refreshDragImage(dt);
    }

    /**
     * Recolours the current drag image's tab clones for a workspace's theme,
     * so the image reads as the space it is over.
     *
     * @param {object} workspace
     */
    _recolorDragImage(workspace) {
      const wrapper = this.originalDragImageArgs?.[0];
      if (!wrapper || !workspace) {
        return;
      }
      const { isDarkMode, isExplicitMode } =
        gZenThemePicker.getGradientForWorkspace(workspace, {
          getGradient: false,
        });
      for (const tab of wrapper.querySelectorAll("tab")) {
        if (isExplicitMode) {
          tab.style.colorScheme = isDarkMode ? "dark" : "light";
          tab.style.setProperty(
            "--tab-text-color-selected",
            isDarkMode ? "white" : "black"
          );
        } else {
          tab.style.colorScheme = "";
          tab.style.removeProperty("--tab-text-color-selected");
        }
      }
    }

    /**
     * Re-hands the drag image to the drag session once its new styles have
     * been laid out.
     *
     * @param {DataTransfer} dt
     */
    _refreshDragImage(dt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // The drag may have ended over the two frames, clearing the image.
          if (this.originalDragImageArgs.length) {
            dt.updateDragImage(...this.originalDragImageArgs);
          }
        });
      });
    }

    #handle_sidebarDragOver(event) {
      const dt = event.dataTransfer;
      const isTabDrag = dt.mozTypesAt(0)[0] === TAB_DROP_TYPE;

      const { isNearLeftEdge, isNearRightEdge } =
        this.#shouldSwitchSpace(event);
      if (isTabDrag && (isNearLeftEdge || isNearRightEdge)) {
        if (!this.#changeSpaceTimer && !this.#isOutOfWindow) {
          this.#changeSpaceTimer = setTimeout(() => {
            this.clearDragOverVisuals();
            this.#maybeClearVerticalPinnedGridDragOver();
            gZenWorkspaces
              .changeWorkspaceShortcut(
                isNearLeftEdge ? -1 : 1,
                false,
                /* Disable wrapping */ false
              )
              .then(spaceChanged => {
                this.#onSpaceChanged(spaceChanged, dt);
              });
            this.#changeSpaceTimer = null;
          }, this._dndSwitchSpaceDelay);
        }
      } else if (this.#changeSpaceTimer) {
        this.clearSpaceSwitchTimer();
      }
    }

    handle_spaceIconDragOver(event) {
      const dt = event.dataTransfer;
      if (dt.mozTypesAt(0)[0] !== TAB_DROP_TYPE) {
        return;
      }

      const draggedTab = dt.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (elementToMove(draggedTab)?.hasAttribute("zen-essential")) {
        return;
      }
      const target = event.target;
      const spaceId = target.getAttribute("zen-workspace-id");
      if (!spaceId) {
        return;
      }
      this.clearDragOverVisuals();
      const currentSpaceId = gZenWorkspaces.activeWorkspace;
      if (spaceId === currentSpaceId || gZenWorkspaces._animatingChange) {
        return;
      }
      gZenWorkspaces.changeWorkspaceWithID(spaceId).then(spaceChanged => {
        this.#onSpaceChanged(spaceChanged, dt);
      });
    }

    /**
     * The element a drop on `element` acts on.
     *
     * @param {Element} element
     * @returns {Element}
     */
    _targetForDrop(element) {
      return element;
    }

    /**
     * Whether a drop lands before (vs after) an element, from how far down its
     * box the pointer sits and the move-over threshold pref.
     *
     * @param {DragEvent} event
     * @param {DOMRect} rect - The element's bounds
     * @returns {boolean}
     */
    _dropsBefore(event, rect) {
      const threshold =
        Services.prefs.getIntPref(
          "browser.tabs.dragDrop.moveOverThresholdPercent"
        ) / 100;
      return (event.clientY - rect.top) / rect.height <= threshold;
    }

    /**
     * Lays the shared drop indicator across an element, horizontally.
     *
     * @param {object} options
     * @param {Element} [options.parent] - Reparent the indicator here first
     * @param {number} options.left - Inset from the left, in px
     * @param {number} options.width - Indicator width, in px
     * @param {number} options.top - Top offset, in px
     * @returns {Element} The indicator
     */
    _placeDropIndicator({ parent = null, left, width, top }) {
      const indicator = gZenPinnedTabManager.dragIndicator;
      if (parent && indicator.parentNode !== parent) {
        parent.appendChild(indicator);
      }
      indicator.setAttribute("orientation", "horizontal");
      const style = indicator.style;
      const vars = {
        "--indicator-left": `${left}px`,
        "--indicator-width": `${width}px`,
        "--indicator-top": `${Math.round(top)}px`,
      };
      for (const [name, value] of Object.entries(vars)) {
        if (style.getPropertyValue(name) !== value) {
          style.setProperty(name, value);
        }
      }
      return indicator;
    }

    get _splitDropReady() {
      return !!this.#dragOverSplit.canDrop;
    }

    _handle_tabDragOverToSplit(event) {
      if (!this._dndSplitEnabled) {
        return;
      }

      const dt = event.dataTransfer;
      // A dragover can carry something other than a tab, or nothing at all,
      // and mozGetDataAt throws IndexSizeError for those rather than returning
      // null. This is the same guard handle_spaceIconDragOver uses.
      if (!dt.mozItemCount || dt.mozTypesAt(0)[0] !== TAB_DROP_TYPE) {
        return;
      }
      const draggedTab = dt.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (!isTab(draggedTab)) {
        return;
      }

      const dragData = draggedTab._dragData;
      const movingTabsSet = dragData.movingTabsSet;
      const dropElement = event.target.closest(".tabbrowser-tab");

      // TODO: After Cheff adds split view support for essentials, don't forget to remove the check
      if (
        !dropElement ||
        !isTab(dropElement) ||
        dropElement.hasAttribute("zen-essential") ||
        dropElement.hasAttribute("zen-glance-tab") ||
        dropElement?.group?.hasAttribute("split-view-group") ||
        movingTabsSet.size > 1
      ) {
        this._clearDragOverSplit();
        return;
      }

      if (
        movingTabsSet.has(this._targetForDrop(dropElement)) ||
        !isTab(draggedTab) ||
        draggedTab?.group?.hasAttribute("split-view-group") ||
        draggedTab.hasAttribute("zen-live-folder-item-id") ||
        dropElement.hasAttribute("zen-live-folder-item-id")
      ) {
        this._clearDragOverSplit();
        return;
      }

      const rect = window.windowUtils.getBoundsWithoutFlushing(dropElement);
      const { clientX, clientY } = event;
      const targetX = rect.x;
      const targetTop = rect.top;
      const targetWidth = rect.width;
      const targetHeight = rect.height;

      const edgeZoneThreshold = this._dndSplitThreshold / 100;

      const overlapRatioY = (clientY - targetTop) / targetHeight;
      if (
        overlapRatioY < edgeZoneThreshold ||
        overlapRatioY > 1 - edgeZoneThreshold
      ) {
        this._clearDragOverSplit();
        return;
      }

      const isLeft = clientX < targetX + targetWidth / 2;
      const dropSide = isLeft ? "left" : "right";

      // If the drop side or element changes, clear dragOverSplit
      if (
        this.#dragOverSplit.data?.dropElement !== dropElement ||
        this.#dragOverSplit.data?.dropSide !== dropSide
      ) {
        this._clearDragOverSplit();
      }

      if (
        this.#dragOverSplit.timer &&
        this.#dragOverSplit.data?.dropElement === dropElement &&
        this.#dragOverSplit.data?.dropSide === dropSide
      ) {
        // Timer already running for the same target and side, do nothing
        return;
      }

      this.#dragOverSplit.data = {
        dropElement,
        dropSide,
      };
      this.#dragOverSplit.timer = setTimeout(() => {
        this.#createFakeTabSplit(dropElement, dropSide);
      }, this._dndSplitDelay);
    }

    #createFakeTabSplit(dropElement, dropSide) {
      // Remove drop indicator
      this.clearDragOverVisuals({ clearSplitDropIndicator: false });

      // Remove any existing fake tab
      if (this.#dragOverSplit.fakeTab) {
        this.#dragOverSplit.fakeTab.remove();
      }

      const element = document.createXULElement("zen-split-fake-tab");
      const firstChild = dropElement.firstChild;
      if (dropSide === "left") {
        firstChild.before(element);
      } else {
        firstChild.after(element);
      }

      this.#dragOverSplit.fakeTab = element;
      this.#dragOverSplit.canDrop = true;
      // A drop into the split takes the drag image away at once.
      this.ZenDragAndDropService.armDropLanding(false);
    }

    _clearDragOverSplit() {
      if (this.#dragOverSplit.timer) {
        clearTimeout(this.#dragOverSplit.timer);
      }
      this.#dragOverSplit.fakeTab?.remove();
      if (this.#dragOverSplit.canDrop && this._dropLandingArmed) {
        this.ZenDragAndDropService.armDropLanding(true);
      }

      this.#dragOverSplit.timer = null;
      this.#dragOverSplit.fakeTab = null;
      this.#dragOverSplit.data = null;
      this.#dragOverSplit.canDrop = null;
    }

    handle_windowDragEnter(event) {
      if (!this.#isMovingTab() || !this.#isOutOfWindow) {
        return;
      }
      this.#isOutOfWindow = false;
      const dt = event.dataTransfer;
      for (const extra of this._extraDragImages ?? []) {
        this.#restoreExtraDragImage(extra);
      }
      dt.updateDragImage(...this.originalDragImageArgs);
    }

    /**
     * Out of the window, every dragged tab becomes the window. Each further
     * drag item gets a copy of the preview the drag image shows.
     *
     * @param {Element} extra - The image of a further tab
     * @param {HTMLCanvasElement} canvas - The window preview
     */
    #previewExtraDragImage(extra, canvas) {
      if (extra._tabContents) {
        return;
      }
      extra._tabContents = {
        nodes: [...extra.childNodes],
        width: extra.style.width,
        height: extra.style.height,
      };
      const copy = document.createElementNS(
        "http://www.w3.org/1999/xhtml",
        "canvas"
      );
      copy.width = canvas.width;
      copy.height = canvas.height;
      copy.getContext("2d").drawImage(canvas, 0, 0);
      copy.style.width = copy.style.height = "100%";
      copy.style.borderRadius = canvas.style.borderRadius;
      copy.style.border = canvas.style.border;
      extra.style.width = this._browserDragImageWrapper.style.width;
      extra.style.height = this._browserDragImageWrapper.style.height;
      extra.replaceChildren(copy);
    }

    #restoreExtraDragImage(extra) {
      const contents = extra._tabContents;
      if (!contents) {
        return;
      }
      delete extra._tabContents;
      extra.style.width = contents.width;
      extra.style.height = contents.height;
      extra.replaceChildren(...contents.nodes);
    }

    handle_windowDragLeave(event) {
      // If relatedTarget exists, then we are still in the window
      if (
        event.relatedTarget ||
        event.target.id === "zen-split-view-fake-browser"
      ) {
        return;
      }
      const canvas = this._tabbrowserTabs._dndCanvas;
      if (!this.#isMovingTab() || !canvas) {
        return;
      }
      let draggedTab = event.dataTransfer.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (!isTab(draggedTab)) {
        return;
      }
      if (this.#isOutOfWindow) {
        return;
      }
      this.#isOutOfWindow = true;
      gZenViewSplitter.onBrowserDragEndToSplit(event, true);
      this.#maybeClearVerticalPinnedGridDragOver();
      this.clearDragOverVisuals();
      this.clearSpaceSwitchTimer();
      const dt = event.dataTransfer;
      if (!this._browserDragImageWrapper) {
        const wrappingDiv = document.createXULElement("vbox");
        canvas.style.borderRadius = "8px";
        canvas.style.border = "2px solid white";
        wrappingDiv.style.width = 200 + "px";
        wrappingDiv.style.height = 130 + "px";
        wrappingDiv.style.position = "relative";
        wrappingDiv.appendChild(canvas);
        this._browserDragImageWrapper = wrappingDiv;
        document.documentElement.appendChild(wrappingDiv);
      }
      for (const extra of this._extraDragImages ?? []) {
        this.#previewExtraDragImage(extra, canvas);
      }
      dt.updateDragImage(
        this._browserDragImageWrapper,
        this.originalDragImageArgs[1],
        this.originalDragImageArgs[2]
      );
      window.addEventListener("dragenter", this.handle_windowDragEnter, {
        once: true,
        capture: true,
      });
    }

    #dropSplitTab(event, tab) {
      event.preventDefault();
      event.stopPropagation();
      const source = tab.documentGlobal;
      let target = this._getDragTarget(event);
      const elementIndex = this._getDropIndex(event);
      const before = target && elementIndex === target.elementIndex;
      // A two-pane split loses its label on detach. Keep the surviving tab
      // as the anchor for a drop above or below the split's own row.
      const group = tab.group;
      if (group && target === group.labelElement && group.tabs.length === 2) {
        target = group.tabs.find(other => other !== tab);
      }
      source.gZenViewSplitter.detachDraggedTab(event);
      if (source !== window) {
        // Let synced windows ungroup their copy before adoptTab moves it.
        const selectTab = !event.shiftKey;
        requestAnimationFrame(() => {
          if (tab.isConnected && !source.closed) {
            gBrowser.adoptTab(tab, { elementIndex, selectTab });
          }
        });
      } else if (!target) {
        gBrowser.moveTabToEnd(tab);
      } else if (target.isConnected) {
        if (before) {
          gBrowser.moveTabBefore(tab, target);
        } else {
          gBrowser.moveTabAfter(tab, target);
        }
      }
    }

    handle_drop(event) {
      const pane = gZenViewSplitter.getDraggedSplitTab(event);
      if (pane) {
        this.#dropSplitTab(event, pane);
        return;
      }
      const ownerGlobal = event.dataTransfer.mozGetDataAt(
        TAB_DROP_TYPE,
        0
      )?.documentGlobal;
      if (ownerGlobal?.gZenCompactModeManager) {
        // Sometimes, dragend doesn't always get called when dragging
        // to different windows, see gh-8643.
        requestAnimationFrame(() => {
          delete ownerGlobal.gZenCompactModeManager._isTabBeingDragged;
          ownerGlobal.gZenCompactModeManager._clearAllHoverStates();
        });
      }
      this.clearSpaceSwitchTimer();
      gZenFolders.highlightGroupOnDragOver(null);
      const toSplit = !!this.#dragOverSplit.canDrop;
      const placesBefore = new Map(
        this.#draggedElements(event).map(element => [
          element,
          this._placeOf(element),
        ])
      );
      super.handle_drop(event);
      this.#maybeClearVerticalPinnedGridDragOver();
      this.#handle_dropSwitchSpace(event);
      this._handle_dropCreateSplit(event);
      this._clearDragOverSplit();
      if (!toSplit) {
        this.#landDragImage(event, placesBefore);
      }
    }

    /**
     * @param {DragEvent} event
     * @returns {Element[]} The elements of the dragged tabs, in the order of
     *   their drag images, when they are this window's
     */
    #draggedElements(event) {
      const draggedTab = event.dataTransfer.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (draggedTab?.documentGlobal !== window) {
        return [];
      }
      return (this._dragImageTabs ?? [draggedTab]).map(elementToMove);
    }

    _placeOf(element) {
      return `${element.screenX},${element.screenY}`;
    }

    /**
     * Has the drag image land on the dropped tab rather than vanish. The OS
     * slides it onto the tab's new place and ends the drag once it is there,
     * which is when the tab shows again. Only macOS does so.
     *
     * @param {DragEvent} event - The drop
     * @param {Map<Element, string>} placesBefore - Where each dragged element
     *   was before the drop.
     */
    #landDragImage(event, placesBefore) {
      // The drop is done, so its indicator goes before the image lands.
      this.clearDragOverVisuals();
      if (gReduceMotion) {
        return;
      }
      this._landDragImageOnElements(this.#draggedElements(event), placesBefore);
    }

    /**
     * Marks where the drag image lands, one item per element in order, and
     * keeps those elements out of sight until the drag ends.
     *
     * @param {Element[]} elements - Where the dropped items land
     * @param {Map<Element, string>} [placesBefore] - Where each element was
     *   before the drop; one still there stays in sight under the image
     */
    _landDragImageOnElements(elements, placesBefore = null) {
      const landing = [];
      const settledRects = this.#measureAfterRunningAnimations(elements);
      for (const element of elements) {
        const { x, y, width, height } = settledRects.get(element);
        this.ZenDragAndDropService.addDropLandingRect(
          Math.round(x),
          Math.round(y),
          Math.round(width),
          Math.round(height)
        );
        if (placesBefore?.get(element) !== this._placeOf(element)) {
          element.style.visibility = "hidden";
          landing.push(element);
        }
      }
      this._landingElements = landing;
      // handle_dragend shows these again, but dragend is not guaranteed to
      // arrive (see gh-8643 in handle_drop), and a synthesized drop has no
      // drag session to end at all. Whatever happens, a dropped tab must not
      // stay invisible; any real landing animation is long over by then.
      if (landing.length) {
        setTimeout(() => {
          if (this._landingElements !== landing) {
            return;
          }
          for (const element of landing) {
            element.style.visibility = "";
          }
          delete this._landingElements;
        }, 1000);
      }
    }

    /**
     * The drop often starts animations that move the dropped tabs, such as a
     * folder expanding or the essentials grid making room, and the drag image
     * has to be told where it lands before they have played.
     *
     * @param {Element[]} elements
     * @returns {Map<Element, {x: number, y: number, width: number, height: number}>}
     *   Where each element is, in screen pixels, once the animations running
     *   in the sidebar have finished.
     */
    #measureAfterRunningAnimations(elements) {
      const essentials = gZenWorkspaces.getCurrentEssentialsContainer();
      if (essentials) {
        const updateWithoutWaitingForNextFrame = { target: essentials };
        gZenWorkspaces.updateTabsContainers(updateWithoutWaitingForNextFrame);
      }
      const seeked = [];
      for (const animation of document.getAnimations()) {
        const target = animation.effect?.target;
        const endTime = animation.effect?.getComputedTiming().endTime;
        if (
          animation.playState !== "running" ||
          !Number.isFinite(endTime) ||
          !gNavToolbox.contains(target)
        ) {
          continue;
        }
        seeked.push([animation, animation.currentTime]);
        animation.currentTime = Math.max(endTime - 0.01, 0);
      }
      const rects = new Map();
      for (const element of elements) {
        const { width, height } = element.getBoundingClientRect();
        rects.set(element, {
          x: element.screenX,
          y: element.screenY,
          width,
          height,
        });
      }
      for (const [animation, currentTime] of seeked) {
        animation.currentTime = currentTime;
      }
      return rects;
    }

    #handle_dropSwitchSpace(event) {
      const dt = event.dataTransfer;
      const activeWorkspace = gZenWorkspaces.activeWorkspace;
      let draggedTab = dt.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (draggedTab.documentGlobal === window) {
        if (
          !elementToMove(draggedTab)?.hasAttribute("zen-essential") &&
          draggedTab.getAttribute("zen-workspace-id") != activeWorkspace
        ) {
          if (isTab(draggedTab)) {
            const movingTabs = draggedTab._dragData?.movingTabs || [draggedTab];
            for (let tab of movingTabs) {
              tab.setAttribute("zen-workspace-id", activeWorkspace);
            }
            gBrowser.selectedTab = draggedTab;
          } else if (isTabGroupLabel(draggedTab)) {
            draggedTab = draggedTab.group;
            gZenFolders.changeFolderToSpace(draggedTab, activeWorkspace, {
              hasDndSwitch: true,
            });
          }
        }
      }
      gZenWorkspaces.updateTabsContainers();
    }

    /**
     * @param {DragEvent} event
     * @param {object} [options]
     * @param {boolean} [options.activate] - Whether to select the created split
     * @returns {boolean} Whether the drop split the dragged tab with the tab
     *   it was held over
     */
    _handle_dropCreateSplit(event, { activate = true } = {}) {
      if (!this.#dragOverSplit.canDrop) {
        return false;
      }

      const dragData = this.#dragOverSplit.data;
      const dt = event.dataTransfer;
      const draggedTab = dt.mozGetDataAt(TAB_DROP_TYPE, 0);

      if (!dragData || !draggedTab) {
        return false;
      }

      this._dontAnimateTabMove = true;
      const droppedOnTab = this._targetForDrop(dragData.dropElement);
      const dropSide = dragData.dropSide;

      // Clear any visuals and timer
      this._clearDragOverSplit();

      const isLeft = dropSide === "left";
      gZenViewSplitter.splitTabs(
        isLeft ? [draggedTab, droppedOnTab] : [droppedOnTab, draggedTab],
        "vsep",
        isLeft ? 0 : 1,
        { activate }
      );
      return true;
    }

    // eslint-disable-next-line complexity
    handle_drop_transition(dropElement, draggedTab, movingTabs, dropBefore) {
      if (
        dropElement?.hasAttribute("zen-empty-tab") &&
        dropElement.group?.isZenFolder
      ) {
        dropElement = dropElement.group;
      }
      if (isTabGroupLabel(dropElement)) {
        dropElement = dropElement.group;
      }
      if (
        isTabGroupLabel(draggedTab) ||
        (isTab(draggedTab) &&
          draggedTab.group?.hasAttribute("split-view-group"))
      ) {
        draggedTab = draggedTab.group;
      }
      for (let item of this._tabbrowserTabs.ariaFocusableItems) {
        // An item mid-move may have no element to move yet, and this runs
        // for background windows too, where window sync is repositioning
        // tabs that are not where the indexes say. See gh-16174.
        try {
          item = elementToMove(item);
        } catch (e) {
          continue;
        }
        if (item) {
          item.style.transform = "";
        }
      }
      let animations = [];
      try {
        const isSeparator = dropElement?.classList?.contains(
          "pinned-tabs-container-separator"
        );
        if (
          this.#isAnimatingTabMove ||
          this.#dragOverSplit.canDrop ||
          !gZenStartup.isReady ||
          gReduceMotion ||
          !dropElement ||
          dropElement.hasAttribute("zen-essential") ||
          draggedTab.hasAttribute("zen-essential") ||
          draggedTab.getAttribute("zen-workspace-id") !=
            gZenWorkspaces.activeWorkspace ||
          (!isSeparator && !dropElement.visible) ||
          !draggedTab.visible ||
          draggedTab.documentGlobal !== window
        ) {
          return;
        }
        this.#isAnimatingTabMove = true;
        const animateElement = (ele, translateY) => {
          ele.style.transform = `translateY(${translateY}px)`;
          let animateInternal = resolve => {
            const clearStyles = () => {
              ele.style.transform = "";
              ele.style.zIndex = "";
            };
            if (this._dontAnimateTabMove) {
              clearStyles();
              resolve();
              return;
            }
            gZenUIManager
              .elementAnimate(
                ele,
                { y: [translateY, 0] },
                { duration: 200, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
              )
              .then(() => {
                clearStyles();
              })
              .finally(resolve);
          };
          // Wait for the next event loop tick to ensure the initial transform style is applied.
          // We need to ensure the element has already been moved in the DOM before starting the animation.
          animations.push(
            new Promise(resolve =>
              setTimeout(() => {
                setTimeout(() => animateInternal(resolve), 0);
              })
            )
          );
        };
        const items = this._tabbrowserTabs.ariaFocusableItems;
        let rect = window.windowUtils.getBoundsWithoutFlushing(draggedTab);
        let focusableDropElement = gBrowser.isTabGroup(dropElement)
          ? dropElement.labelElement
          : dropElement;
        let focusableDraggedTab = gBrowser.isTabGroup(draggedTab)
          ? draggedTab.labelElement
          : draggedTab;
        const dropElementIndex = isSeparator
          ? gBrowser._numVisiblePinTabsWithoutCollapsed - (dropBefore ? 1 : 0)
          : focusableDropElement.elementIndex;
        const dropBeforeIndex = isSeparator ? !dropBefore : dropBefore;
        const dropTargetPinned = isSeparator
          ? Boolean(dropBefore)
          : dropElement.pinned;
        let tabsInBetween = [];
        let startIndex = Math.min(
          focusableDraggedTab.elementIndex,
          dropElementIndex + !dropBeforeIndex
        );
        let endIndex = Math.max(
          focusableDraggedTab.elementIndex,
          dropElementIndex - dropBeforeIndex
        );
        for (let i = startIndex; i <= endIndex; i++) {
          let item = items[i];
          if (!item) {
            // The indexes come from before the move, so they can fall
            // outside the items of a window that has already changed.
            continue;
          }
          if (
            !movingTabs.includes(item) &&
            !(isTabGroupLabel(item) && i == startIndex)
          ) {
            tabsInBetween.push(item);
          }
        }
        let extraTranslate = 0;
        let translateY =
          focusableDraggedTab.elementIndex > dropElementIndex
            ? -rect.height
            : rect.height;
        translateY *= movingTabs.length;
        if (draggedTab.pinned != dropTargetPinned) {
          const shiftableItems = this.#dragShiftableItems;
          for (let item of shiftableItems) {
            // We also need to animate these shiftable items and add it to the extraTranslate
            // so the dragged tab ends up in the right position.
            let itemRect = window.windowUtils.getBoundsWithoutFlushing(item);
            extraTranslate += itemRect.height;
            animateElement(item, translateY);
          }
        }
        // Animate tabs in between moving out of the way
        for (let item of tabsInBetween) {
          const element = elementToMove(item);
          if (element) {
            animateElement(element, translateY);
          }
        }
        let draggedTabTranslateY =
          focusableDraggedTab.elementIndex > dropElementIndex
            ? rect.height * tabsInBetween.length
            : -rect.height * tabsInBetween.length;
        draggedTabTranslateY +=
          extraTranslate *
          (focusableDraggedTab.elementIndex > dropElementIndex ? 1 : -1);
        draggedTab.style.zIndex = "9";
        animateElement(draggedTab, draggedTabTranslateY);
      } catch (e) {
        console.error(e);
      }
      Promise.all(animations).finally(() => {
        this.#isAnimatingTabMove = false;
        delete this._dontAnimateTabMove;
      });
    }

    handle_dragend(event) {
      const dt = event.dataTransfer;
      const draggedTab = dt.mozGetDataAt(TAB_DROP_TYPE, 0);
      let ownerGlobal = draggedTab?.documentGlobal;
      const hiddenOnDragStart = isTabGroupLabel(draggedTab)
        ? draggedTab.group
        : draggedTab;
      hiddenOnDragStart.style.visibility = "";
      let thisFromGlobal = ownerGlobal?.gBrowser.tabContainer.tabDragAndDrop;
      for (const element of thisFromGlobal._landingElements ?? []) {
        element.style.visibility = "";
      }
      delete thisFromGlobal._landingElements;
      let currentEssenialContainer =
        ownerGlobal.gZenWorkspaces.getCurrentEssentialsContainer();
      if (currentEssenialContainer?.essentialsPromo) {
        currentEssenialContainer.essentialsPromo.remove();
      }
      // We also call it here to ensure we clear any highlight if the drop happened
      // outside of a valid drop target.
      ownerGlobal.gZenFolders.highlightGroupOnDragOver(null);
      this.ZenDragAndDropService.onDragEnd();
      try {
        super.handle_dragend(event);
      } catch (e) {
        console.error(e);
      }
      thisFromGlobal.clearDragOverVisuals();
      ownerGlobal.gZenPinnedTabManager.removeTabContainersDragoverClass();
      thisFromGlobal._clearDragOverSplit();
      this.#maybeClearVerticalPinnedGridDragOver();
      thisFromGlobal.originalDragImageArgs = [];
      thisFromGlobal._dropLandingArmed = false;
      this.#firstHapticFeedbackPlayed = false;
      window.removeEventListener(
        "dragenter",
        thisFromGlobal.handle_windowDragEnter,
        {
          capture: true,
        }
      );
      this.#isOutOfWindow = false;
      if (thisFromGlobal._browserDragImageWrapper) {
        thisFromGlobal._browserDragImageWrapper.remove();
        delete thisFromGlobal._browserDragImageWrapper;
      }
      if (thisFromGlobal._tempDragImageParent) {
        thisFromGlobal._tempDragImageParent.remove();
        delete thisFromGlobal._tempDragImageParent;
      }
      for (const extra of thisFromGlobal._extraDragImages ?? []) {
        extra.remove();
      }
      delete thisFromGlobal._extraDragImages;
      delete thisFromGlobal._dragImageTabs;
      delete ownerGlobal.gZenCompactModeManager._isTabBeingDragged;
      if (dt.dropEffect !== "move") {
        ownerGlobal.gZenCompactModeManager._clearAllHoverStates();
      }
    }

    #applyDragOverBackground(element) {
      if (this.#lastDropTarget === element) {
        return false;
      }
      if (isEssentialsPromo(element)) {
        element.setAttribute("dragover", "true");
        this.#lastDropTarget = element;
        return true;
      }
      const margin = 2;
      const rect = window.windowUtils.getBoundsWithoutFlushing(element);
      this.#dragOverBackground = document.createElement("div");
      this.#dragOverBackground.id = "zen-dragover-background";
      this.#dragOverBackground.style.height = `${rect.height - margin * 2}px`;
      const toolboxTop =
        window.windowUtils.getBoundsWithoutFlushing(gNavToolbox).top +
        gNavToolbox.clientTop -
        gNavToolbox.scrollTop;
      this.#dragOverBackground.style.top = `${rect.top - toolboxTop + margin}px`;
      gNavToolbox.appendChild(this.#dragOverBackground);
      this.#lastDropTarget = element;
      return true;
    }

    #removeDragOverBackground() {
      if (this.#dragOverBackground) {
        this.#dragOverBackground.remove();
        this.#dragOverBackground = null;
      }
      if (this.#lastDropTarget) {
        this.#lastDropTarget.removeAttribute("dragover");
        this.#lastDropTarget = null;
      }
    }

    clearDragOverVisuals({ clearSplitDropIndicator = true } = {}) {
      this.#removeDragOverBackground();
      if (clearSplitDropIndicator) {
        this._clearDragOverSplit();
      }
      gZenPinnedTabManager.removeTabContainersDragoverClass();
    }

    #canDropIntoFolder(dropElement, draggedTab) {
      let folder = dropElement?.classList.contains("tab-group-label-container")
        ? dropElement.parentElement
        : dropElement?.group;
      if (!folder?.isZenFolder) {
        return true;
      }
      if (folder.isLiveFolder) {
        const liveFolderItemId = draggedTab.getAttribute(
          "zen-live-folder-item-id"
        );
        if (
          !liveFolderItemId ||
          !liveFolderItemId.startsWith(`${folder.id}:`)
        ) {
          return false;
        }
      }
      return true;
    }

    _moveTogetherSelectedTabs() {
      // Override the default behavior of only moving together selected tabs.
    }

    // eslint-disable-next-line complexity
    #applyDragoverIndicator(event, dropElement, movingTabs, draggedTab) {
      // Doesn't show indicator when dragOverSplit
      if (this.#dragOverSplit.canDrop) {
        return;
      }
      const separation = 4;
      const dropZoneSelector = ":is(.zen-drop-target)";
      let shouldPlayHapticFeedback = false;
      let showIndicatorUnderNewTabButton = false;
      let dropBefore = false;
      let dropElementFromEvent = event.target.closest(dropZoneSelector);
      if (!dropElement && dropElementFromEvent?.isZenFolder) {
        // If we're dragging over a folder, we want to show the indicator on the folder itself, not the label.
        dropElementFromEvent = dropElementFromEvent.labelElement;
      }
      dropElement = dropElementFromEvent || dropElement;
      if (!dropElementFromEvent) {
        let hoveringPeriphery = !!event.target.closest(
          ":is(#tabbrowser-arrowscrollbox-periphery, .pinned-tabs-container-separator)"
        );
        if (
          event.target.classList.contains("zen-workspace-empty-space") ||
          hoveringPeriphery
        ) {
          let lastTab = gBrowser.tabs.at(-1);
          let pinnedTabsCount = gBrowser._numVisiblePinTabsWithoutCollapsed;

          // Only if there are no normal tabs to drop after
          showIndicatorUnderNewTabButton =
            lastTab.hasAttribute("zen-empty-tab");
          let useLastPinned =
            (hoveringPeriphery ||
              (showIndicatorUnderNewTabButton &&
                !(pinnedTabsCount - gBrowser._numZenEssentialItems))) &&
            this._prefsShowNewTabButtonTop;
          dropElement =
            (useLastPinned
              ? this._tabbrowserTabs.ariaFocusableItems.at(pinnedTabsCount)
              : this._tabbrowserTabs.ariaFocusableItems.at(-1)) || lastTab;
        }
      }
      dropElement = elementToMove(dropElement);
      this.#maybeClearVerticalPinnedGridDragOver();
      if (this.#lastDropTarget !== dropElement) {
        shouldPlayHapticFeedback = this.#lastDropTarget !== null;
        this.#removeDragOverBackground();
      }
      if (!dropElement) {
        let dragData = draggedTab._dragData;
        dropElement = dragData.dropElement;
        dropBefore = dragData.dropBefore;
      }
      if (!dropElement) {
        this.clearDragOverVisuals();
        return [undefined, null];
      }
      // Essentials should be properly handled by ::animateVerticalPinnedGridDragOver
      if (dropElement.hasAttribute("zen-essential")) {
        this.clearDragOverVisuals();
        // If dropElement is essential, dropElement should be the empty tab
        return [dropBefore, gZenWorkspaces._emptyTab];
      }
      if (dropElement.hasAttribute("zen-empty-tab") && dropElement.group) {
        let secondTab = dropElement.group.tabs[1];
        dropElement = secondTab || dropElement.group.labelContainerElement;
        if (secondTab) {
          dropBefore = true;
        }
      }
      let possibleFolderElement = dropElement.parentElement;
      let isZenFolder = possibleFolderElement?.isZenFolder;
      let canHightlightGroup =
        gZenFolders.highlightGroupOnDragOver(
          possibleFolderElement,
          movingTabs
        ) || !isZenFolder;
      let rect = window.windowUtils.getBoundsWithoutFlushing(dropElement);
      const overlapPercent = (event.clientY - rect.top) / rect.height;
      // We wan't to leave a small threshold (20% for example) so we can drag tabs below and above
      // a folder label without dragging into the folder.
      let threshold =
        Services.prefs.getIntPref(
          "zen.tabs.folder-dragover-threshold-percent"
        ) / 100;
      let dropIntoFolder =
        isZenFolder &&
        (overlapPercent < threshold ||
          (overlapPercent > 1 - threshold &&
            (possibleFolderElement.collapsed ||
              possibleFolderElement.childGroupsAndTabs.length < 2)));
      if (
        canHightlightGroup &&
        !dropIntoFolder &&
        !this.#canDropIntoFolder(dropElement, draggedTab)
      ) {
        this.clearDragOverVisuals();
        dropElement = null;
        return [dropBefore, dropElement];
      }
      if (
        isTabGroupLabel(draggedTab) &&
        draggedTab.group?.isZenFolder &&
        (((isTab(dropElement) ||
          dropElement.hasAttribute("split-view-group")) &&
          (!dropElement.pinned || dropElement.hasAttribute("zen-essential"))) ||
          showIndicatorUnderNewTabButton)
      ) {
        dropElement = null;
        this.clearDragOverVisuals();
        return [dropBefore, dropElement];
      }
      if (
        isTab(dropElement) ||
        dropIntoFolder ||
        showIndicatorUnderNewTabButton ||
        dropElement.hasAttribute("split-view-group")
      ) {
        if (showIndicatorUnderNewTabButton) {
          rect = window.windowUtils.getBoundsWithoutFlushing(
            this.#dragShiftableItems.at(-1)
          );
        }
        dropBefore =
          !showIndicatorUnderNewTabButton && this._dropsBefore(event, rect);
        const top = Math.round(dropBefore ? rect.top : rect.top + rect.height);
        const indicatorStyle = gZenPinnedTabManager.dragIndicator.style;
        if (indicatorStyle.getPropertyValue("--indicator-top") !== `${top}px`) {
          shouldPlayHapticFeedback = true;
        }
        this._placeDropIndicator({
          left: rect.left + separation / 2,
          width: rect.width - separation,
          top,
        });
        this.#removeDragOverBackground();
        if (!isTab(dropElement) && dropElement?.parentElement?.isZenFolder) {
          dropElement = dropElement.parentElement;
        }
      } else if (
        dropElement.classList.contains("zen-drop-target") &&
        canHightlightGroup
      ) {
        shouldPlayHapticFeedback =
          this.#applyDragOverBackground(dropElement) &&
          !gZenPinnedTabManager._dragIndicator;
        gZenPinnedTabManager.removeTabContainersDragoverClass();
        dropElement = dropElement.parentElement?.labelElement || dropElement;
        if (dropElement.classList.contains("zen-current-workspace-indicator")) {
          dropElement =
            elementToMove(
              this._tabbrowserTabs.ariaFocusableItems.at(
                gBrowser._numZenEssentialItems
              )
            ) || dropElement;
          dropBefore = true;
        }
      }
      if (shouldPlayHapticFeedback && !this.#firstHapticFeedbackPlayed) {
        // The first haptic feedback can often be too annoying,
        // so we skip it, but play for subsequent dragovers.
        this.#firstHapticFeedbackPlayed = true;
        shouldPlayHapticFeedback = false;
      }
      if (shouldPlayHapticFeedback) {
        // eslint-disable-next-line mozilla/valid-services
        Services.zen.playHapticFeedback();
      }
      return [dropBefore, dropElement];
    }

    #getDragImageOffset(event, tab, draggingTabs) {
      if (draggingTabs.length > 1) {
        return {
          offsetX: 18,
          offsetY: 18,
        };
      }
      const rect = tab.getBoundingClientRect();
      return {
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
      };
    }

    /**
     * The essentials are a grid whose column count follows the sidebar's
     * width and the number of tabs in it, so measuring it once at the start
     * of a drag leaves every shift after a reflow answering for a layout
     * that is no longer there.
     *
     * Counted off offsetTop rather than off the tabs' boxes, because by
     * this point the tabs carry the transforms the drag has given them and
     * their boxes say where they have been moved to, not where the grid
     * put them.
     *
     * @param {Element?} container - The grid the tabs are laid out in
     * @returns {number?} How many tabs a row holds, or null when there are
     *   none to count
     */
    #countEssentialColumns(container) {
      const first = container?.firstElementChild;
      if (!first) {
        return null;
      }
      let columns = 0;
      for (const child of container.children) {
        if (child.offsetTop !== first.offsetTop) {
          break;
        }
        columns++;
      }
      return columns || null;
    }

    // eslint-disable-next-line complexity
    #animateVerticalPinnedGridDragOver(event) {
      let draggedTab = event.dataTransfer.mozGetDataAt(TAB_DROP_TYPE, 0);
      let dragData = draggedTab._dragData;
      let movingTabs = dragData.movingTabs;
      if (!gZenPinnedTabManager.canEssentialBeAdded(draggedTab)) {
        return;
      }
      let essentialsPromoStatus = this.createZenEssentialsPromo();
      this.clearDragOverVisuals();
      switch (essentialsPromoStatus) {
        case "shown":
        case "created":
          this.#makeDragImageEssential(event);
          return;
      }

      const draggedElement = elementToMove(draggedTab);
      const draggedIsEssential = draggedElement?.hasAttribute("zen-essential");

      if (!this._fakeEssentialTab) {
        const numEssentials = gBrowser._numZenEssentialItems;
        let pinnedTabs = this._tabbrowserTabs.ariaFocusableItems.slice(
          0,
          numEssentials
        );
        this._fakeEssentialTab = document.createXULElement("vbox");
        this._fakeEssentialTab.style.height =
          "calc(var(--tab-min-height) + var(--tab-margin-block) * 2)";
        this._fakeEssentialTab.elementIndex = numEssentials;
        this._fakeEssentialTab.setAttribute("zen-drag-placeholder", "true");
        delete dragData.animDropElementIndex;
        if (!draggedIsEssential) {
          const container = event.target.closest(".zen-essentials-container");
          container.appendChild(this._fakeEssentialTab);
          pinnedTabs.push(this._fakeEssentialTab);
          gZenWorkspaces.updateTabsContainers({ target: container });
          this._fakeEssentialTab.getBoundingClientRect(); // Initialize layout
        }
        this.#makeDragImageEssential(event);
        let tabsPerRow = 0;
        let position = RTL_UI
          ? window.windowUtils.getBoundsWithoutFlushing(
              this._tabbrowserTabs.pinnedTabsContainer
            ).right
          : 0;
        for (let pinnedTab of pinnedTabs) {
          let tabPosition;
          let rect = window.windowUtils.getBoundsWithoutFlushing(
            elementToMove(pinnedTab)
          );
          if (RTL_UI) {
            tabPosition = rect.right;
            if (tabPosition > position) {
              break;
            }
          } else {
            tabPosition = rect.left;
            if (tabPosition < position) {
              break;
            }
          }
          tabsPerRow++;
          position = tabPosition;
        }
        this.#maxTabsPerRow = tabsPerRow;
      }
      let usingFakeElement = !!this._fakeEssentialTab.parentElement;
      let elementMoving = usingFakeElement
        ? this._fakeEssentialTab
        : draggedElement;
      let movingLogicalItem = usingFakeElement
        ? this._fakeEssentialTab
        : draggedTab;
      this.#maxTabsPerRow =
        this.#countEssentialColumns(
          elementMoving.closest(".zen-essentials-container")
        ) ?? this.#maxTabsPerRow;
      if (usingFakeElement) {
        movingTabs = [this._fakeEssentialTab];
      }

      let dragDataScreenX = usingFakeElement
        ? this._fakeEssentialTab.screenX
        : dragData.screenX;
      let dragDataScreenY = usingFakeElement
        ? this._fakeEssentialTab.screenY
        : dragData.screenY;

      dragData.animLastScreenX ??= dragDataScreenX;
      dragData.animLastScreenY ??= dragDataScreenY;

      let screenX = event.screenX;
      let screenY = event.screenY;

      if (
        screenY == dragData.animLastScreenY &&
        screenX == dragData.animLastScreenX
      ) {
        return;
      }

      let tabs = this._tabbrowserTabs.ariaFocusableItems.slice(
        0,
        gBrowser._numZenEssentialItems
      );
      if (usingFakeElement) {
        tabs.push(this._fakeEssentialTab);
      }

      let directionX = screenX > dragData.animLastScreenX;
      let directionY = screenY > dragData.animLastScreenY;
      dragData.animLastScreenY = screenY;
      dragData.animLastScreenX = screenX;

      let { width: tabWidth, height: tabHeight } =
        elementMoving.getBoundingClientRect();
      tabWidth += 4; // Add 6px to account for the gap
      tabHeight += 4;
      let shiftSizeX = tabWidth;
      let shiftSizeY = tabHeight;
      dragData.tabWidth = tabWidth;
      dragData.tabHeight = tabHeight;

      // Move the dragged tab based on the mouse position.
      let firstTabInRow;
      let lastTabInRow;
      let lastTab = elementToMove(tabs.at(-1));
      if (RTL_UI) {
        firstTabInRow =
          tabs.length >= this.#maxTabsPerRow
            ? elementToMove(tabs[this.#maxTabsPerRow - 1])
            : lastTab;
        lastTabInRow = elementToMove(tabs[0]);
      } else {
        firstTabInRow = elementToMove(tabs[0]);
        lastTabInRow =
          tabs.length >= this.#maxTabsPerRow
            ? elementToMove(tabs[this.#maxTabsPerRow - 1])
            : lastTab;
      }
      let lastMovingBox = elementToMove(movingTabs.at(-1));
      let firstMovingBox = elementToMove(movingTabs[0]);
      let lastMovingTabScreenX = lastMovingBox.screenX;
      let lastMovingTabScreenY = lastMovingBox.screenY;
      let firstMovingTabScreenX = firstMovingBox.screenX;
      let firstMovingTabScreenY = firstMovingBox.screenY;
      let translateX = screenX - dragDataScreenX;
      let translateY = screenY - dragDataScreenY;
      let firstBoundX = firstTabInRow.screenX - firstMovingTabScreenX;
      let firstBoundY = this._tabbrowserTabs.screenY - firstMovingTabScreenY;
      let lastBoundX =
        lastTabInRow.screenX +
        lastTabInRow.getBoundingClientRect().width -
        (lastMovingTabScreenX + tabWidth);
      let lastBoundY = lastTab.screenY - lastMovingTabScreenY;
      lastBoundX += 4;
      firstBoundY += 6;
      translateX = Math.min(Math.max(translateX, firstBoundX), lastBoundX);
      translateY = Math.min(Math.max(translateY, firstBoundY), lastBoundY);

      // Center the tab under the cursor if the tab is not under the cursor while dragging
      if (
        screen < elementMoving.screenY + translateY ||
        screen > elementMoving.screenY + tabHeight + translateY
      ) {
        translateY = screen - elementMoving.screenY - tabHeight / 2;
      }

      if (!usingFakeElement) {
        for (let tab of movingTabs) {
          elementToMove(tab).style.transform =
            `translate(${translateX}px, ${translateY}px)`;
        }
      }

      dragData.translateX = translateX;
      dragData.translateY = translateY;

      // Determine what tab we're dragging over.
      // * Single tab dragging: Point of reference is the center of the dragged tab. If that
      //   point touches a background tab, the dragged tab would take that
      //   tab's position when dropped.
      // * Multiple tabs dragging: All dragged tabs are one "giant" tab with two
      //   points of reference (center of tabs on the extremities). When
      //   mouse is moving from top to bottom, the bottom reference gets activated,
      //   otherwise the top reference will be used. Everything else works the same
      //   as single tab dragging.
      // * We're doing a binary search in order to reduce the amount of
      //   tabs we need to check.

      tabs = tabs.filter(
        t => !movingTabs.includes(t) || t == movingLogicalItem
      );
      let firstTabCenterX = firstMovingTabScreenX + translateX + tabWidth / 2;
      let lastTabCenterX = lastMovingTabScreenX + translateX + tabWidth / 2;
      let tabCenterX = directionX ? lastTabCenterX : firstTabCenterX;
      let firstTabCenterY = firstMovingTabScreenY + translateY + tabHeight / 2;
      let lastTabCenterY = lastMovingTabScreenY + translateY + tabHeight / 2;
      let tabCenterY = directionY ? lastTabCenterY : firstTabCenterY;

      let shiftNumber = this.#maxTabsPerRow - movingTabs.length;

      let getTabShift = (tab, dropIndex) => {
        if (
          tab.elementIndex < movingLogicalItem.elementIndex &&
          tab.elementIndex >= dropIndex
        ) {
          // If tab is at the end of a row, shift back and down
          let tabRow = Math.ceil((tab.elementIndex + 1) / this.#maxTabsPerRow);
          let shiftedTabRow = Math.ceil(
            (tab.elementIndex + 1 + movingTabs.length) / this.#maxTabsPerRow
          );
          if (tab.elementIndex && tabRow != shiftedTabRow) {
            return [
              RTL_UI ? tabWidth * shiftNumber : -tabWidth * shiftNumber,
              shiftSizeY,
            ];
          }
          return [RTL_UI ? -shiftSizeX : shiftSizeX, 0];
        }
        if (
          tab.elementIndex > movingLogicalItem.elementIndex &&
          tab.elementIndex < dropIndex
        ) {
          // If tab is not index 0 and at the start of a row, shift across and up
          let tabRow = Math.floor(tab.elementIndex / this.#maxTabsPerRow);
          let shiftedTabRow = Math.floor(
            (tab.elementIndex - movingTabs.length) / this.#maxTabsPerRow
          );
          if (tab.elementIndex && tabRow != shiftedTabRow) {
            return [
              RTL_UI ? -tabWidth * shiftNumber : tabWidth * shiftNumber,
              -shiftSizeY,
            ];
          }
          return [RTL_UI ? shiftSizeX : -shiftSizeX, 0];
        }
        return [0, 0];
      };

      let low = 0;
      let high = tabs.length - 1;
      let newIndex = -1;
      let oldIndex =
        dragData.animDropElementIndex ?? movingTabs[0].elementIndex;
      while (low <= high) {
        let mid = Math.floor((low + high) / 2);
        if (tabs[mid] == movingLogicalItem && ++mid > high) {
          break;
        }
        let [shiftX, shiftY] = getTabShift(tabs[mid], oldIndex);
        let midBox = elementToMove(tabs[mid]);
        screenX = midBox.screenX + shiftX;
        screenY = midBox.screenY + shiftY;

        if (screenY + tabHeight < tabCenterY) {
          low = mid + 1;
        } else if (screenY > tabCenterY) {
          high = mid - 1;
        } else if (
          RTL_UI ? screenX + tabWidth < tabCenterX : screenX > tabCenterX
        ) {
          high = mid - 1;
        } else if (
          RTL_UI ? screenX > tabCenterX : screenX + tabWidth < tabCenterX
        ) {
          low = mid + 1;
        } else {
          newIndex = tabs[mid].elementIndex;
          break;
        }
      }

      if (newIndex >= oldIndex && newIndex < tabs.length) {
        newIndex++;
      }

      if (newIndex < 0) {
        newIndex = oldIndex;
      }

      if (newIndex == dragData.animDropElementIndex) {
        return;
      }

      // eslint-disable-next-line mozilla/valid-services
      Services.zen.playHapticFeedback();

      dragData.animDropElementIndex = newIndex;
      dragData.dropElement = tabs[Math.min(newIndex, tabs.length - 1)];
      dragData.dropBefore = newIndex < tabs.length;

      // Shift background tabs to leave a gap where the dragged tab
      // would currently be dropped.
      for (let tab of tabs) {
        if (tab != movingLogicalItem) {
          let [shiftX, shiftY] = getTabShift(tab, newIndex);
          elementToMove(tab).style.transform =
            shiftX || shiftY ? `translate(${shiftX}px, ${shiftY}px)` : "";
        }
      }
    }

    #maybeClearVerticalPinnedGridDragOver() {
      if (this._fakeEssentialTab) {
        this._fakeEssentialTab.remove();
        delete this._fakeEssentialTab;
        for (let item of this._tabbrowserTabs.ariaFocusableItems.slice(
          0,
          gBrowser._numZenEssentialItems
        )) {
          elementToMove(item).style.transform = "";
        }
        gZenWorkspaces.updateTabsContainers();
      }
    }

    #makeDragImageEssential(event) {
      const dt = event.dataTransfer;
      const draggedTab = event.dataTransfer.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (this.#dragImageEssential) {
        return;
      }
      this.#dragImageEssential = true;
      const dragData = draggedTab._dragData;
      const draggedEl = elementToMove(draggedTab);
      const wasEssential = draggedEl.hasAttribute("zen-essential");
      const draggedTabRect = this.#essentialTileRect(event, draggedEl);
      for (const { wrapper, tab } of this.#dragImageClones(draggedTab)) {
        tab.setAttribute("zen-essential", "true");
        tab.setAttribute("pinned", "true");
        tab.setAttribute("selected", "true");
        if (tab.hasAttribute("split-view-group")) {
          for (const subTab of tab.querySelectorAll(".tabbrowser-tab")) {
            subTab.setAttribute("zen-essential", "true");
            subTab.setAttribute("pinned", "true");
            gZenPinnedTabManager.setEssentialTabIcon(subTab);
          }
        }
        tab.style.minWidth =
          tab.style.maxWidth =
          wrapper.style.width =
            draggedTabRect.width + "px";
        tab.style.minHeight =
          tab.style.maxHeight =
          wrapper.style.height =
            draggedTabRect.height + "px";
        if (wasEssential) {
          // Back to how the drag began.
          tab.style.transform = "";
          continue;
        }
        const offsetY = dragData.offsetY;
        const offsetX = dragData.offsetX;
        // Apply a transform translate to the tab in order to center it within the drag image
        tab.style.transform = `translate(${(54 - offsetX) / 2}px, ${(50 - offsetY) / 2}px)`;
        gZenPinnedTabManager.setEssentialTabIcon(tab);
      }
      if (wasEssential) {
        dt.updateDragImage(...this.originalDragImageArgs);
      } else {
        dt.updateDragImage(this.originalDragImageArgs[0], -16, -16);
      }
    }

    /**
     * Every drag image with the tab it shows. The drag image itself and,
     * on macOS, one for each further dragged tab.
     *
     * @param {Element} draggedTab
     * @returns {{wrapper: Element, tab: Element, source: Element}[]} Each
     *   image's wrapper, the clone in it, and the tab it was cloned from
     */
    #dragImageClones(draggedTab) {
      const wrappers = [
        this.originalDragImageArgs[0],
        ...(this._extraDragImages ?? []),
      ];
      const sources = this._dragImageTabs ?? [draggedTab];
      return wrappers.map((wrapper, i) => ({
        wrapper,
        tab: wrapper.firstElementChild,
        source: sources[i] ?? draggedTab,
      }));
    }

    /**
     * The size the dragged tab takes as an essential. Its own when it is
     * one, the tile made for it in the grid, or, with only the promo shown,
     * a tile as the grid would lay it out.
     *
     * @param {DragEvent} event
     * @param {Element} draggedTab
     * @returns {{width: number, height: number}}
     */
    #essentialTileRect(event, draggedTab) {
      const bounds = element =>
        window.windowUtils.getBoundsWithoutFlushing(element);
      if (draggedTab.hasAttribute("zen-essential")) {
        return bounds(draggedTab);
      }
      if (this._fakeEssentialTab?.isConnected) {
        return bounds(this._fakeEssentialTab);
      }
      const container =
        event.target.closest(".zen-essentials-container") ??
        gZenWorkspaces.getCurrentEssentialsContainer();
      const height = parseFloat(
        getComputedStyle(container).getPropertyValue("--tab-min-height")
      );
      return {
        width: Math.max(bounds(container).width * 0.237, height + 4),
        height,
      };
    }

    #makeDragImageNonEssential(event) {
      const dt = event.dataTransfer;
      const draggedTab = event.dataTransfer.mozGetDataAt(TAB_DROP_TYPE, 0);
      if (!this.#dragImageEssential) {
        return;
      }
      this.#dragImageEssential = false;
      // An essential takes the size of a row in the strip, as any tab there.
      const draggedEl = elementToMove(draggedTab);
      let model = draggedEl;
      if (draggedEl.hasAttribute("zen-essential")) {
        model =
          this._tabbrowserTabs.ariaFocusableItems.find(
            item => isTab(item) && !item.hasAttribute("zen-essential")
          ) ?? draggedEl;
      }
      const rect = window.windowUtils.getBoundsWithoutFlushing(model);
      const clones = this.#dragImageClones(draggedTab);
      for (const { wrapper, tab, source } of clones) {
        tab.style.setProperty("transition", "none", "important");
        tab.removeAttribute("zen-essential");
        tab.removeAttribute("pinned");
        if (tab.hasAttribute("split-view-group")) {
          for (const subTab of tab.querySelectorAll(".tabbrowser-tab")) {
            subTab.removeAttribute("zen-essential");
            subTab.removeAttribute("pinned");
          }
        }
        tab.style.minWidth = tab.style.maxWidth = "";
        tab.style.minHeight = tab.style.maxHeight = "";
        tab.style.transform = "";
        wrapper.style.width = rect.width + "px";
        wrapper.style.height = rect.height + "px";
        if (source.hasAttribute("zen-essential") && tab.textLabel) {
          tab.textLabel.textContent = source.label.slice(
            0,
            Math.floor(rect.width / 6)
          );
        }
      }
      setTimeout(() => {
        for (const { tab } of clones) {
          tab.style.transition = "";
        }
        dt.updateDragImage(...this.originalDragImageArgs);
      }, 50);
    }
  };
}
