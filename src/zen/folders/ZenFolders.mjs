// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { nsZenDOMOperatedFeature } from "chrome://browser/content/zen-components/ZenCommonUtils.mjs";

function formatRelativeTime(timestamp) {
  const now = Date.now();

  const sec = Math.floor((now - timestamp) / 1000);
  if (sec < 60) {
    return "Just now";
  }

  const min = Math.floor(sec / 60);
  if (min < 60) {
    return `${min} minute${min === 1 ? "" : "s"} ago`;
  }

  const hour = Math.floor(min / 60);
  if (hour < 24) {
    return `${hour} hour${hour === 1 ? "" : "s"} ago`;
  }

  const day = Math.floor(hour / 24);
  if (day < 30) {
    return `${day} day${day === 1 ? "" : "s"} ago`;
  }

  const month = Math.floor(day / 30);
  return `${month} month${month === 1 ? "" : "s"} ago`;
}

function groupIsCollapsiblePins(group) {
  return group?.tagName.toLowerCase() === "zen-workspace-collapsible-pins";
}

class nsZenFolders extends nsZenDOMOperatedFeature {
  #ZEN_MAX_SUBFOLDERS = Services.prefs.getIntPref(
    "zen.folders.max-subfolders",
    5
  );

  #popup = null;
  #popupTimer = null;
  #mouseTimer = null;
  #collapsedRelayoutQueue = new Set();
  #lastHighlightedGroup = null;

  #lastFolderContextMenu = null;

  #foldersEnabled = false;

  #animationCount = 0;

  init() {
    this.#foldersEnabled = !gZenWorkspaces.privateWindowOrDisabled;

    if (!this.#foldersEnabled) {
      return;
    }

    this.#initContextMenu();
    this.#initTabsPopup();
    this.#initEventListeners();
  }

  #initContextMenu() {
    const contextMenuItemsToolbar = window.MozXULElement.parseXULToFragment(
      `<menuitem id="zen-context-menu-new-folder-toolbar" data-l10n-id="zen-toolbar-context-new-folder"/>
       <menu data-l10n-id="zen-panel-ui-live-folder-create" id="zen-panel-ui-live-folder-create">
         <menupopup>
           <menuitem
             data-l10n-id="zen-live-folder-github-pull-requests"
             command="cmd_zenNewLiveFolder"
             image="chrome://browser/skin/zen-icons/selectable/logo-github.svg" />
           <menuitem
             data-l10n-id="zen-live-folder-github-issues"
             command="cmd_zenNewLiveFolder"
             image="chrome://browser/skin/zen-icons/selectable/logo-github.svg" />
           <menuitem
             data-l10n-id="zen-live-folder-type-rss"
             command="cmd_zenNewLiveFolder"
             image="chrome://browser/skin/zen-icons/selectable/logo-rss.svg"/>
         </menupopup>
       </menu>`
    );
    document
      .getElementById("toolbar-context-openANewTab")
      .after(contextMenuItemsToolbar);

    const folderActionsMenu = document.getElementById("zenFolderActions");
    folderActionsMenu.addEventListener("popupshowing", event => {
      const target =
        event.target === folderActionsMenu
          ? (folderActionsMenu.triggerNode ?? event.explicitOriginalTarget)
          : event.explicitOriginalTarget;
      let folder;
      if (gBrowser.isTabGroupLabel(target)) {
        folder = target.group;
      } else if (gBrowser.isTabGroupLabel(target.parentElement)) {
        folder = target.parentElement.group;
      } else if (
        target.parentElement?.isZenFolder &&
        target?.classList.contains("tab-group-label-container")
      ) {
        folder = target.parentElement;
      }

      // We only want to rename zen-folders as firefox groups don't work well with this
      if (!folder?.isZenFolder) {
        return;
      }
      this.#lastFolderContextMenu = folder;
      // Created at delayed startup, so it may not exist for a very early menu.
      window.gZenLiveFoldersUI?.buildContextMenu(folder);

      const newSubfolderItem = document.getElementById(
        "context_zenFolderNewSubfolder"
      );
      newSubfolderItem.toggleAttribute(
        "disabled",
        folder.level >= this.#ZEN_MAX_SUBFOLDERS - 1
      );

      const changeFolderSpace = document
        .getElementById("context_zenChangeFolderSpace")
        .querySelector("menupopup");
      changeFolderSpace.innerHTML = "";
      for (const workspace of [...gZenWorkspaces.getWorkspaces()].reverse()) {
        const item = gZenWorkspaces.generateMenuItemForWorkspace(workspace);
        item.addEventListener("command", event => {
          if (!this.#lastFolderContextMenu) {
            return;
          }
          this.changeFolderToSpace(
            this.#lastFolderContextMenu,
            event.target.closest("menuitem").getAttribute("zen-workspace-id")
          );
        });
        changeFolderSpace.appendChild(item);
      }
    });

    folderActionsMenu.addEventListener(
      "popuphidden",
      event => {
        if (event.target === folderActionsMenu) {
          this.#lastFolderContextMenu = null;
        }
      },
      { once: true }
    );

    folderActionsMenu.addEventListener("command", event => {
      if (!this.#lastFolderContextMenu) {
        return;
      }
      switch (event.target.id) {
        case "context_zenFolderRename":
          this.#lastFolderContextMenu.rename();
          break;
        case "context_zenFolderUnpack":
          this.#lastFolderContextMenu.unpackTabs();
          break;
        case "context_zenFolderUnloadAll":
          this.#lastFolderContextMenu.unloadAllTabs(event);
          break;
        case "context_zenFolderNewSubfolder":
          this.#lastFolderContextMenu.createSubfolder();
          break;
        case "context_zenFolderDelete":
          this.#lastFolderContextMenu.delete();
          break;
        case "context_zenFolderToSpace":
          this.#convertFolderToSpace(this.#lastFolderContextMenu);
          break;
        case "context_zenFolderChangeIcon":
          this.changeFolderUserIcon(this.#lastFolderContextMenu);
          break;
        case "context_zenShareFolder":
          gZenShareManager.shareFolder(this.#lastFolderContextMenu);
          break;
      }
    });
  }

  #initTabsPopup() {
    this.#popup = document.getElementById("zen-folder-tabs-popup");

    const search = this.#popup.querySelector("#zen-folder-tabs-list-search");
    const tabsList = this.#popup.querySelector("#zen-folder-tabs-list");

    search.addEventListener("input", () => {
      const query = search.value.toLowerCase();
      for (const item of tabsList.children) {
        item.hidden = !item.getAttribute("data-label").includes(query);
      }
    });

    this.#popup.addEventListener("mouseover", () => {
      clearTimeout(this.#popupTimer);
    });

    this.#popup.addEventListener("mouseout", () => {
      this.#popupTimer = setTimeout(() => {
        if (this.#popup.matches(":hover")) {
          return;
        }
        this.#popup.hidePopup(true);
      }, 200);
    });
  }

  #initEventListeners() {
    window.addEventListener("TabGrouped", this);
    window.addEventListener("TabUngrouped", this);
    window.addEventListener("TabGroupCreate", this);
    window.addEventListener("TabPinned", this);
    window.addEventListener("TabUnpinned", this);
    window.addEventListener("TabGroupExpand", this);
    window.addEventListener("TabGroupCollapse", this);
    window.addEventListener("FolderGrouped", this);
    window.addEventListener("FolderUngrouped", this);
    window.addEventListener("TabSelect", this);
    window.addEventListener("TabOpen", this);
    const onNewFolder = this.#onNewFolder.bind(this);
    document
      .getElementById("zen-context-menu-new-folder-toolbar")
      .addEventListener("command", onNewFolder);
    this.#initMoveTabMenu();
    SessionStore.promiseInitialized.then(() => {
      gBrowser.tabContainer.addEventListener(
        "dragstart",
        this.cancelPopupTimer.bind(this)
      );
    });
  }

  #moveTabMenuItems = [];

  #contextTabs() {
    return TabContextMenu.contextTab?.multiselected
      ? gBrowser.selectedTabs
      : [TabContextMenu.contextTab];
  }

  #clearMoveTabMenu() {
    for (const item of this.#moveTabMenuItems) {
      item.remove();
    }
    this.#moveTabMenuItems = [];
  }

  #initMoveTabMenu() {
    const menu = document.getElementById("moveTabOptionsMenu");
    menu.addEventListener("popupshowing", event => {
      if (event.target === menu) {
        this.#clearMoveTabMenu();
        this.#fillMoveTabMenu(menu);
      }
    });
    menu.addEventListener("popuphidden", event => {
      if (event.target === menu) {
        this.#clearMoveTabMenu();
      }
    });
    menu.addEventListener("command", event => {
      event.target._zenMoveTabs?.();
    });
  }

  #fillMoveTabMenu(menu) {
    const tabs = this.#contextTabs();
    const folders = gBrowser.tabGroups.filter(
      group => group.isZenFolder && !group.isLiveFolder
    );
    const profiles = new Map();
    for (const space of gZenWorkspaces.getWorkspaces()) {
      const containerId = space.containerTabId || 0;
      if (!profiles.has(containerId)) {
        profiles.set(containerId, []);
      }
      profiles.get(containerId).push(space);
    }
    const activeContainerId =
      gZenWorkspaces.getActiveWorkspaceFromCache().containerTabId || 0;
    const essentialsItem = document.getElementById("context_zen-add-essential");

    const rows = [];
    for (const [containerId, spaces] of profiles) {
      const header = document.createXULElement("menuitem");
      header.setAttribute("disabled", "true");
      if (containerId) {
        document.l10n.setAttributes(header, "zen-move-tab-profile", {
          name: ContextualIdentityService.getUserContextLabel(containerId),
        });
      } else {
        document.l10n.setAttributes(header, "zen-move-tab-default-profile");
      }
      rows.push(header);
      if (essentialsItem && containerId === activeContainerId) {
        rows.push(essentialsItem);
      } else if (essentialsItem && gZenWorkspaces.containerSpecificEssentials) {
        rows.push(this.#createOtherProfileEssentialsItem(containerId));
      }
      for (const space of spaces) {
        rows.push(this.#createMoveTabSpaceMenu(space, tabs, folders));
      }
      rows.push(document.createXULElement("menuseparator"));
    }
    menu.prepend(...rows);
    this.#moveTabMenuItems = rows.filter(row => row !== essentialsItem);
  }

  #createOtherProfileEssentialsItem(containerId) {
    const item = document.createXULElement("menuitem");
    item.setAttribute("disabled", "true");
    document.l10n.setAttributes(item, "tab-context-zen-move-to-essentials");
    const section = document.querySelector(
      `.zen-essentials-container[container="${containerId}"]`
    );
    let num = 0;
    for (const child of section?.children ?? []) {
      if (gBrowser.isTab(child) || gBrowser.isTabGroup(child)) {
        num++;
      }
    }
    document.l10n
      .formatValue("tab-context-zen-add-essential-badge", {
        num,
        max: gZenPinnedTabManager.maxEssentialTabs,
      })
      .then(badge => item.setAttribute("badge", badge));
    return item;
  }

  #createMoveTabSpaceMenu(space, tabs, folders) {
    const isActiveSpace = space.uuid === gZenWorkspaces.activeWorkspace;
    const menu = document.createXULElement("menu");
    if (space.icon?.endsWith(".svg")) {
      menu.classList.add("menu-iconic");
      menu.setAttribute("image", space.icon);
      menu.setAttribute("label", space.name);
    } else {
      menu.setAttribute(
        "label",
        space.icon ? `${space.icon}  ${space.name}` : space.name
      );
    }
    const popup = document.createXULElement("menupopup");
    menu.appendChild(popup);

    const addItem = (moveTabs, disabled) => {
      const item = document.createXULElement("menuitem");
      item._zenMoveTabs = moveTabs;
      if (disabled) {
        item.setAttribute("disabled", "true");
      }
      popup.appendChild(item);
      return item;
    };
    const inFolder = tab => !!this.#splitOrTab(tab).group?.isZenFolder;

    document.l10n.setAttributes(
      addItem(
        () => this.#moveTabsToSection(tabs, space.uuid, true),
        isActiveSpace &&
          tabs.every(
            tab =>
              tab.pinned && !tab.hasAttribute("zen-essential") && !inFolder(tab)
          )
      ),
      "zen-move-tab-pinned"
    );
    document.l10n.setAttributes(
      addItem(
        () => this.#moveTabsToSection(tabs, space.uuid, false),
        isActiveSpace && tabs.every(tab => !tab.pinned)
      ),
      "zen-move-tab-unpinned"
    );

    const spaceFolders = folders.filter(
      folder => folder.getAttribute("zen-workspace-id") === space.uuid
    );
    if (spaceFolders.length) {
      popup.appendChild(document.createXULElement("menuseparator"));
    }
    for (const folder of spaceFolders) {
      let depth = 0;
      for (
        // eslint-disable-next-line no-shadow
        let parent = folder.group;
        parent?.isZenFolder;
        parent = parent.group
      ) {
        depth++;
      }
      const item = addItem(
        () => this.#moveTabsToFolder(tabs, folder),
        tabs.every(tab => this.#splitOrTab(tab).group === folder)
      );
      item.setAttribute("label", "\u2003\u2002".repeat(depth) + folder.label);
      if (!depth) {
        item.classList.add("menuitem-iconic");
        item.setAttribute(
          "image",
          "chrome://browser/skin/zen-icons/folder.svg"
        );
      }
    }

    popup.appendChild(document.createXULElement("menuseparator"));
    document.l10n.setAttributes(
      addItem(() => this.#createFolderInSpace(tabs, space.uuid)),
      "zen-toolbar-context-new-folder"
    );
    return menu;
  }

  async #moveTabsToFolder(tabs, folder) {
    const moved = new Set();
    for (const tab of tabs) {
      const item = this.#splitOrTab(tab);
      if (!moved.has(item)) {
        moved.add(item);
        await this.pinTabToFolder(tab, folder);
      }
    }
  }

  async #moveTabsToSection(tabs, spaceId, pinned) {
    for (const tab of tabs) {
      if (tab.hasAttribute("zen-essential")) {
        gZenPinnedTabManager.removeEssentials(tab, !pinned);
      } else if (!pinned) {
        gBrowser.unpinTab(tab);
      }
      if (pinned) {
        gBrowser.pinTab(tab);
        const item = this.#splitOrTab(tab);
        while (item.group?.isZenFolder) {
          gBrowser.ungroupTab(item);
        }
      }
    }
    if (spaceId !== gZenWorkspaces.activeWorkspace) {
      await gZenWorkspaces.changeTabWorkspace(spaceId, tabs);
    }
  }

  async #createFolderInSpace(tabs, spaceId) {
    if (tabs.some(tab => tab.hasAttribute("zen-live-folder-item-id"))) {
      return;
    }
    if (spaceId === gZenWorkspaces.activeWorkspace) {
      const triggerTab = TabContextMenu.contextTab;
      const isEssential = triggerTab.hasAttribute("zen-essential");
      const canInsertBefore =
        !isEssential &&
        !triggerTab.group?.hasAttribute("split-view-group") &&
        this.canDropElement({ isZenFolder: true }, triggerTab);
      this.createFolder(tabs, {
        insertAfter: !canInsertBefore && !isEssential ? triggerTab.group : null,
        insertBefore: canInsertBefore ? triggerTab : null,
        renameFolder: true,
      });
      return;
    }
    for (const tab of tabs) {
      if (tab.hasAttribute("zen-essential")) {
        gZenPinnedTabManager.removeEssentials(tab, false);
      }
    }
    await gZenWorkspaces.changeTabWorkspace(spaceId, tabs);
    this.createFolder(tabs, { workspaceId: spaceId, renameFolder: true });
  }

  handleEvent(aEvent) {
    let methodName = `on_${aEvent.type}`;
    if (methodName in this) {
      this[methodName](aEvent);
    } else {
      throw new Error(`Unexpected event ${aEvent.type}`);
    }
  }

  on_TabGrouped(event) {
    const tab = event.detail;
    const group = tab.group;
    if (groupIsCollapsiblePins(group)) {
      return;
    }
    group.pinned = tab.pinned;
    const isActiveFolder = group?.activeGroups?.length > 0;

    if (isActiveFolder) {
      for (const folder of group.activeGroups) {
        folder.activeTabs = [...new Set([...folder.activeTabs, tab])].sort(
          (a, b) => a.index - b.index
        );
        this.setFolderIndentation([tab], folder, /* for collapse = */ true);
      }
    }

    if (
      group.hasAttribute("split-view-group") &&
      group.hasAttribute("zen-pinned-changed")
    ) {
      // zen-pinned-changed remove it and set it to had-zen-pinned-changed to keep
      // track of the original pinned state
      group.removeAttribute("zen-pinned-changed");
      group.setAttribute("had-zen-pinned-changed", true);
    }

    if (this._sessionRestoring) {
      // The margins hiding collapsed content are computed at collapse time;
      // content materializing quietly under a collapsed folder must refresh
      // them.
      const owner = group.isZenFolder ? group : group.group;
      const collapsedRoot = owner?.rootMostCollapsedFolder;
      if (collapsedRoot) {
        this.#queueCollapsedRelayout(collapsedRoot);
      }
    } else if (group.collapsed && !group.isLiveFolder && !group.creating) {
      group.collapsed = group.hasAttribute("has-active");
    }
  }

  on_FolderGrouped(event) {
    if (this._sessionRestoring) {
      const parentFolder = event.target;
      if (!groupIsCollapsiblePins(parentFolder)) {
        const collapsedRoot = parentFolder?.rootMostCollapsedFolder;
        if (collapsedRoot) {
          this.#queueCollapsedRelayout(collapsedRoot);
        }
      }
      return;
    }
    const folder = event.detail;
    const parentFolder = event.target;
    if (groupIsCollapsiblePins(parentFolder)) {
      return;
    }
    const isActiveFolder = parentFolder?.activeGroups?.length > 0;
    const isSplitView = folder.hasAttribute("split-view-group");
    if (isActiveFolder && isSplitView) {
      parentFolder.activeTabs = [
        ...new Set([...parentFolder.activeTabs, ...folder.tabs]),
      ].sort((a, b) => a.index - b.index);
    }
    if (!parentFolder.creating) {
      parentFolder.collapsed = isActiveFolder;
    }
  }

  on_FolderUngrouped(event) {
    if (this._sessionRestoring) {
      return;
    }
    const parentFolder = event.target;
    const folder = event.detail;
    for (const tab of folder.tabs) {
      this.animateUnload(parentFolder, tab, true);
    }
  }

  async on_TabSelect(event) {
    const tab = gZenGlanceManager.getTabOrGlanceParent(event.target);
    let group = tab?.group;
    if (group?.hasAttribute("split-view-group")) {
      group = group?.group;
    }
    if (!group?.isZenFolder) {
      return;
    }

    let collapsedRoot = group.rootMostCollapsedFolder;
    if (!collapsedRoot) {
      return;
    }

    // If the folder got expanded instead, the tab may still be
    // inside of another collapsed subfolder.
    while (collapsedRoot) {
      collapsedRoot.setAttribute("has-active", "true");
      const expanded = await this.animateSelect(collapsedRoot);
      collapsedRoot = expanded ? group.rootMostCollapsedFolder : null;
    }
    gBrowser.tabContainer._invalidateCachedTabs();
  }

  on_TabOpen(event) {
    const tab = event.target;
    const group = tab.group;
    if (!group?.isZenFolder || tab.pinned) {
      return;
    }
    // Edge case: In occations where we add a tab with an ownerTab
    // inside a folder, the tab gets added into the folder in an
    // unpinned state. We need to pin it and re-add it into the folder.
    if (Services.prefs.getBoolPref("zen.folders.owned-tabs-in-folder")) {
      gBrowser.pinTab(tab);
      group.addTabs([tab]);
    }
  }

  async on_TabUngrouped(event) {
    const tab = event.detail;
    const group = event.target;
    if (
      tab.pinned &&
      group.hasAttribute("split-view-group") &&
      tab.hasAttribute("had-zen-pinned-changed")
    ) {
      tab.setAttribute("zen-pinned-changed", true);
      tab.removeAttribute("had-zen-pinned-changed");
    }

    await this.animateUnload(group, tab, true);
  }

  on_TabGroupCreate(event) {
    const group = event.target;
    const tabs = group.tabs;
    if (!group.pinned) {
      return;
    }
    for (const tab of tabs) {
      if (tab.hasAttribute("zen-pinned-changed")) {
        tab.removeAttribute("zen-pinned-changed");
        tab.setAttribute("had-zen-pinned-changed", true);
      }
    }
  }

  on_TabPinned(event) {
    const tab = event.target;
    const group = tab.group;
    if (group && group.hasAttribute("split-view-group")) {
      group.pinned = true;
    }
  }

  on_TabUnpinned(event) {
    const tab = event.target;
    const group = tab.group;
    if (group && group.hasAttribute("split-view-group")) {
      group.pinned = false;
    }
  }

  cancelPopupTimer() {
    if (this.#mouseTimer) {
      clearTimeout(this.#mouseTimer);
      this.#mouseTimer = null;
    }
    if (this.#popup) {
      this.#popup.hidePopup(true);
    }
  }

  async on_TabGroupCollapse(event) {
    const group = event.target;
    if (!group.isZenFolder) {
      return;
    }

    await this.animateCollapse(group);
    this.#finishedAnimating(group);
  }

  #queueCollapsedRelayout(group) {
    if (this.#collapsedRelayoutQueue.size === 0) {
      requestAnimationFrame(() => this.#flushCollapsedRelayout());
    }
    this.#collapsedRelayoutQueue.add(group);
  }

  relayoutCollapsedFolders() {
    const depth = group => {
      let level = 0;
      for (let owner = group.group; owner?.isZenFolder; owner = owner.group) {
        level++;
      }
      return level;
    };
    // Deepest first, so a parent measures its children already collapsed.
    const folders = gZenWorkspaces.allTabGroups
      .filter(group => group.isZenFolder && group.collapsed)
      .sort((a, b) => depth(b) - depth(a));
    for (const group of folders) {
      this.#queueCollapsedRelayout(group);
    }
  }

  #flushCollapsedRelayout() {
    if (this.#animationCount) {
      // A collapse/expand animation is mid-flight and writes margins when it
      // settles, retry once it is done.
      requestAnimationFrame(() => this.#flushCollapsedRelayout());
      return;
    }
    const groups = [...this.#collapsedRelayoutQueue];
    this.#collapsedRelayoutQueue.clear();
    for (const group of groups) {
      if (
        !group.isConnected ||
        !group.isZenFolder ||
        !group.collapsed ||
        group.hasAttribute("has-active")
      ) {
        continue;
      }
      const container = group.groupContainer;
      const groupStart = group.groupStartElement;
      // A folder inside a collapsed one measures nothing while any container
      // up the chain is hidden.
      const hiddenContainers = [];
      for (let folder = group; folder?.isZenFolder; folder = folder.group) {
        if (folder.groupContainer.hasAttribute("hidden")) {
          hiddenContainers.push(folder.groupContainer);
          folder.groupContainer.removeAttribute("hidden");
        }
      }
      groupStart.style.marginTop = "0px";
      let height = container.getBoundingClientRect().height;
      if (container.separatorElement) {
        height -= container.separatorElement.getBoundingClientRect().height;
      }
      groupStart.style.marginTop = `${-(height + this.collapsedMarginOffset)}px`;
      for (const hidden of hiddenContainers) {
        hidden.setAttribute("hidden", true);
      }
    }
  }

  async on_TabGroupExpand(event) {
    const group = event.target;
    if (!group.isZenFolder) {
      return;
    }

    await this.animateExpand(group);
    this.#finishedAnimating(group);
  }

  #finishedAnimating(group) {
    group.dispatchEvent(
      new CustomEvent("TabGroupAnimationComplete", { bubbles: true })
    );
  }

  #animationFinished(folder) {
    return new Promise(resolve => {
      folder.addEventListener(
        "TabGroupAnimationComplete",
        function listener(event) {
          if (event.target !== folder) {
            return;
          }
          folder.removeEventListener("TabGroupAnimationComplete", listener);
          resolve();
        }
      );
    });
  }

  #onNewFolder() {
    this.createFolder([], { renameFolder: true });
  }

  async #convertFolderToSpace(folder) {
    const currentWorkspace = gZenWorkspaces.getActiveWorkspaceFromCache();
    let selectedTab = folder.tabs.find(tab => tab.selected);
    const icon = folder.icon?.querySelector("svg .icon image");

    const newSpace = await gZenWorkspaces.createAndSaveWorkspace(
      folder.label,
      /* icon= */ icon?.getAttribute("href"),
      /* dontChange= */ false,
      currentWorkspace.containerTabId,
      {
        beforeChangeCallback: async newWorkspace => {
          await new Promise(resolve => {
            requestAnimationFrame(async () => {
              const workspacePinnedContainer = gZenWorkspaces.workspaceElement(
                newWorkspace.uuid
              ).pinnedTabsContainer;
              const tabs = folder.allItems.filter(
                tab => !tab.hasAttribute("zen-empty-tab")
              );
              workspacePinnedContainer.append(...tabs);
              await folder.delete();
              gBrowser.tabContainer._invalidateCachedTabs();
              if (selectedTab) {
                selectedTab.setAttribute("zen-workspace-id", newWorkspace.uuid);
                selectedTab.removeAttribute("folder-active");
                gZenWorkspaces.lastSelectedWorkspaceTabs[newWorkspace.uuid] =
                  selectedTab;
              }
              resolve();
            });
          });
        },
      }
    );
    // Change the ID for all tabs
    for (const tab of gBrowser.tabs) {
      if (!tab.hasAttribute("zen-essential")) {
        tab.setAttribute("zen-workspace-id", newSpace.uuid);
        tab.style.opacity = "";
        tab.style.height = "";
      }
      gBrowser.TabStateFlusher.flush(tab.linkedBrowser);
      if (
        gZenWorkspaces.lastSelectedWorkspaceTabs[currentWorkspace.uuid] === tab
      ) {
        // This tab is no longer the last selected tab in the previous workspace because it's being moved to
        // the current workspace
        delete gZenWorkspaces.lastSelectedWorkspaceTabs[currentWorkspace.uuid];
      }
    }
  }

  changeFolderToSpace(folder, workspaceId, { hasDndSwitch = false } = {}) {
    if (folder.getAttribute("zen-workspace-id") == workspaceId) {
      return;
    }

    const workspaceElement = gZenWorkspaces.workspaceElement(workspaceId);

    if (!hasDndSwitch) {
      const pinnedTabsContainer = workspaceElement.pinnedTabsContainer;
      pinnedTabsContainer.insertBefore(folder, pinnedTabsContainer.lastChild);
    }

    const { lastSelectedWorkspaceTabs } = gZenWorkspaces;

    for (const tab of folder.tabs) {
      // This sets the ID for the current folder and any sub-folder
      // we may encounter
      tab.setAttribute("zen-workspace-id", workspaceId);
      tab.group.setAttribute("zen-workspace-id", workspaceId);
      gBrowser.TabStateFlusher.flush(tab.linkedBrowser);

      if (lastSelectedWorkspaceTabs[workspaceId] === tab) {
        // This tab is no longer the last selected tab in the previous workspace because it's being moved to a new workspace
        delete lastSelectedWorkspaceTabs[workspaceId];
      }
    }

    folder.dispatchEvent(
      new CustomEvent("ZenFolderChangedWorkspace", { bubbles: true })
    );

    if (!hasDndSwitch) {
      gZenWorkspaces.changeWorkspaceWithID(workspaceId).then(() => {
        gBrowser.moveTabTo(folder, { elementIndex: 0, forceUngrouped: true });
      });
    }
  }

  canDropElement(element, targetElement) {
    const isZenFolder = element?.isZenFolder;
    const level = targetElement?.group?.level + 1;
    return !(isZenFolder && level >= this.#ZEN_MAX_SUBFOLDERS);
  }

  createFolder(tabs = [], options = {}) {
    const filteredTabs = tabs.map(tab => {
      gBrowser.pinTab(tab);
      if (tab?.group?.hasAttribute("split-view-group")) {
        tab = tab.group;
      }
      return tab;
    });

    const workspacePinned = gZenWorkspaces.workspaceElement(
      options.workspaceId
    )?.pinnedTabsContainer;
    const pinnedContainer =
      options.workspaceId && workspacePinned
        ? workspacePinned
        : gZenWorkspaces.pinnedTabsContainer;
    const insertBefore =
      options.insertBefore ||
      pinnedContainer.querySelector(".pinned-tabs-container-separator");
    const emptyTab = gBrowser.addTab("about:blank", {
      skipAnimation: true,
      pinned: true,
      triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
      _forZenEmptyTab: true,
      createLazyBrowser: true,
    });

    gBrowser.pinTab(emptyTab);
    tabs = [emptyTab, ...filteredTabs];

    const folder = this._createFolderNode(options);
    emptyTab.setAttribute(
      "zen-workspace-id",
      folder.getAttribute("zen-workspace-id")
    );

    if (options.insertAfter) {
      options.insertAfter.after(folder);
    } else {
      insertBefore.before(folder);
    }
    gZenVerticalTabsManager.animateItemOpen(folder);

    folder.creating = true;
    folder.addTabs(tabs);
    folder.creating = false;

    // Fixes bug1953801 and bug1954689
    // Ensure that the tab state cache is updated immediately after creating
    // a group. This is necessary because we consider group creation a
    // deliberate user action indicating the tab has importance for the user.
    // Without this, it is not possible to save and close a tab group with
    // a short lifetime.
    folder.tabs.forEach(tab => {
      gBrowser.TabStateFlusher.flush(tab.linkedBrowser);
    });

    this.updateFolderIcon(folder, "auto");

    if (options.renameFolder) {
      folder.rename();
    }

    this.#groupInit(folder);
    return folder;
  }

  _createFolderNode(options = {}) {
    const folder = document.createXULElement("zen-folder", {
      is: "zen-folder",
    });
    let id = options.id;
    if (!id) {
      // Note: If this changes, make sure to also update the
      // getExtTabGroupIdForInternalTabGroupId implementation in
      // browser/components/extensions/parent/ext-browser.js.
      // See: Bug 1960104 - Improve tab group ID generation in addTabGroup
      id = `${Date.now()}-${Math.round(Math.random() * 100)}`;
    }
    folder.id = id;
    folder.label = options.label || "New Folder";
    folder.saveOnWindowClose = !!options.saveOnWindowClose;
    folder.color = "zen-workspace-color";
    folder.isLiveFolder = options.isLiveFolder;

    folder.setAttribute(
      "zen-workspace-id",
      options.workspaceId || gZenWorkspaces.activeWorkspace
    );

    folder.collapsed = !!options.collapsed;
    return folder;
  }

  handleTabPin(tab) {
    const group = tab.group;
    if (!group) {
      return false;
    }
    if (group.hasAttribute("split-view-group") && !this._piningFolder) {
      this._piningFolder = true;
      for (const otherTab of group.tabs) {
        gZenPinnedTabManager.resetPinChangedUrl(otherTab);
        if (tab === otherTab) {
          continue;
        }
        gBrowser.pinTab(otherTab);
      }
      this._piningFolder = false;
      if (group.hasAttribute("zen-essential")) {
        gZenWorkspaces.getEssentialsSection(tab).appendChild(group);
      } else {
        gBrowser.pinnedTabsContainer.insertBefore(
          group,
          gBrowser.pinnedTabsContainer.lastChild
        );
      }
      gBrowser.tabContainer._invalidateCachedTabs();
      return true;
    }
    return this._piningFolder;
  }

  handleTabUnpin(tab) {
    tab.style.removeProperty("--zen-folder-indent");
    const group = tab.group;
    if (!group) {
      return false;
    }
    if (group.hasAttribute("split-view-group") && !this._piningFolder) {
      this._piningFolder = true;
      for (const otherTab of group.tabs) {
        if (tab === otherTab) {
          continue;
        }
        gBrowser.unpinTab(otherTab);
      }
      this._piningFolder = false;
      gZenWorkspaces.activeWorkspaceStrip.prepend(group);
      gBrowser.tabContainer._invalidateCachedTabs();
      return true;
    }
    return this._piningFolder;
  }

  openTabsPopup(event) {
    event.stopPropagation();
    if (
      document.documentElement.getAttribute("zen-renaming-tab") ||
      gURLBar.focused
    ) {
      return;
    }

    const activeGroup = event.target.parentElement;
    if (
      activeGroup.tabs.filter(tab =>
        this.#shouldAppearOnTabSearch(tab, activeGroup)
      ).length === 0
    ) {
      // If the group has no tabs, we don't show the popup
      return;
    }
    document.getElementById("zen-folder-tabs-search-no-results").hidden = true;
    this.#populateTabsList(activeGroup);

    const search = this.#popup.querySelector("#zen-folder-tabs-list-search");
    document.l10n.setArgs(search, {
      "folder-name": activeGroup.name,
    });
    const tabsList = this.#popup.querySelector("#zen-folder-tabs-list");

    const onSearchInput = () => {
      const query = search.value.toLowerCase();
      let foundTabs = 0;
      for (const item of tabsList.children) {
        const found = item.getAttribute("data-label").includes(query);
        item.hidden = !found;
        if (found) {
          foundTabs++;
        }
      }
      document.getElementById("zen-folder-tabs-search-no-results").hidden =
        foundTabs > 0;
    };
    search.addEventListener("input", onSearchInput);

    const onKeyDown = event => {
      // Arrow down and up to navigate through the list
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Tab"
      ) {
        event.preventDefault();
        let isUp =
          event.key === "ArrowUp" || (event.key === "Tab" && event.shiftKey);
        const items = Array.from(tabsList.children).filter(
          item => !item.hidden
        );
        if (items.length === 0) {
          return;
        }
        let index = items.indexOf(
          tabsList.querySelector(".folders-tabs-list-item[selected]")
        );
        if (!isUp) {
          index = (index + 1) % items.length;
        } else {
          index = (index - 1 + items.length) % items.length;
        }
        items.forEach(item => item.removeAttribute("selected"));
        const targetItem = items[index];
        targetItem.setAttribute("selected", "true");
        targetItem.scrollIntoView({ block: "start", behavior: "smooth" });
      } else if (event.key === "Enter") {
        // Enter to select the currently highlighted item
        const highlightedItem = tabsList.querySelector(
          ".folders-tabs-list-item[selected]"
        );
        if (highlightedItem) {
          highlightedItem.click();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);

    const target = event.target;
    target.setAttribute("open", true);

    const handlePopupHidden = event => {
      if (event.target !== this.#popup) {
        return;
      }
      search.value = "";
      target.removeAttribute("open");
      search.removeEventListener("input", onSearchInput);
      document.removeEventListener("keydown", onKeyDown);
    };

    this.#popup.addEventListener(
      "popupshown",
      () => {
        search.focus();
        search.select();
      },
      { once: true }
    );

    this.#popup.addEventListener("popuphidden", handlePopupHidden, {
      once: true,
    });
    this.#popup.openPopup(target, this.#searchPopupOptions);
  }

  get #searchPopupOptions() {
    const isRightSide = gZenVerticalTabsManager._prefsRightSide;
    const position = isRightSide ? "topleft topright" : "topright topleft";
    let size = Math.min(
      this.#popup.querySelector("#zen-folder-tabs-list").children.length,
      6
    );
    size *= 48;
    return {
      position,
      x: isRightSide ? -10 : 10,
      y: size / -2,
    };
  }

  #shouldAppearOnTabSearch(tab, group) {
    // Note that tab.visible and tab.hidden act in different ways.
    // We don't want to show already visible tabs in the search results.
    // That's why we need to do the active tab search, tab.hidden doesn't
    // account for the visibility of the tab itself, it's just a literal
    // representation of the `hidden` attribute.
    const tabIsInActiveGroup = group.activeTabs.includes(tab);
    return (
      !tabIsInActiveGroup && !(tab.hidden || tab.hasAttribute("zen-empty-tab"))
    );
  }

  #populateTabsList(group) {
    const tabsList = this.#popup.querySelector("#zen-folder-tabs-list");
    tabsList.replaceChildren();

    for (const tab of group.tabs) {
      if (!this.#shouldAppearOnTabSearch(tab, group)) {
        continue;
      }

      const item = document.createElement("div");
      item.className = "folders-tabs-list-item";

      const content = document.createElement("div");
      content.className = "folders-tabs-list-item-content";

      const icon = document.createElement("img");
      icon.className = "folders-tabs-list-item-icon";

      let tabURL = tab.linkedBrowser?.currentURI?.spec || "";
      try {
        // Get the hostname from the URL
        const url = new URL(tabURL);
        tabURL = url.hostname || tabURL;
      } catch {
        // We don't need to do anything if the URL is invalid. e.g. about:blank
      }
      let tabLabel = tab.label || "";
      let iconURL =
        gBrowser.getIcon(tab) || PlacesUtils.favicons.defaultFavicon.spec;

      icon.src = iconURL;

      const labelsContainer = document.createElement("div");
      labelsContainer.className = "folders-tabs-list-item-labels";

      const mainLabel = document.createElement("div");
      mainLabel.className = "folders-tabs-list-item-label";
      mainLabel.textContent = tabLabel;

      const secondaryLabel = document.createElement("div");
      secondaryLabel.className = "tab-list-item-secondary-label";
      secondaryLabel.textContent = `${formatRelativeTime(tab.lastAccessed)} • ${tab.group.label}`;

      labelsContainer.append(mainLabel, secondaryLabel);
      content.append(icon, labelsContainer);
      item.append(content);

      if (tab.selected) {
        item.setAttribute("selected", "true");
      }

      item.setAttribute(
        "data-label",
        `${tabLabel.toLowerCase()} ${tabURL.toLowerCase()}`
      );

      item.addEventListener("click", () => {
        gBrowser.selectedTab = tab;
      });

      item.addEventListener("mouseenter", () => {
        for (const sibling of tabsList.children) {
          sibling.removeAttribute("selected");
        }
        item.setAttribute("selected", "true");
      });

      tabsList.appendChild(item);
    }
  }

  updateFolderIcon(group, state = "auto") {
    const svg = group.querySelector("svg");
    if (!svg) {
      return [];
    }

    const isCollapsed = group.collapsed;
    let stateValue = state;
    if (state === "auto") {
      stateValue = isCollapsed ? "close" : "open";
    }
    svg.setAttribute("state", stateValue);
    const hasActive = group.hasAttribute("has-active");
    const activeValue = hasActive && isCollapsed ? "true" : "false";
    svg.setAttribute("active", activeValue);

    return [];
  }

  // eslint-disable-next-line complexity
  setFolderIndentation(
    tabs,
    groupElem = undefined,
    forCollapse = true,
    animate = true
  ) {
    if (!gZenPinnedTabManager.expandedSidebarMode) {
      return;
    }
    const isSpaceCollapsed =
      gZenWorkspaces.activeWorkspaceElement?.hasCollapsedPinnedTabs;

    let tab = tabs[0];
    let isTab = false;
    if (tab.group?.hasAttribute("split-view-group")) {
      tab = tab.group;
      isTab = true;
    }
    if (!groupElem && tab?.group) {
      groupElem = tab; // So we can set isTab later
    }
    if (
      gBrowser.isTab(groupElem) &&
      (!(
        groupElem.hasAttribute("zen-empty-tab") && groupElem.group === tab.group
      ) ||
        groupElem?.hasAttribute("zen-empty-tab"))
    ) {
      groupElem = groupElem.group;
      isTab = true;
    }
    if (!isTab && !groupElem?.hasAttribute("selected") && !forCollapse) {
      groupElem = null; // Don't indent if the group is not selected
    }
    if (groupIsCollapsiblePins(groupElem) || isSpaceCollapsed) {
      groupElem = null; // Don't indent if it's inside the collapsible pinned tabs
    }
    let level = groupElem?.level + 1 || 0;
    if (gBrowser.isTabGroupLabel(groupElem)) {
      // If it is a group label, we should not increase its level by one.
      level = groupElem.group.level;
    }
    const baseSpacing = 14; // Base spacing for each level
    let tabToAnimate = tab;
    if (gBrowser.isTabGroupLabel(tab)) {
      tabToAnimate = tab.group;
    }
    const tabLevel = tabToAnimate?.group?.level || 0;
    const spacing = (level - tabLevel) * baseSpacing;
    if (!animate) {
      for (const tabItem of tabs) {
        tabItem.style.setProperty("transition", "none", "important");
      }
    }
    for (const tabItem of tabs) {
      if (
        gBrowser.isTabGroupLabel(tabItem) ||
        tabItem.group?.hasAttribute("split-view-group")
      ) {
        tabItem.group.style.setProperty("--zen-folder-indent", `${spacing}px`);
        continue;
      }
      tabItem.style.setProperty("--zen-folder-indent", `${spacing}px`);
    }
    if (!animate) {
      for (const tabItem of tabs) {
        tabItem.style.removeProperty("transition");
      }
    }
  }

  changeFolderUserIcon(group) {
    if (!group) {
      return;
    }

    gZenEmojiPicker.open(group.icon, {
      onlySvgIcons: true,
      allowNone: Boolean(group.iconURL),
      closeOnSelect: false,
      onSelect: icon => {
        this.setFolderUserIcon(group, icon);
        group.dispatchEvent(
          new CustomEvent("TabGroupUpdate", { bubbles: true })
        );
      },
    });
  }

  setFolderUserIcon(group, icon) {
    const svgIcon = group.icon.querySelector("svg .icon image");
    if (!svgIcon) {
      return;
    }
    svgIcon.setAttribute("href", icon ?? "");
    if (svgIcon.getAttribute("href") !== icon) {
      svgIcon.style.opacity = "0";
    } else {
      svgIcon.style.opacity = "1";
    }
  }

  #groupInit(group, stateData) {
    // Setup zen-folder icon to the correct position
    this.updateFolderIcon(group, "auto");
    if (stateData?.userIcon) {
      this.setFolderUserIcon(group, stateData.userIcon);
    }

    if (group.collapsed) {
      this.on_TabGroupCollapse({ target: group });
    }

    const labelContainer = group.querySelector(".tab-group-label-container");
    // Setup mouseenter/mouseleave events for the folder
    labelContainer.addEventListener("mouseenter", event => {
      if (
        !group.collapsed ||
        !Services.prefs.getBoolPref("zen.folders.search.enabled") ||
        gBrowser.tabContainer.hasAttribute("movingtab") ||
        event.target.classList.contains("tab-reset-button")
      ) {
        return;
      }
      this.#mouseTimer = setTimeout(() => {
        this.openTabsPopup(event);
      }, Services.prefs.getIntPref("zen.folders.search.hover-delay"));
    });
    labelContainer.addEventListener("mouseleave", () => {
      clearTimeout(this.#mouseTimer);
      if (!group.collapsed) {
        return;
      }
      this.#mouseTimer = setTimeout(() => {
        // If popup is focused don't hide it
        if (this.#popup.matches(":hover") || labelContainer.matches(":hover")) {
          return;
        }
        this.#popup.hidePopup(true);
      }, 200);
    });
  }

  storeDataForSessionStore() {
    const folders = Array.from(
      gBrowser.tabContainer.querySelectorAll("zen-folder")
    );
    const splitGroups = Array.from(
      gBrowser.tabContainer.querySelectorAll("tab-group[split-view-group]")
    );
    const allData = [...folders, ...splitGroups];

    // Sort elements in the order in which they appear in the DOM
    allData.sort((a, b) => {
      const position = a.compareDocumentPosition(b);
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
        return -1;
      }
      if (position & Node.DOCUMENT_POSITION_PRECEDING) {
        return 1;
      }
      return 0;
    });

    const storedData = [];

    for (const folder of allData) {
      const parentFolder = folder.parentElement.closest("zen-folder");
      // Skip split-view-group if it's not a zen-folder child
      if (!parentFolder && folder.hasAttribute("split-view-group")) {
        continue;
      }
      storedData.push(this.#getFolderSessionData(folder));
    }
    return storedData;
  }

  /**
   * @param {MozTabbrowserTabGroup} folder A folder, or a split view group
   *   inside of one.
   * @returns {object} The data session store keeps about it.
   */
  #getFolderSessionData(folder) {
    const parentFolder = folder.parentElement.closest("zen-folder");
    const emptyFolderTabs = folder.tabs
      .filter(tab => tab.hasAttribute("zen-empty-tab"))
      .map(tab => tab.getAttribute("id"));

    let prevSiblingInfo = null;
    const prevSibling = folder.previousElementSibling;
    const userIcon = folder?.icon?.querySelector("svg .icon image");

    if (prevSibling) {
      if (gBrowser.isTabGroup(prevSibling)) {
        prevSiblingInfo = { type: "group", id: prevSibling.id };
      } else if (
        gBrowser.isTab(prevSibling) &&
        prevSibling.hasAttribute("id")
      ) {
        prevSiblingInfo = { type: "tab", id: prevSibling.getAttribute("id") };
      } else {
        prevSiblingInfo = { type: "start", id: null };
      }
    }

    return {
      pinned: folder.pinned,
      essential: folder.essential,
      splitViewGroup: folder.hasAttribute("split-view-group"),
      id: folder.id,
      name: folder.label,
      collapsed: folder.collapsed,
      saveOnWindowClose: folder.saveOnWindowClose,
      parentId: parentFolder ? parentFolder.id : null,
      prevSiblingInfo,
      emptyTabIds: emptyFolderTabs,
      userIcon: userIcon?.getAttribute("href"),
      isLiveFolder: folder.isLiveFolder,
      // note: We shouldn't be using the workspace-id anywhere, we are just
      //  remembering it for the pinned tabs manager to use it later.
      workspaceId: folder.getAttribute("zen-workspace-id"),
    };
  }

  /**
   * Keeps, with the closed tab group session store records for a folder that
   * is being deleted, what it takes to reopen it as a folder along with its
   * subfolders (gh-17120). Session store only knows about the folder itself,
   * and it files each tab under the folder directly around it.
   *
   * @param {MozTabbrowserTabGroup} folder The folder being deleted.
   * @param {object} closedGroupData The closed tab group record, with its
   *   closed tabs already collected.
   */
  storeClosedFolderData(folder, closedGroupData) {
    const folders = [folder, ...folder.querySelectorAll("zen-folder")];
    closedGroupData.zenFolders = folders.map(item => ({
      ...this.#getFolderSessionData(item),
      // Live folders drop their source when they are deleted.
      isLiveFolder: false,
    }));
    // Reopened groups come back at the top of their space.
    closedGroupData.zenFolders[0].parentId = null;

    // Split views aren't reopened, so their tabs go to the folder holding them.
    const folderIds = new Set(folders.map(item => item.id));
    for (const { state } of closedGroupData.tabs) {
      if (!folderIds.has(state.groupId)) {
        state.groupId =
          document.getElementById(state.groupId)?.closest("zen-folder")?.id ??
          folder.id;
      }
    }
  }

  /**
   * Completes the data session store reopens a closed folder from, as kept by
   * storeClosedFolderData: every folder gets back the placeholder tab it
   * starts with, which session store never keeps with the closed tabs, and
   * every subfolder gets a tab group to be created as.
   *
   * @param {object} closedGroupData The closed tab group record.
   * @param {object[]} tabDataList The data of the closed tabs of the folder.
   * @returns {{tabDataList: object[], tabGroupDataList: object[]}} What to
   *   pass on to gBrowser.createTabsForSessionRestore.
   */
  getClosedFolderRestoreData(closedGroupData, tabDataList) {
    const { zenFolders } = closedGroupData;
    const emptyTabs = zenFolders.map(folderData => ({
      entries: [],
      pinned: true,
      zenIsEmpty: true,
      zenSyncId: `${Date.now()}-${Services.uuid.generateUUID().toString().slice(1, -1)}`,
      zenWorkspace: folderData.workspaceId,
      groupId: folderData.id,
      userContextId: 0,
    }));
    const subfolderGroups = zenFolders.slice(1).map(folderData => ({
      id: folderData.id,
      name: folderData.name,
      collapsed: folderData.collapsed,
      pinned: folderData.pinned,
      essential: folderData.essential,
    }));
    return {
      // Session store returns the group of the first tab as the reopened one.
      tabDataList: [...emptyTabs, ...tabDataList],
      tabGroupDataList: [closedGroupData, ...subfolderGroups],
    };
  }

  /**
   * Turns the tab groups session store just reopened from a closed folder
   * back into folders, nested as they were.
   *
   * @param {object} closedGroupData The closed tab group record.
   */
  finishClosedFolderRestore(closedGroupData) {
    this.restoreDataFromSessionStore(closedGroupData.zenFolders);
    const folders = closedGroupData.zenFolders
      .map(folderData => document.getElementById(folderData.id))
      .filter(Boolean);
    if (!folders.length) {
      return;
    }
    for (const folder of folders) {
      // Window sync mirrors them all at once, on ZenFolderRestored.
      folder.alreadySynced = true;
    }
    folders[0].dispatchEvent(
      new CustomEvent("ZenFolderRestored", { bubbles: true })
    );
  }

  restoreDataFromSessionStore(data) {
    if (!data || this._sessionRestoring) {
      return;
    }

    this._sessionRestoring = true;

    const tabFolderWorkingData = new Map();

    for (const folderData of data) {
      try {
        const workingData = {
          stateData: folderData,
          node: null,
          containingTabsFragment: document.createDocumentFragment(),
        };
        tabFolderWorkingData.set(folderData.id, workingData);

        const oldGroup = document.getElementById(folderData.id);
        folderData.emptyTabIds.forEach(id => {
          oldGroup
            ?.querySelector(`tab[id="${id}"]`)
            ?.setAttribute("zen-empty-tab", true);
        });
        if (gBrowser.isTabGroup(oldGroup)) {
          if (!folderData.splitViewGroup) {
            const folder = this._createFolderNode({
              id: folderData.id,
              label: folderData.name,
              collapsed: folderData.collapsed,
              pinned: folderData.pinned,
              saveOnWindowClose: folderData.saveOnWindowClose,
              workspaceId: folderData.workspaceId,
              isLiveFolder: folderData.isLiveFolder,
            });
            folder.setAttribute("id", folderData.id);
            workingData.node = folder;
            oldGroup.before(folder);
          } else {
            workingData.node = oldGroup;
          }
          while (oldGroup.tabs.length) {
            const tab = oldGroup.tabs[0];
            if (folderData.workspaceId) {
              tab.setAttribute("zen-workspace-id", folderData.workspaceId);
            }
            workingData.containingTabsFragment.appendChild(tab);
          }
          if (!folderData.splitViewGroup) {
            oldGroup.remove();
          }
        }
      } catch (e) {
        console.error("Error restoring Zen Folders session data:", e);
      }
    }

    for (const {
      node,
      containingTabsFragment,
    } of tabFolderWorkingData.values()) {
      if (node) {
        node.appendChild(containingTabsFragment);
      }
    }

    // Nesting folders into each other according to parentId.
    for (const { stateData, node } of tabFolderWorkingData.values()) {
      if (node && stateData.parentId) {
        const parentWorkingData = tabFolderWorkingData.get(stateData.parentId);
        if (parentWorkingData && parentWorkingData.node) {
          switch (stateData?.prevSiblingInfo?.type) {
            case "tab":
            case "group": {
              const item = document.getElementById(
                stateData.prevSiblingInfo.id
              );
              if (item) {
                item.after(node);
                break;
              }
              // If we didn't find the group, we should debug it and continue to default case.
              console.error(
                `Zen Folders: Could not find previous sibling with id ${stateData.prevSiblingInfo.id} while restoring session.`
              );
              // @eslint-disable-next-line no-fallthrough
            }
            default: {
              // Should insert after zen-empty-tab
              let start =
                parentWorkingData.node.groupStartElement.nextElementSibling;
              start ||=
                parentWorkingData.node.tabs[0] ||
                parentWorkingData.node.groupStartElement;
              if (!start) {
                console.error(
                  `Zen Folders: Could not find start element for parent folder with id ${stateData.parentId} while restoring session.`
                );
                break;
              }
              start.after(node);
            }
          }
        }
      }
    }

    // Initialize UI state for all folders.
    for (const { stateData, node } of tabFolderWorkingData.values()) {
      if (node && !stateData.splitViewGroup) {
        this.#groupInit(node, stateData);
      }
    }

    gBrowser.tabContainer._invalidateCachedTabs();
    delete this._sessionRestoring;
  }

  /**
   * Highlights the given tab group and removes highlight from any previously highlighted group.
   *
   * @param {MozTabbrowserTabGroup|undefined|null} folder The folder to highlight, or null to clear highlight.
   * @param {Array<MozTabbrowserTab>|null} movingTabs The tabs being moved.
   */
  highlightGroupOnDragOver(folder, movingTabs = null) {
    if (folder === this.#lastHighlightedGroup) {
      return true;
    }
    if (this.#lastHighlightedGroup && this.#lastHighlightedGroup !== folder) {
      if (this.#lastHighlightedGroup.collapsed) {
        this.updateFolderIcon(this.#lastHighlightedGroup, "close");
      }
      this.#lastHighlightedGroup = null;
    }
    if (
      folder?.isZenFolder &&
      (!folder.hasAttribute("split-view-group") ||
        !folder.hasAttribute("selected")) &&
      !(
        folder.level >= this.#ZEN_MAX_SUBFOLDERS &&
        movingTabs?.some(t => gBrowser.isTabGroupLabel(t))
      )
    ) {
      if (folder.collapsed) {
        this.updateFolderIcon(folder, "open");
      }
      this.#lastHighlightedGroup = folder;
      return true;
    }
    return false;
  }

  /**
   * Ungroup a tab from all the active groups it belongs to.
   *
   * @param {MozTabbrowserTab[]} tabs The tab to ungroup.
   */
  ungroupTabsFromActiveGroups(tabs) {
    for (const tab of tabs) {
      gBrowser.ungroupTabsUntilNoActive(tab);
    }
  }

  #normalizeGroupItems(items) {
    return items
      .filter(item => !item.hasAttribute("zen-empty-tab"))
      .map(item => {
        if (gBrowser.isTabGroup(item)) {
          item = item.firstChild;
        } else if (gBrowser.isTabGroupLabel(item)) {
          if (item?.group?.hasAttribute("split-view-group")) {
            item = item.group;
          } else {
            item = item.parentElement;
          }
        }
        return item;
      });
  }

  #shouldTabBeActive(tab, contextGroup) {
    if (tab.multiselected || tab.selected || tab.glanceTab?.selected) {
      return true;
    }
    // See https://github.com/zen-browser/desktop/issues/12509.
    // We can't just blindly check for the tab's active state
    // because it would mean that all tabs in a collapsed group that
    // are active means they should be active for contextGroup as well,
    // even if they are active because of another group they belong to.
    return tab.hasAttribute("folder-active") && contextGroup === tab.group;
  }

  #collectGroupItems(group, opts = {}) {
    const {
      selectedTabs = [],
      splitViewIds = new Set(),
      activeFoldersIds = new Set(),
    } = opts;
    const folders = new Map();
    return group.childGroupsAndTabs
      .filter(item => !item.hasAttribute("zen-empty-tab"))
      .map(item => {
        const isSplitView = item.group?.hasAttribute?.("split-view-group");
        const itemGroup = isSplitView ? item.group.group : item.group;
        if (!folders.has(itemGroup?.id)) {
          folders.set(itemGroup?.id, itemGroup?.activeGroups[0]);
        }
        const lastActiveFolder = folders.get(itemGroup?.id);
        const activeFolderId = lastActiveFolder?.id;
        const splitViewId = isSplitView ? item?.group?.id : null;

        if (this.#shouldTabBeActive(item, group)) {
          selectedTabs.push(item);
          if (splitViewId) {
            splitViewIds.add(splitViewId);
          }
          if (activeFolderId) {
            activeFoldersIds.add(activeFolderId);
          }
        }

        if (gBrowser.isTabGroupLabel(item)) {
          if (isSplitView) {
            item = item.group;
          } else {
            item = item.parentElement;
          }
        }

        return { item, splitViewId, activeFolderId };
      });
  }

  #createAnimation(items, targetState, opts, callback = () => {}) {
    items = Array.isArray(items) ? items : [items];
    return items.map(item =>
      this.#animateItem(item, targetState, opts).then(
        finished => finished && callback()
      )
    );
  }

  #itemAnimations = new WeakMap();

  /**
   * Animates an element to the given target state. An array value is a
   * [from, to] pair, "auto" endpoints are resolved by measuring and an
   * empty string animates back to the element's natural value. The final
   * values are left applied as inline styles. A running animation on the
   * same element is replaced, continuing from its current values.
   *
   * @param {Element} item - The element to animate.
   * @param {object} targetState - Property to value (or [from, to]) map.
   * @param {object} opts - The animation options.
   * @param {number} opts.duration - The duration in seconds.
   * @param {string} opts.ease - The easing name.
   * @returns {Promise<boolean>} Resolves when the animation has finished,
   *   false if it got replaced by another one before that.
   */
  async #animateItem(item, targetState, { duration = 0.18, ease } = {}) {
    const computed = window.getComputedStyle(item);
    const toCssValue = (prop, value) =>
      typeof value === "number" && prop !== "opacity"
        ? `${value}px`
        : String(value);
    const measure = prop => {
      const value = computed[prop];
      if (value === "auto") {
        return `${item.getBoundingClientRect()[prop] ?? 0}px`;
      }
      return value;
    };
    const from = {};
    const to = {};
    const finalStyles = new Map();
    for (const [prop, value] of Object.entries(targetState)) {
      const start = Array.isArray(value) ? value[0] : undefined;
      from[prop] =
        start === undefined || start === "auto"
          ? measure(prop)
          : toCssValue(prop, start);
    }
    // The start values are taken, the natural values need to be measured
    // without the previous animation applying.
    this.#itemAnimations.get(item)?.cancel();
    for (const [prop, value] of Object.entries(targetState)) {
      let end = Array.isArray(value) ? value[1] : value;
      const cssProp = prop.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
      if (end === "" || end === "auto") {
        // Resolve the natural value by clearing any inline override.
        item.style.removeProperty(cssProp);
        end = measure(prop);
        finalStyles.set(cssProp, null);
      } else {
        end = toCssValue(prop, end);
        finalStyles.set(cssProp, end);
      }
      to[prop] = end;
    }
    const animation = item.animate([from, to], {
      duration: duration * 1000,
      easing: ease === "easeInOut" ? "cubic-bezier(0.32, 0.72, 0, 1)" : "ease",
    });
    this.#itemAnimations.set(item, animation);
    try {
      await animation.finished;
    } catch (e) {
      // The animation was replaced, leave the element to the new one.
      return false;
    }
    for (const [cssProp, value] of finalStyles) {
      if (value === null) {
        item.style.removeProperty(cssProp);
      } else {
        item.style.setProperty(cssProp, value);
      }
    }
    return true;
  }

  /**
   * Stops the animation running on an element and pins the value it had
   * reached as an inline style.
   *
   * @param {Element} item - The element to settle.
   * @param {string} prop - The camel cased property to pin.
   * @returns {string|undefined} The value the property was left at, or
   *   undefined if nothing was animating it.
   */
  #settleAnimation(item, prop) {
    const animation = this.#itemAnimations.get(item);
    if (
      animation?.playState !== "running" &&
      animation?.playState !== "paused"
    ) {
      return undefined;
    }
    const value = window.getComputedStyle(item)[prop];
    animation.cancel();
    item.style[prop] = value;
    return value;
  }

  /**
   * Measures how far up the group container has to be shifted to be fully
   * collapsed, ignoring any collapse offset already applied to it.
   *
   * @param {Element} tabsContainer - The container to measure.
   * @param {Element} groupStart - The element carrying the collapse offset.
   * @returns {number} The height to shift the container by.
   */
  #measureCollapsedShift(tabsContainer, groupStart) {
    const currentMargin = groupStart.style.marginTop;
    if (!parseFloat(currentMargin)) {
      // The container is not shifted, it already measures its full height.
      return this.#calculateHeightShift(tabsContainer, []);
    }
    groupStart.style.marginTop = "0px";
    // Note that these have to flush, the margin has just been changed.
    let heightShift = tabsContainer.getBoundingClientRect().height;
    if (tabsContainer.separatorElement) {
      heightShift -=
        tabsContainer.separatorElement.getBoundingClientRect().height;
    }
    groupStart.style.marginTop = currentMargin;
    return heightShift;
  }

  #calculateHeightShift(tabsContainer, selectedTabs) {
    let heightShift = 0;
    if (selectedTabs.length) {
      return heightShift;
    }
    heightShift +=
      window.windowUtils.getBoundsWithoutFlushing(tabsContainer).height;
    if (tabsContainer.separatorElement) {
      heightShift -= window.windowUtils.getBoundsWithoutFlushing(
        tabsContainer.separatorElement
      ).height;
    }

    return heightShift;
  }

  get #folderAnimationDuration() {
    return this._dontAnimateFolder ? 0 : 0.24;
  }

  get #folderRevealDuration() {
    return this._dontAnimateFolder ? 0 : 0.26;
  }

  async animateCollapse(group) {
    this.cancelPopupTimer();

    const animations = [];
    const selectedTabs = [];
    const splitViewIds = new Set();
    const activeFoldersIds = new Set();
    const itemsToHide = [];

    const tabsContainer = group.groupContainer;
    const groupStart = group.groupStartElement;

    const groupItems = this.#collectGroupItems(group, {
      selectedTabs,
      splitViewIds,
      activeFoldersIds,
    });
    if (selectedTabs.length) {
      tabsContainer.removeAttribute("hidden");
    }
    const startMargin = this.#settleAnimation(groupStart, "marginTop");
    const collapsedHeight = selectedTabs.length
      ? 0
      : this.#measureCollapsedShift(tabsContainer, groupStart);

    if (selectedTabs.length) {
      for (let i = 0; i < groupItems.length; i++) {
        const { item, splitViewId, activeFolderId } = groupItems[i];

        // Skip selected items
        if (selectedTabs.includes(item)) {
          continue;
        }

        // Skip items from selected split-view groups
        if (splitViewId && splitViewIds.has(splitViewId)) {
          continue;
        }

        // Skip items from selected active groups
        if (activeFolderId && activeFoldersIds.has(activeFolderId)) {
          // If item is tab-group-label-container we should hide it.
          // Other items between tab-group-labe-container and folder-active tab should be visible cuz they are hidden by margin-top
          if (
            item.parentElement.id !== activeFolderId &&
            !item.hasAttribute("folder-active")
          ) {
            continue;
          }
        }

        if (!itemsToHide.includes(item)) {
          itemsToHide.push(item);
        }
      }

      group.setAttribute("has-active", "true");
      group.activeTabs = selectedTabs;

      selectedTabs.forEach(tab => {
        this.setFolderIndentation([tab], group, /* for collapse = */ true);
      });
    }

    let duration = this.#folderAnimationDuration;

    animations.push(
      ...this.#createAnimation(
        itemsToHide,
        { opacity: [1, 0], height: ["auto", 0] },
        { duration, ease: "easeInOut" }
      ),
      ...this.updateFolderIcon(group),
      ...this.#createAnimation(
        groupStart,
        {
          marginTop: [
            startMargin,
            -(
              collapsedHeight +
              this.collapsedMarginOffset * (selectedTabs.length === 0 ? 1 : 0)
            ),
          ],
        },
        { duration, ease: "easeInOut" }
      )
    );

    gBrowser.tabContainer._invalidateCachedVisibleTabs();
    this.#animationCount += 1;
    await Promise.all(animations);
    this.#animationCount -= 1;
    if (this.#animationCount || !group.collapsed) {
      return;
    }
    if (!selectedTabs.length && !groupIsCollapsiblePins(group)) {
      tabsContainer.setAttribute("hidden", true);
      this.styleCleanup(itemsToHide);
      this.#queueCollapsedRelayout(group);
    }
  }

  get collapsedMarginOffset() {
    return 4;
  }

  async animateExpand(group) {
    this.cancelPopupTimer();

    const animations = [];
    const itemsToHide = [];

    const tabsContainer = group.groupContainer;
    const wasHidden = tabsContainer.hasAttribute("hidden");
    tabsContainer.removeAttribute("hidden");
    tabsContainer.style.overflowY = "hidden";

    const groupStart = group.groupStartElement;
    if (
      wasHidden &&
      -(parseFloat(groupStart.style.marginTop) || 0) <=
        this.collapsedMarginOffset
    ) {
      // A folder built already collapsed, like the library's copy of one,
      // never had its tabs shifted up, so they would pop in without sliding.
      let height = tabsContainer.getBoundingClientRect().height;
      if (tabsContainer.separatorElement) {
        height -= tabsContainer.separatorElement.getBoundingClientRect().height;
      }
      groupStart.style.marginTop = `${-(height + this.collapsedMarginOffset)}px`;
    }
    const itemsToShow = this.#normalizeGroupItems(group.childGroupsAndTabs);
    const activeFolders = group.childActiveGroups;

    for (const folder of activeFolders) {
      const splitViewIds = new Set();
      const selectedTabs = folder.activeTabs;

      const activeFoldersIds = new Set();
      const activeFolderItems = this.#collectGroupItems(folder, {
        splitViewIds,
        activeFoldersIds,
      });

      if (selectedTabs.length) {
        for (let i = 0; i < activeFolderItems.length; i++) {
          const { item, splitViewId, activeFolderId } = activeFolderItems[i];

          // Skip selected items
          if (selectedTabs.includes(item)) {
            continue;
          }

          // Skip items from selected split-view groups
          if (splitViewId && splitViewIds.has(splitViewId)) {
            continue;
          }

          if (activeFolderId && activeFoldersIds.has(activeFolderId)) {
            const parentFolder = item.parentElement;
            if (
              gBrowser.isTabGroup(parentFolder) &&
              parentFolder.id !== activeFolderId &&
              item.hasAttribute("folder-active")
            ) {
              continue;
            }
          }

          if (!itemsToHide.includes(item)) {
            itemsToHide.push(item);
          }
        }
      }
    }

    // Update the active state and indentation right away instead of when
    // the animation ends, it would otherwise be lost if the folder gets
    // collapsed again before that.
    if (group.hasAttribute("has-active")) {
      const activeTabs = group.activeTabs;
      group.removeAttribute("has-active");
      for (const tab of activeTabs) {
        const tabGroup = tab?.group?.hasAttribute("split-view-group")
          ? tab?.group?.group
          : tab?.group;
        const activeGroup = tabGroup?.activeGroups?.at(-1);
        if (activeGroup) {
          this.setFolderIndentation(
            [tab],
            activeGroup,
            /* for collapse = */ true
          );
        } else {
          // Since the folder is now expanded, we should remove active attribute
          // to the tab that was previously visible
          tab.removeAttribute("folder-active");
          if (tab.group?.hasAttribute("split-view-group")) {
            tab.group.style.removeProperty("--zen-folder-indent");
          } else {
            tab.style.removeProperty("--zen-folder-indent");
          }
        }
      }
    }
    // Folder has been expanded and has no active tabs
    group.activeTabs = [];

    const afterMarginTop = () => {
      tabsContainer.style.overflowY = "";
    };

    let duration = this.#folderAnimationDuration;

    // Items of collapsed subfolders must stay hidden, don't animate them twice.
    const itemsToReveal = itemsToShow.filter(
      item => !itemsToHide.includes(item)
    );

    animations.push(
      ...this.#createAnimation(
        itemsToReveal,
        { opacity: "", height: "", minHeight: "" },
        { duration, ease: "easeInOut" }
      ),
      ...this.#createAnimation(
        itemsToHide,
        { opacity: 0, height: 0 },
        { duration, ease: "easeInOut" }
      ),
      ...this.updateFolderIcon(group),
      ...this.#createAnimation(
        groupStart,
        {
          marginTop: 0,
        },
        { duration, ease: "easeInOut" },
        afterMarginTop
      )
    );

    this.#animationCount += 1;
    await Promise.all(animations);
    this.#animationCount -= 1;
  }

  async animateUnloadAll(group) {
    const animations = [];

    const activeGroups = [group, ...group.childActiveGroups];
    for (const folder of activeGroups) {
      folder.removeAttribute("has-active");
      folder.activeTabs = [];
      const groupItems = this.#normalizeGroupItems(folder.allItems);
      const tabsContainer = folder.groupContainer;

      // Set correct margin-top after animation
      const afterAnimate = () => {
        if (folder.hasAttribute("has-active")) {
          return;
        }
        groupStart.style.removeProperty("margin-top");
        this.styleCleanup(groupItems);
        // Trigger the recalculation so that zen returns
        // the correct container size in the DOM
        tabsContainer.offsetHeight;
        tabsContainer.setAttribute("hidden", true);
        const collapsedHeight = this.#calculateHeightShift(tabsContainer, []);
        groupStart.style.marginTop = `${-(collapsedHeight + this.collapsedMarginOffset)}px`;
      };

      const groupStart = folder.groupStartElement;
      const collapsedHeight = this.#calculateHeightShift(tabsContainer, []);

      // Collect animations for this specific folder becoming inactive
      animations.push(
        ...this.updateFolderIcon(folder, "close", false),
        ...this.#createAnimation(
          groupStart,
          {
            marginTop: -(collapsedHeight + this.collapsedMarginOffset),
          },
          { duration: this.#folderAnimationDuration, ease: "easeInOut" },
          afterAnimate
        )
      );
    }

    this.#animationCount += 1;
    await Promise.all(animations);
    this.#animationCount -= 1;
    gBrowser.tabContainer._invalidateCachedVisibleTabs();
  }

  async animateUnload(group, tabToUnload, ungroup = false) {
    const isSplitView = tabToUnload.group?.hasAttribute("split-view-group");
    if (
      (!group?.isZenFolder || !isSplitView) &&
      !tabToUnload.hasAttribute("folder-active")
    ) {
      return;
    }
    const animations = [];
    let lastTab = false;

    const activeGroups = group.activeGroups;
    for (const folder of activeGroups) {
      folder.activeTabs = folder.activeTabs.filter(tab => tab !== tabToUnload);

      if (folder.activeTabs.length === 0) {
        lastTab = true;
        animations.push(async () => {
          folder.removeAttribute("has-active");
          const groupItems = this.#normalizeGroupItems(folder.allItems);
          const tabsContainer = folder.groupContainer;

          // Set correct margin-top after animation
          const afterAnimate = () => {
            if (folder.hasAttribute("has-active")) {
              return;
            }
            groupStart.style.removeProperty("margin-top");
            this.styleCleanup(groupItems);
            // Trigger the recalculation so that zen returns
            // the correct container size in the DOM
            tabsContainer.offsetHeight;
            tabsContainer.setAttribute("hidden", true);
            const collapsedHeight = this.#calculateHeightShift(
              tabsContainer,
              []
            );
            groupStart.style.marginTop = `${-(collapsedHeight + this.collapsedMarginOffset)}px`;
          };

          const groupStart = folder.groupStartElement;
          const collapsedHeight = this.#calculateHeightShift(tabsContainer, []);

          // Collect animations for this specific folder becoming inactive
          const folderAnimation = [
            ...this.updateFolderIcon(folder, "close", false),
            ...this.#createAnimation(
              groupStart,
              {
                marginTop: -(collapsedHeight + this.collapsedMarginOffset),
              },
              { duration: this.#folderAnimationDuration, ease: "easeInOut" },
              afterAnimate
            ),
          ];
          await Promise.all(folderAnimation);
        });
      }
    }

    tabToUnload.removeAttribute("folder-active");
    if (isSplitView) {
      tabToUnload = tabToUnload.group;
    }

    tabToUnload.style.removeProperty("--zen-folder-indent");

    let tabUnloadAnimations = [];
    if (!ungroup && !lastTab) {
      tabUnloadAnimations = this.#createAnimation(
        tabToUnload,
        {
          opacity: 0,
          height: 0,
        },
        {
          duration: this.#folderAnimationDuration,
          ease: "easeInOut",
        }
      );
    }

    // Manage global animation count
    this.#animationCount += 1;

    // Await the tab unload animation first
    await Promise.all(tabUnloadAnimations);
    await Promise.all(
      animations.map(item => (typeof item === "function" ? item() : item))
    );
    this.#animationCount -= 1;
    gBrowser.tabContainer._invalidateCachedTabs();
  }

  /**
   * Shows the selected tabs of a collapsed folder.
   *
   * @param {MozTabbrowserTabGroup} group - The collapsed folder.
   * @returns {Promise<boolean>} True if the folder got expanded instead,
   *   since all of its tabs are active.
   */
  async animateSelect(group) {
    if (!group?.isZenFolder) {
      return false;
    }

    this.cancelPopupTimer();

    const animations = [];
    const selectedTabs = [];
    const splitViewIds = new Set();
    const itemsToHide = [];
    const newlyActive = new Set();

    const groupItems = this.#collectGroupItems(group, {
      selectedTabs,
      splitViewIds,
    });

    const previouslyActive = group.activeTabs ?? [];
    const activatesNewTab = selectedTabs.some(
      tab => !previouslyActive.includes(tab)
    );
    if (group.collapsed && activatesNewTab) {
      const active = new Set([...previouslyActive, ...selectedTabs]);
      // Tabs inside of collapsed subfolders would stay hidden if the folder
      // gets expanded, so they don't need to be active.
      const isInsideCollapsedSubfolder = tab => {
        let folder = tab.group?.hasAttribute("split-view-group")
          ? tab.group.group
          : tab.group;
        while (folder && folder !== group) {
          if (folder.collapsed) {
            return true;
          }
          folder = folder.group;
        }
        return false;
      };
      const tabs = group.tabs.filter(
        tab =>
          !tab.hasAttribute("zen-empty-tab") && !isInsideCollapsedSubfolder(tab)
      );
      if (
        tabs.length &&
        tabs.every(
          tab =>
            active.has(tab) ||
            tab.selected ||
            tab.multiselected ||
            tab.hasAttribute("folder-active")
        )
      ) {
        group.collapsed = false;
        return true;
      }
    }

    for (const tab of selectedTabs) {
      let currentGroup = tab?.group?.hasAttribute("split-view-group")
        ? tab.group.group
        : tab?.group;
      while (currentGroup) {
        const activeTabs = selectedTabs.filter(t =>
          currentGroup.tabs.includes(t)
        );
        if (activeTabs.length) {
          if (currentGroup.collapsed) {
            if (currentGroup.hasAttribute("has-active")) {
              for (const activeTab of activeTabs) {
                if (!currentGroup.activeTabs.includes(activeTab)) {
                  newlyActive.add(activeTab);
                }
              }
              // It is important to keep the sequence of elements as in the DOM
              currentGroup.activeTabs = [
                ...new Set([...currentGroup.activeTabs, ...activeTabs]),
              ].sort((a, b) => a.index - b.index);
            } else {
              currentGroup.setAttribute("has-active", "true");
              currentGroup.activeTabs = activeTabs;
            }

            const tabsContainer = currentGroup.groupContainer;
            const groupStart = currentGroup.groupStartElement;
            tabsContainer.style.overflowY = "clip";

            if (tabsContainer.hasAttribute("hidden")) {
              tabsContainer.removeAttribute("hidden");
            }

            const afterMarginTop = () => {
              tabsContainer.style.overflowY = "";
            };

            animations.push(
              ...this.updateFolderIcon(currentGroup, "close", false),
              ...this.#createAnimation(
                groupStart,
                {
                  marginTop: 0,
                },
                { duration: this.#folderAnimationDuration, ease: "easeInOut" },
                afterMarginTop
              )
            );
            for (const activeTab of activeTabs) {
              this.setFolderIndentation(
                [activeTab],
                currentGroup,
                /* for collapse = */ true,
                /* animate = */ false
              );
            }
          }
        }
        currentGroup = currentGroup.group;
      }
    }

    const itemsToShow = [];
    const itemsToReveal = [];
    if (selectedTabs.length) {
      for (let i = 0; i < groupItems.length; i++) {
        const { item, splitViewId } = groupItems[i];

        let itemVisible = item.visible;
        if (itemVisible) {
          (newlyActive.has(item) ? itemsToReveal : itemsToShow).push(item);
        }

        // Skip selected items
        if (selectedTabs.includes(item)) {
          continue;
        }

        // Skip items from selected split-view groups
        if (splitViewId && splitViewIds.has(splitViewId)) {
          continue;
        }

        if (!itemVisible && !itemsToHide.includes(item)) {
          itemsToHide.push(item);
        }
      }
    }

    // FIXME: This is a hack to fix the animations not working properly
    this.styleCleanup(itemsToShow);
    itemsToHide.forEach(item => {
      item.style.opacity = 0;
      item.style.height = 0;
    });

    animations.push(
      ...this.#createAnimation(
        itemsToShow,
        {
          opacity: "",
          height: "",
        },
        {
          duration: this.#folderAnimationDuration,
          ease: "easeInOut",
        }
      ),
      ...itemsToReveal.flatMap(item => {
        const state = {
          opacity: [0, ""],
          height: [0, ""],
          minHeight: [0, ""],
        };
        const folder = item.group?.hasAttribute("split-view-group")
          ? item.group.group
          : item.group;
        const slidesFromFolder = !(folder?.activeTabs ?? []).some(
          active =>
            !newlyActive.has(active) &&
            active.compareDocumentPosition(item) &
              Node.DOCUMENT_POSITION_FOLLOWING
        );
        if (slidesFromFolder) {
          const height =
            item.getBoundingClientRect().height ||
            (folder?.activeTabs ?? []).reduce(
              (found, active) => found || active.getBoundingClientRect().height,
              0
            );
          state.transform = [`translateY(-${height}px)`, ""];
        }
        return this.#createAnimation(item, state, {
          duration: this.#folderRevealDuration,
          ease: "easeInOut",
        });
      }),
      ...this.#createAnimation(
        itemsToHide,
        {
          opacity: 0,
          height: 0,
          minHeight: 0,
        },
        {
          duration: this.#folderAnimationDuration,
          ease: "easeInOut",
        }
      )
    );

    this.#animationCount += 1;
    await Promise.all(animations);
    this.#animationCount -= 1;
    if (this.#animationCount) {
      return false;
    }

    // Cleanup
    this.styleCleanup(selectedTabs);
    return false;
  }

  animateGroupMove(group, expand = false) {
    if (!group?.isZenFolder) {
      return;
    }
    const groupStart = group.groupStartElement;
    const tabsContainer = group.groupContainer;
    const heightContainer = expand
      ? 0
      : this.#calculateHeightShift(tabsContainer, []);
    tabsContainer.style.overflowY = "clip";

    this.#createAnimation(
      groupStart,
      {
        marginTop: expand ? 0 : -(heightContainer + this.collapsedMarginOffset),
      },
      { duration: this.#folderAnimationDuration, ease: "easeInOut" }
    );
  }

  /**
   * Switches to the folder's space, expands its parents (root first) and the
   * folder itself, then jiggles it so it's easy to spot.
   *
   * @param {MozTabbrowserTabGroup} folder The folder to reveal.
   */
  async revealFolder(folder) {
    const workspaceId = folder.getAttribute("zen-workspace-id");
    if (workspaceId && workspaceId != gZenWorkspaces.activeWorkspace) {
      await gZenWorkspaces.changeWorkspaceWithID(workspaceId);
    }
    let collapsedRoot = folder.rootMostCollapsedFolder;
    const wasCollapsed = !!collapsedRoot;
    while (collapsedRoot) {
      collapsedRoot.collapsed = false;
      collapsedRoot = folder.rootMostCollapsedFolder;
    }
    const label = folder.labelElement.parentElement;
    label.scrollIntoView({ block: "nearest", behavior: "smooth" });
    await gZenUIManager.shakeElement(
      label,
      wasCollapsed ? this.#folderRevealDuration * 1000 : 0
    );
  }

  /**
   * Every folder of the active space, in DOM order, which lists parent folders
   * before their children.
   *
   * @returns {Array<MozTabbrowserTabGroup>} The folders, or an empty array when
   *   folders are unavailable in this window.
   */
  get activeSpaceFolders() {
    if (!this.#foldersEnabled) {
      return [];
    }
    const root = gZenWorkspaces.activeWorkspaceElement ?? gBrowser.tabContainer;
    return Array.from(root.querySelectorAll("zen-folder"));
  }

  #splitOrTab(tab) {
    return tab.group?.hasAttribute("split-view-group") ? tab.group : tab;
  }

  /**
   * Folders, across every space, that a tab can be pinned into: not live,
   * not already holding it, in an unlocked space sharing the tab's container.
   *
   * @param {MozTabbrowserTab} aTab
   * @returns {Array<ZenFolder>}
   */
  getPinTargetsForTab(aTab) {
    const tab = gZenGlanceManager.getTabOrGlanceParent(aTab);
    if (!this.#foldersEnabled || tab.hasAttribute("zen-empty-tab")) {
      return [];
    }
    const currentFolder = this.#splitOrTab(tab).group;
    return gBrowser.tabGroups.filter(folder => {
      if (
        !folder.isZenFolder ||
        folder.isLiveFolder ||
        folder === currentFolder
      ) {
        return false;
      }
      const spaceId = folder.getAttribute("zen-workspace-id");
      const space = gZenWorkspaces.getWorkspaceFromId(spaceId);
      return (
        !!space &&
        !gZenWorkspaces.isSpaceLocked(spaceId) &&
        (space.containerTabId ?? 0) === tab.userContextId
      );
    });
  }

  /**
   * @param {ZenFolder} folder
   * @returns {string} The folder's path from its outermost folder, followed by
   *   its space's name, e.g. "Client X / Research (Work)".
   */
  getPinTargetLabel(folder) {
    const names = [];
    for (let current = folder; current?.isZenFolder; current = current.group) {
      names.unshift(current.label);
    }
    const path = names.join(" / ");
    const space = gZenWorkspaces.getWorkspaceFromId(
      folder.getAttribute("zen-workspace-id")
    );
    return space ? `${path} (${space.name})` : path;
  }

  /**
   * Pins a tab, or the split view holding it, into a folder, moving it to the
   * folder's space and switching there. A glance pins its parent tab.
   *
   * @param {MozTabbrowserTab} aTab
   * @param {ZenFolder} folder
   */
  async pinTabToFolder(aTab, folder) {
    const tab = gZenGlanceManager.getTabOrGlanceParent(aTab);
    if (tab.hasAttribute("zen-essential")) {
      gZenPinnedTabManager.removeEssentials(tab, false);
    }
    const spaceId = folder.getAttribute("zen-workspace-id");
    const changesSpace = tab.getAttribute("zen-workspace-id") !== spaceId;
    if (changesSpace) {
      gZenWorkspaces.moveTabToWorkspace(tab, spaceId);
    }
    gBrowser.pinTab(tab);
    folder.addTabs([this.#splitOrTab(tab)]);
    if (changesSpace) {
      gZenWorkspaces.lastSelectedWorkspaceTabs[spaceId] = tab;
      await gZenWorkspaces.changeWorkspaceWithID(spaceId);
    }
  }

  /**
   * Collapses every folder of the active space.
   */
  async collapseAllFolders() {
    await this.#setAllFoldersCollapsed(true);
  }

  /**
   * Expands every folder of the active space.
   */
  async expandAllFolders() {
    await this.#setAllFoldersCollapsed(false);
  }

  async #setAllFoldersCollapsed(collapsed) {
    const folders = this.activeSpaceFolders;
    if (collapsed) {
      // Innermost folders first, so each one is still visible when its
      // collapsed height gets measured. Expanding goes the other way around,
      // so nested folders are visible by the time they expand.
      folders.reverse();
    }
    for (const folder of folders) {
      if (!folder.isConnected || folder.collapsed === collapsed) {
        continue;
      }
      const finished = this.#animationFinished(folder);
      folder.collapsed = collapsed;
      await finished;
    }
  }

  styleCleanup(items) {
    items.forEach(item => {
      item.style.removeProperty("opacity");
      item.style.removeProperty("height");
      item.style.removeProperty("min-height");
    });
  }
}

window.gZenFolders = new nsZenFolders();
