# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Työtilat
zen-panel-ui-spaces-label = 
    .label = Spaces
zen-panel-ui-workspaces-create = 
    .label = Luo työtila
zen-panel-ui-folder-create = 
    .label = Luo kansio
zen-panel-ui-live-folder-create = 
    .label = Live Folder
zen-panel-ui-new-empty-split = 
    .label = Uusi Jako
zen-workspaces-panel-context-delete = 
    .label = Poista Työtila
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Vaihda nimi
zen-workspaces-panel-change-icon = 
    .label = Vaihda kuvake
zen-workspaces-panel-context-default-profile = 
    .label = Aseta Profiili
zen-workspaces-panel-unload = 
    .label = Poista Työtila
zen-workspaces-panel-unload-others = 
    .label = Unload All Other Spaces
zen-workspaces-change-theme = 
    .label = Muokkaa teemaa
zen-workspaces-panel-context-open = 
    .label = Avaa Työtila
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Muokkaa Työtilaa
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Spaces
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Täydentävä
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Jaa osiin
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analoginen
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadiikki
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Kelluva
zen-panel-ui-gradient-click-to-add = Klikkaa lisätäksesi väri
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Työtilan nimi
zen-move-tab-to-workspace-button = 
    .label = Move To...
    .tooltiptext = Move all tabs in this window to a Space
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profiili
    .tooltiptext = Profiileja käytetään erottamaan evästeet ja sivustontiedot tiloihin.
zen-workspace-creation-header = Luo työtila
zen-workspace-creation-label = Työtiloja käytetään järjestämään sinun välilehtiä ja istuntoja.
zen-workspace-default-profile = Default
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Poista Työtila?
zen-workspaces-delete-workspace-body = Oletko varma, että haluat poistaa { $name }? Tätä toimintoa ei voi peruuttaa.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Välilehdet suljettu! Peruuta toiminto käyttämällä <span>{ $shortcut }</span>.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Tyhjennä
    .tooltiptext = Sulje kaikki kiinnittämättömät välilehdet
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
