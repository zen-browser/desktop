// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

{
  const lazy = {};

  ChromeUtils.defineESModuleGetters(
    lazy,
    {
      ZenLibrary: "moz-src:///zen/library/ZenLibrary.mjs",
    },
    { global: "current" }
  );

  ChromeUtils.defineESModuleGetters(lazy, {
    ZenLittleWindow:
      "resource:///modules/zen/littlewindow/ZenLittleWindow.sys.mjs",
    ZenLiveFoldersManager:
      "resource:///modules/zen/ZenLiveFoldersManager.sys.mjs",
  });

  const ZEN_LIBRARY_TARGETS = {
    "Browser:ShowAllHistory": "history",
    key_gotoHistory: "history",
    "Tools:Downloads": "downloads",
  };

  const WORKSPACE_SWITCH_COMMAND_PREFIX = "cmd_zenWorkspaceSwitch";

  const IS_BROWSER_WINDOW =
    document.documentElement.getAttribute("windowtype") == "navigator:browser";
  const NON_BROWSER_WINDOW_COMMANDS = new Set(["cmd_zenNewLittleWindow"]);

  /**
   * Handlers for the <command> elements of <commandset id="zenCommandSet">
   */
  const ZEN_COMMANDS = {
    // Compact mode
    cmd_zenCompactModeToggle: () => gZenCompactModeManager.toggle(),
    cmd_toggleCompactModeIgnoreHover: () => gZenCompactModeManager.toggle(true),
    cmd_zenCompactModeShowSidebar: () => gZenCompactModeManager.toggleSidebar(),

    // Spaces
    cmd_zenWorkspaceForward: () => gZenWorkspaces.changeWorkspaceShortcut(),
    cmd_zenWorkspaceBackward: () => gZenWorkspaces.changeWorkspaceShortcut(-1),
    cmd_zenChangeWorkspaceTab: event =>
      gZenWorkspaces.changeTabWorkspace(
        event.sourceEvent.target.getAttribute("zen-workspace-id")
      ),
    cmd_zenCtxDeleteWorkspace: event =>
      gZenWorkspaces.contextDeleteWorkspace(event),
    cmd_zenCtxShareWorkspace: () => gZenWorkspaces.contextShareWorkspace(),
    cmd_zenChangeWorkspaceName: () =>
      gZenTabRenamer.start({
        target: gZenWorkspaces.activeWorkspaceIndicator.querySelector(
          ".zen-current-workspace-indicator-name"
        ),
      }),
    cmd_zenChangeWorkspaceIcon: () => gZenWorkspaces.changeWorkspaceIcon(),
    cmd_zenManageWorkspaces: () => lazy.ZenLibrary.toggle("spaces"),
    cmd_zenOpenWorkspaceCreation: () => gZenWorkspaces.openWorkspaceCreation(),
    cmd_zenCloseUnpinnedTabs: () => gZenWorkspaces.closeAllUnpinnedTabs(),
    cmd_zenUnloadWorkspace: () => gZenWorkspaces.unloadWorkspace(),
    cmd_zenUnloadAllOtherWorkspace: () =>
      gZenWorkspaces.unloadAllOtherWorkspaces(),
    cmd_zenToggleSpaceLock: () => gZenWorkspaces.toggleSpaceLock(),
    cmd_zenLockSpacesNow: () => gZenWorkspaces.lockSpacesNow(),
    cmd_zenOpenSpaceRoutingSettings: () =>
      gZenSpaceRoutingManager.openSpaceRoutingSettings(window),

    // Split view
    cmd_zenSplitViewGrid: () => gZenViewSplitter.toggleShortcut("grid"),
    cmd_zenSplitViewVertical: () => gZenViewSplitter.toggleShortcut("vsep"),
    cmd_zenSplitViewHorizontal: () => gZenViewSplitter.toggleShortcut("hsep"),
    cmd_zenSplitViewUnsplit: () => gZenViewSplitter.toggleShortcut("unsplit"),
    cmd_zenToggleSiteDataPanel: event => {
      const button = event.sourceEvent.target;
      if (button.classList.contains("zen-browser-toolbar-developer-mark")) {
        window.gZenSiteDataPanel.togglePanel(event);
      } else {
        window.gZenSiteDataPanel.togglePanel(event, button);
      }
    },
    cmd_zenSplitViewRemoveTab: event =>
      gZenViewSplitter.removeSplitPane(
        gZenViewSplitter.containerForCommand(event)
      ),
    cmd_zenSplitViewExpandTab: event =>
      gZenViewSplitter.expandSplitPane(
        gZenViewSplitter.containerForCommand(event)
      ),
    cmd_zenSplitViewAddPaneBefore: event =>
      gZenViewSplitter.addSplitPane(
        gZenViewSplitter.containerForCommand(event),
        "before"
      ),
    cmd_zenSplitViewAddPaneAfter: event =>
      gZenViewSplitter.addSplitPane(
        gZenViewSplitter.containerForCommand(event),
        "after"
      ),
    cmd_zenSplitViewMovePaneBefore: event =>
      gZenViewSplitter.moveSplitPane(
        gZenViewSplitter.containerForCommand(event),
        -1
      ),
    cmd_zenSplitViewMovePaneAfter: event =>
      gZenViewSplitter.moveSplitPane(
        gZenViewSplitter.containerForCommand(event),
        1
      ),
    cmd_zenSplitViewToggleOrientation: event =>
      gZenViewSplitter.toggleSplitOrientation(
        gZenViewSplitter.containerForCommand(event)
      ),
    cmd_zenSplitViewPaneZoom: () => gZenViewSplitter.togglePaneZoom(),
    cmd_zenSplitViewPaneMoveBackward: () => gZenViewSplitter.movePane(-1),
    cmd_zenSplitViewPaneMoveForward: () => gZenViewSplitter.movePane(1),
    cmd_zenSplitViewContextMenu: () => gZenViewSplitter.contextSplitTabs(),
    cmd_zenCtxShareSplitView: () => gZenViewSplitter.contextShareSplitView(),
    cmd_zenSplitViewLinkInNewTab: () => gZenViewSplitter.splitLinkInNewTab(),
    cmd_zenNewEmptySplit: () => {
      setTimeout(() => {
        gZenViewSplitter.createEmptySplit();
      }, 0);
    },

    // Pinned tabs and essentials
    cmd_zenPinnedTabReset: () =>
      gZenPinnedTabManager.resetPinnedTab(gBrowser.selectedTab),
    cmd_zenPinnedTabResetNoTab: () => gZenPinnedTabManager.resetPinnedTab(),
    cmd_zenEditPinnedUrl: () => gZenPinnedTabManager.editPinnedUrl(),
    cmd_contextZenAddToEssentials: () => gZenPinnedTabManager.addToEssentials(),
    cmd_contextZenRemoveFromEssentials: () =>
      gZenPinnedTabManager.removeEssentials(),
    cmd_zenTogglePinTab: () => {
      const currentTab = gZenGlanceManager.getTabOrGlanceParent(
        gBrowser.selectedTab
      );
      if (!currentTab || currentTab.hasAttribute("zen-empty-tab")) {
        return;
      }
      if (currentTab.pinned) {
        gBrowser.unpinTab(currentTab);
      } else {
        gBrowser.pinTab(currentTab);
      }
    },

    // Tabs
    cmd_zenCopyCurrentURL: () => gZenCommonActions.copyCurrentURLToClipboard(),
    cmd_zenCopyCurrentURLMarkdown: () =>
      gZenCommonActions.copyCurrentURLAsMarkdownToClipboard(),

    // Folders
    cmd_zenOpenFolderCreation: () =>
      gZenFolders.createFolder([], { renameFolder: true }),
    cmd_zenNewLiveFolder: event =>
      lazy.ZenLiveFoldersManager.handleEvent(event),

    // Sidebar, theme and windows
    cmd_zenToggleSidebar: () => gZenVerticalTabsManager.toggleExpand(),
    cmd_zenToggleTabsOnRight: () => gZenVerticalTabsManager.toggleTabsOnRight(),
    cmd_zenOpenZenThemePicker: event => gZenThemePicker.openThemePicker(event),
    cmd_zenNewNavigatorUnsynced: () =>
      OpenBrowserWindow({ zenSyncedWindow: false }),
    cmd_zenNewLittleWindow: () =>
      lazy.ZenLittleWindow.open({
        openerWindow: IS_BROWSER_WINDOW ? window : undefined,
      }),
    cmd_zenExpand: () => {
      if (window.gZenLittleWindow) {
        window.gZenLittleWindow.openInSpace();
        return;
      }
      // Without a glance to expand, take the selected pane out of its split.
      // A glance in front of a split is the one to expand.
      const glanceInFront = gBrowser.selectedTab.hasAttribute("zen-glance-tab");
      if (!glanceInFront && gZenViewSplitter.ejectSelectedPane()) {
        return;
      }
      gZenGlanceManager.fullyOpenGlance();
    },
    cmd_zenToggleLibrary: () => lazy.ZenLibrary.toggle(),
  };

  function handleZenCommand(event) {
    if (event.target.getAttribute("disabled") === "true") {
      return;
    }
    const id = event.target.id;
    if (!IS_BROWSER_WINDOW && !NON_BROWSER_WINDOW_COMMANDS.has(id)) {
      return;
    }
    const handler = ZEN_COMMANDS[id];
    if (handler) {
      handler(event);
      return;
    }
    if (id.startsWith(WORKSPACE_SWITCH_COMMAND_PREFIX)) {
      const index =
        parseInt(id.replace(WORKSPACE_SWITCH_COMMAND_PREFIX, ""), 10) - 1;
      gZenWorkspaces.shortcutSwitchTo(index);
      return;
    }
    gZenGlanceManager.handleMainCommandSet(event);
  }

  document.addEventListener(
    "command",
    event => {
      const tab = ZEN_LIBRARY_TARGETS[event.target.id];
      if (
        !tab ||
        !IS_BROWSER_WINDOW ||
        !Services.prefs.getBoolPref("zen.library.enabled")
      ) {
        return;
      }
      event.stopPropagation();
      lazy.ZenLibrary.toggle(tab);
    },
    true
  );

  document.addEventListener(
    "MozBeforeInitialXULLayout",
    () => {
      // <commandset id="mainCommandSet"> defined in browser-sets.inc
      document
        .getElementById("zenCommandSet")
        .addEventListener("command", handleZenCommand);
    },
    { once: true }
  );
}
