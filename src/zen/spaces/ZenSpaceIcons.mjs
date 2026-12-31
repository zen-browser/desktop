/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

class nsZenWorkspaceIcons extends MozXULElement {
  #hasConnected = false;

  connectedCallback() {
    if (this.delayConnectedCallback() || this.#hasConnected) {
      return;
    }

    this.#hasConnected = true;
    window.addEventListener("ZenWorkspacesUIUpdate", this, true);

    this.initDragAndDrop();
    this.addEventListener("mouseover", e => {
      if (e.shiftKey || this.isReorderMode) {
        return;
      }
      const target = e.target.closest("toolbarbutton[zen-workspace-id]");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", inline: "nearest" });
      }
    });
  }

  initDragAndDrop() {
    let dragStart = 0;
    let draggedTab = null;
    let originalNextSibling = null;
    let mergeTarget = null;
    let mergeTimer = 0;
    let mergeMode = false;
    let dragMoved = false;
    let lastMoveEvent = null;
    const savedTooltips = new Map();

    const suppressTooltips = () => {
      for (const button of this.querySelectorAll(
        "toolbarbutton[zen-workspace-id]"
      )) {
        if (button.hasAttribute("tooltiptext")) {
          savedTooltips.set(button, button.getAttribute("tooltiptext"));
          button.removeAttribute("tooltiptext");
        }
      }
      const openTooltip = document.querySelector("tooltip[state='open']");
      openTooltip?.hidePopup?.();
    };

    const restoreTooltips = () => {
      for (const [button, text] of savedTooltips) {
        if (button.isConnected) {
          button.setAttribute("tooltiptext", text);
        }
      }
      savedTooltips.clear();
    };

    const clearMergeTimer = () => {
      if (mergeTimer) {
        clearTimeout(mergeTimer);
        mergeTimer = 0;
      }
    };

    const ensureMergeHint = () => {
      let hint = document.getElementById("zen-workspace-merge-hint");
      if (!hint) {
        hint = document.createElement("div");
        hint.id = "zen-workspace-merge-hint";
        hint.className = "zen-workspace-merge-hint";
        hint.setAttribute("role", "tooltip");
        hint.hidden = true;
        document.documentElement.appendChild(hint);
      }
      return hint;
    };

    const showMergeHint = async target => {
      const hint = ensureMergeHint();
      const targetId = target.getAttribute("zen-workspace-id");
      const targetName =
        gZenWorkspaces.getWorkspaceFromId(targetId)?.name || targetId;
      const text = await document.l10n.formatValue(
        "zen-workspaces-merge-hint",
        { target: targetName }
      );
      if (!mergeMode || mergeTarget !== target) {
        return;
      }
      hint.textContent = text;
      hint.hidden = false;
      const rect = target.getBoundingClientRect();
      const vertical =
        document.documentElement.getAttribute("zen-sidebar-expanded") != "true";
      hint.classList.toggle("vertical", vertical);
      const hintRect = hint.getBoundingClientRect();
      const width = hintRect.width;
      const height = hintRect.height;
      let left,
        top,
        placeAbove = false;
      if (vertical) {
        left = rect.right + 8;
        top = rect.top + rect.height / 2;
        if (left + width > window.innerWidth - 8) {
          left = Math.max(8, rect.left - 8 - width);
        }
        top = Math.min(
          Math.max(top, height / 2 + 8),
          window.innerHeight - height / 2 - 8
        );
      } else {
        left = rect.left + rect.width / 2;
        top = rect.bottom + 8;
        if (top + height > window.innerHeight - 8) {
          top = rect.top - 8;
          placeAbove = true;
        }
        const half = width / 2 + 8;
        left = Math.min(Math.max(left, half), window.innerWidth - half);
      }
      hint.classList.toggle("above", placeAbove);
      hint.style.left = `${left}px`;
      hint.style.top = `${Math.max(8, top)}px`;
    };

    const hideMergeHint = () => {
      const hint = document.getElementById("zen-workspace-merge-hint");
      if (hint) {
        hint.hidden = true;
      }
    };

    const resetMergeTarget = () => {
      hideMergeHint();
      if (mergeTarget) {
        mergeTarget.removeAttribute("drag-merge-target");
        mergeTarget = null;
      }
      this.removeAttribute("merge-mode");
    };

    const endMergeMode = () => {
      clearMergeTimer();
      resetMergeTarget();
      mergeMode = false;
    };

    const getWorkspaceButtonAt = event => {
      const button = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("toolbarbutton[zen-workspace-id]");
      return button && this.contains(button) ? button : null;
    };

    const getMergeCandidate = event => {
      const target = getWorkspaceButtonAt(event);
      if (!target || target === draggedTab) {
        return null;
      }
      // Only the center arms a merge; edges keep the normal reorder action.
      const rect = target.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      if (
        Math.abs(event.clientX - centerX) > rect.width * 0.3 ||
        Math.abs(event.clientY - centerY) > rect.height * 0.3
      ) {
        return null;
      }
      const sourceId = draggedTab.getAttribute("zen-workspace-id");
      const targetId = target.getAttribute("zen-workspace-id");
      return gZenWorkspaces.canMergeSpaces(sourceId, targetId) ? target : null;
    };

    const isPointerOverTarget = (event, target) => {
      const rect = target.getBoundingClientRect();
      const padding = 4;
      return (
        event.clientX >= rect.left - padding &&
        event.clientX <= rect.right + padding &&
        event.clientY >= rect.top - padding &&
        event.clientY <= rect.bottom + padding
      );
    };

    const restoreDraggedPosition = () => {
      if (originalNextSibling?.parentNode === this) {
        this.insertBefore(draggedTab, originalNextSibling);
      } else {
        this.appendChild(draggedTab);
      }
    };

    const enterMergeMode = target => {
      if (!draggedTab || !target || !this.contains(target)) {
        return;
      }
      mergeMode = true;
      clearMergeTimer();
      mergeTarget = target;
      mergeTarget.setAttribute("drag-merge-target", "true");
      this.setAttribute("merge-mode", "true");
      this.isReorderMode = false;
      restoreDraggedPosition();
      showMergeHint(mergeTarget).catch(console.error);
      /* eslint-disable mozilla/valid-services */
      Services.zen.playHapticFeedback();
      /* eslint-enable mozilla/valid-services */
    };

    const updateReorder = moveEvent => {
      const isVertical =
        document.documentElement.getAttribute("zen-sidebar-expanded") != "true";
      const clientPos = isVertical ? "clientY" : "clientX";
      const tabs = [...this.children];
      const mouse = moveEvent[clientPos];

      for (const tab of tabs) {
        if (tab === draggedTab) {
          continue;
        }
        const rect = tab.getBoundingClientRect();
        if (
          mouse > rect[isVertical ? "top" : "left"] &&
          mouse < rect[isVertical ? "bottom" : "right"]
        ) {
          const nextSibling = draggedTab.nextSibling;
          if (
            mouse <
            rect[isVertical ? "top" : "left"] +
              rect[isVertical ? "height" : "width"] / 2
          ) {
            this.insertBefore(draggedTab, tab);
          } else {
            this.insertBefore(draggedTab, tab.nextSibling);
          }
          if (nextSibling !== draggedTab.nextSibling) {
            /* eslint-disable mozilla/valid-services */
            Services.zen.playHapticFeedback();
            /* eslint-enable mozilla/valid-services */
          }
        }
      }
    };

    const cleanupDrag = () => {
      clearMergeTimer();
      resetMergeTarget();
      mergeMode = false;
      this.removeAttribute("merge-mode");
      this.isReorderMode = false;
      restoreTooltips();
    };

    this.addEventListener("mousedown", e => {
      const target = e.target.closest("toolbarbutton[zen-workspace-id]");
      if (!target || e.button != 0 || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const isVertical =
        document.documentElement.getAttribute("zen-sidebar-expanded") != "true";
      const clientPos = isVertical ? "clientY" : "clientX";

      this.isReorderMode = false;
      dragStart = e[clientPos];
      draggedTab = target;
      originalNextSibling = target.nextElementSibling;
      mergeTarget = null;
      mergeMode = false;
      dragMoved = false;
      lastMoveEvent = null;
      draggedTab.setAttribute("dragged", "true");
      suppressTooltips();

      e.stopPropagation();

      const mouseMoveHandler = moveEvent => {
        if (!draggedTab) {
          return;
        }
        lastMoveEvent = moveEvent;
        if (Math.abs(moveEvent[clientPos] - dragStart) > 5) {
          dragMoved = true;
        }

        if (mergeMode) {
          if (isPointerOverTarget(moveEvent, mergeTarget)) {
            return;
          }
          endMergeMode();
        }
        if (dragMoved) {
          this.isReorderMode = true;
        }

        const candidate = getMergeCandidate(moveEvent);
        if (candidate) {
          if (candidate !== mergeTarget) {
            clearMergeTimer();
            resetMergeTarget();
            mergeTarget = candidate;
            const delay = Services.prefs.getIntPref(
              "zen.workspaces.dnd-merge-delay",
              700
            );
            mergeTimer = setTimeout(() => {
              mergeTimer = 0;
              if (
                draggedTab &&
                mergeTarget === candidate &&
                this.contains(candidate)
              ) {
                enterMergeMode(candidate);
              }
            }, delay);
          }
          return;
        }

        if (mergeTarget) {
          clearMergeTimer();
          resetMergeTarget();
        }
        if (this.isReorderMode) {
          updateReorder(moveEvent);
        }
      };

      const keyDownHandler = event => {
        if (event.key !== "Escape" || !draggedTab) {
          return;
        }
        event.preventDefault();
        document.removeEventListener("mousemove", mouseMoveHandler);
        document.removeEventListener("mouseup", mouseUpHandler);
        document.removeEventListener("keydown", keyDownHandler);
        restoreDraggedPosition();
        draggedTab.removeAttribute("dragged");
        draggedTab = null;
        cleanupDrag();
      };

      const mouseUpHandler = () => {
        document.removeEventListener("mousemove", mouseMoveHandler);
        document.removeEventListener("mouseup", mouseUpHandler);
        document.removeEventListener("keydown", keyDownHandler);
        if (!draggedTab) {
          return;
        }
        const dragged = draggedTab;
        const wasMergeMode = mergeMode;
        const target = mergeTarget;
        const lastEvent = lastMoveEvent;
        const moved = dragMoved;
        cleanupDrag();
        dragged.removeAttribute("dragged");
        draggedTab = null;
        if (moved || wasMergeMode) {
          this._suppressCommand = true;
          setTimeout(() => {
            this._suppressCommand = false;
          }, 0);
        }

        if (wasMergeMode && target) {
          const sourceId = dragged.getAttribute("zen-workspace-id");
          const targetId = target.getAttribute("zen-workspace-id");
          // Let the current mouseup settle before opening the confirmation.
          setTimeout(() => {
            gZenWorkspaces.requestSpaceMerge(sourceId, targetId);
          }, 0);
          return;
        }
        if (moved && lastEvent) {
          updateReorder(lastEvent);
        }
        this.reorderWorkspaceToIndex(
          dragged,
          Array.from(this.children).indexOf(dragged)
        );
      };

      document.addEventListener("mousemove", mouseMoveHandler);
      document.addEventListener("mouseup", mouseUpHandler);
      document.addEventListener("keydown", keyDownHandler);
    });
  }

  #createWorkspaceIcon(workspace) {
    const button = document.createXULElement("toolbarbutton");
    button.setAttribute("class", "subviewbutton toolbarbutton-1");
    button.setAttribute("zen-workspace-id", workspace.uuid);
    button.setAttribute("context", "zenWorkspaceMoreActions");
    button.addEventListener("command", this);
    this.#updateWorkspaceIcon(button, workspace);
    return button;
  }

  /**
   * Syncs the parts of a workspace button that can change between updates, so
   * an existing button can be reused instead of rebuilt.
   *
   * @param {Element} button - The button standing in for the workspace
   * @param {object} workspace - The workspace it represents
   */
  #updateWorkspaceIcon(button, workspace) {
    button.setAttribute("tooltiptext", workspace.name);

    const isSvgIcon = !!workspace.icon?.endsWith(".svg");
    const hasIcon = gZenWorkspaces.workspaceHasIcon(workspace);

    let image = button.querySelector("img.zen-workspace-icon");
    if (hasIcon && isSvgIcon) {
      if (!image) {
        image = document.createElement("img");
        image.classList.add("zen-workspace-icon");
        button.appendChild(image);
      }
      if (image.getAttribute("src") !== workspace.icon) {
        image.src = workspace.icon;
      }
    } else {
      image?.remove();
    }

    let icon = button.querySelector("label.zen-workspace-icon");
    if (isSvgIcon) {
      icon?.remove();
      return;
    }
    if (!icon) {
      icon = document.createXULElement("label");
      icon.setAttribute("class", "zen-workspace-icon no-squircles");
      button.appendChild(icon);
    }
    if (hasIcon) {
      icon.removeAttribute("no-icon");
      icon.textContent = workspace.icon;
    } else {
      icon.setAttribute("no-icon", true);
      icon.textContent = "";
    }
  }

  async #updateIcons() {
    const workspaces = gZenWorkspaces.getWorkspaces();
    const reusable = new Map();
    for (const button of this.children) {
      const uuid = button.getAttribute("zen-workspace-id");
      if (uuid) {
        reusable.set(uuid, button);
      }
    }

    let slot = this.firstElementChild;
    for (const workspace of workspaces) {
      const existing = reusable.get(workspace.uuid);
      if (existing) {
        reusable.delete(workspace.uuid);
        this.#updateWorkspaceIcon(existing, workspace);
      }
      const button = existing ?? this.#createWorkspaceIcon(workspace);
      if (button === slot) {
        slot = slot.nextElementSibling;
      } else if (existing) {
        this.moveBefore(button, slot);
      } else {
        this.insertBefore(button, slot);
      }
    }
    for (const button of reusable.values()) {
      button.remove();
    }

    if (workspaces.length <= 1) {
      this.setAttribute("dont-show", "true");
    } else {
      this.removeAttribute("dont-show");
    }
    gZenWorkspaces.onWindowResize();
  }

  on_command(event) {
    if (this._suppressCommand) {
      this._suppressCommand = false;
      return;
    }
    const button = event.target;
    const uuid = button.getAttribute("zen-workspace-id");
    if (uuid) {
      gZenWorkspaces.changeWorkspaceWithID(uuid);
    }
  }

  async on_ZenWorkspacesUIUpdate(event) {
    await this.#updateIcons();
    this.activeIndex = event.detail.activeIndex;
  }

  set activeIndex(uuid) {
    const buttons = this.querySelectorAll("toolbarbutton");
    if (!buttons.length) {
      return;
    }
    let i = 0;
    let selected = -1;
    for (const button of buttons) {
      if (button.getAttribute("zen-workspace-id") == uuid) {
        selected = i;
      } else if (button.hasAttribute("active")) {
        button.removeAttribute("active");
      }
      i++;
    }
    if (selected == -1) {
      return;
    }
    buttons[selected].setAttribute("active", true);
    window.promiseDocumentFlushed(() => {
      buttons[selected].scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
      });
    });
    this.setAttribute("selected", selected);
  }

  get activeIndex() {
    const selected = this.getAttribute("selected");
    const buttons = this.querySelectorAll("toolbarbutton");
    let i = 0;
    for (const button of buttons) {
      if (i == selected) {
        return button.getAttribute("zen-workspace-id");
      }
      i++;
    }
    return null;
  }

  get isReorderMode() {
    return this.hasAttribute("reorder-mode");
  }

  set isReorderMode(value) {
    if (value) {
      this.setAttribute("reorder-mode", "true");
    } else {
      this.removeAttribute("reorder-mode");
      this.style.removeProperty("--zen-workspace-icon-width");
      this.style.removeProperty("--zen-workspace-icon-height");
    }
  }

  reorderWorkspaceToIndex(draggedTab, index) {
    const workspaceId = draggedTab.getAttribute("zen-workspace-id");
    gZenWorkspaces.reorderWorkspace(workspaceId, index);
  }
}

customElements.define("zen-workspace-icons", nsZenWorkspaceIcons);
