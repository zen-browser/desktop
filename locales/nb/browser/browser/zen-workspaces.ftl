# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Områder
zen-panel-ui-spaces-label = 
    .label = Områder
zen-panel-ui-workspaces-create = 
    .label = Opprett område
zen-panel-ui-folder-create = 
    .label = Opprett mappe
zen-panel-ui-live-folder-create = 
    .label = Live Folder
zen-panel-ui-new-empty-split = 
    .label = Ny splitt
zen-workspaces-panel-context-delete = 
    .label = Slett område
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Endre navn
zen-workspaces-panel-change-icon = 
    .label = Endre ikon
zen-workspaces-panel-context-default-profile = 
    .label = Sett profil
zen-workspaces-panel-unload = 
    .label = Frigjør område
zen-workspaces-panel-unload-others = 
    .label = Avlast alle andre områder
zen-workspaces-change-theme = 
    .label = Rediger tema
zen-workspaces-panel-context-open = 
    .label = Åpne område
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Rediger område
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Områder
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Komplimentære
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Splitt
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analogisk
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadisk
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Flytende
zen-panel-ui-gradient-click-to-add = Klikk for å legge til en farge
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Områdenavn
zen-move-tab-to-workspace-button = 
    .label = Flytt til...
    .tooltiptext = Flytt alle faner i dette vinduet til et Område
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profiler er brukt til å separere informasjonskapsler og nettstedsdata mellom områder.
zen-workspace-creation-header = Opprett et område
zen-workspace-creation-label = Områder er brukt til å organisere fanene og øktene dine.
zen-workspace-default-profile = Standard
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Slett Område?
zen-workspaces-delete-workspace-body = Er du sikker på at du vil slette { $name }? Denne handlingen kan ikke angres.
zen-workspaces-remote-delete-title = Slett synkronisert område?
zen-workspaces-remote-delete-body = { $name } ble slettet på en annen enhet. Vil du slette den her også? Velger du å beholde den vil det bringe den tilbake på dine andre enheter.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Faner lukket! Bruk <span>{ $shortcut }</span> for å angre.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Tøm
    .tooltiptext = Lukk alle ufestede faner
zen-panel-ui-workspaces-change-forward = 
    .label = Neste område
zen-panel-ui-workspaces-change-back = 
    .label = Forrige område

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
