# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Spaces

zen-panel-ui-spaces-label =
    .label = Spaces

zen-panel-ui-workspaces-create =
    .label = Create Space

zen-panel-ui-folder-create =
    .label = Create Folder

zen-panel-ui-live-folder-create =
    .label = Live Folder

zen-panel-ui-new-empty-split =
    .label = New Split

zen-workspaces-panel-context-delete =
    .label = Delete Space
    .accesskey = D

zen-workspaces-panel-change-name =
    .label = Change Name…

zen-workspaces-panel-change-icon =
    .label = Change Icon…

zen-workspaces-panel-context-default-profile =
    .label = Set Profile

zen-workspaces-panel-unload =
    .label = Unload Space

zen-workspaces-panel-unload-others =
    .label = Unload All Other Spaces

zen-workspaces-change-theme =
    .label = Theme…

zen-workspaces-panel-context-open =
    .label = Open Workspace
    .accesskey = O

zen-workspaces-panel-context-edit =
    .label = Edit Space
    .accesskey = E

zen-bookmark-edit-panel-workspace-selector =
    .value = Spaces
    .accesskey = W

zen-panel-ui-gradient-generator-algo-complementary =
    .label = Complementary
zen-panel-ui-gradient-generator-algo-splitComplementary =
    .label = Split
zen-panel-ui-gradient-generator-algo-analogous =
    .label = Analogous
zen-panel-ui-gradient-generator-algo-triadic =
    .label = Triadic
zen-panel-ui-gradient-generator-algo-floating =
    .label = Floating
zen-panel-ui-gradient-click-to-add = Click to add a color
zen-panel-ui-gradient-generator-texture =
    .tooltiptext = Click or swipe to change the texture style

zen-workspace-creation-name =
    .placeholder = Space Name

zen-move-tab-to-workspace-button =
    .label = Move To
    .tooltiptext = Move all tabs in this window to a Space

zen-workspaces-panel-context-manage =
    .label = Manage Spaces…

zen-workspace-creation-profile = Profile
    .tooltiptext = Profiles are used to separate cookies and site data between spaces.
zen-workspace-creation-header = Create a Space
zen-workspace-creation-label = Spaces are used to organize your tabs and sessions.
zen-workspace-default-profile = Default

zen-move-tab-profile =
    .label = { $name } Profile
zen-move-tab-default-profile =
    .label = Default Profile
zen-move-tab-pinned =
    .label = Pinned
zen-move-tab-unpinned =
    .label = Unpinned

zen-workspaces-delete-workspace-title = Delete Space?
zen-workspaces-delete-workspace-body = Are you sure you want to delete { $name }? This action cannot be undone.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.

zen-workspaces-merge-into =
    .label = Merge into…
zen-workspaces-merge-title = Merge { $source } into { $target }?
zen-workspaces-merge-subtitle = { $source } will be removed and its contents moved into { $target }.
zen-workspaces-merge-container-warning = Tabs from { $source } keep their original container. { $target } keeps its default container. Essentials stay in their container.
zen-workspaces-merge-confirm = Merge
zen-workspaces-merge-cancel = Cancel
zen-workspaces-merge-stat-pinned = Pinned tabs
zen-workspaces-merge-stat-tabs = Normal tabs
zen-workspaces-merge-stat-folders = Folders
zen-workspaces-merge-stat-subfolders = Subfolders
zen-workspaces-merge-stat-splits = Split views
zen-workspaces-merge-stat-bookmarks = Bookmarks
zen-workspaces-merge-stat-routing = Routing rules
zen-workspaces-merge-hint = Merge into { $target } — release to confirm
zen-workspaces-merge-toast = Merged { $source } into { $target }.
zen-workspaces-merge-undo-button =
    .label = Undo
    .tooltiptext = Undo merge
zen-workspaces-merge-undo-failed = Couldn't undo the merge.

# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Tabs Closed! Use <span>{ $shortcut }</span> to undo.
zen-workspaces-close-all-unpinned-tabs-title =
    .label = Clear
    .tooltiptext = Close all unpinned tabs

zen-panel-ui-workspaces-change-forward =
    .label = Next Space

zen-panel-ui-workspaces-change-back =
    .label = Previous Space

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu =
    .label = Lock Space
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description =
    .label = Hides this space until you confirm it’s you
zen-space-lock-toggle =
    .label = Lock This Space
zen-space-lock-now =
    .label = Lock Now

# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = To unlock your locked spaces, enter your Windows sign-in details to confirm it’s you.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = unlock your locked spaces
