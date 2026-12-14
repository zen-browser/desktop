# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Priestory
zen-panel-ui-spaces-label = 
    .label = Priestory
zen-panel-ui-workspaces-create = 
    .label = Vytvoriť priestor
zen-panel-ui-folder-create = 
    .label = Vytvoriť priečinok
zen-panel-ui-live-folder-create = 
    .label = Live Folder
zen-panel-ui-new-empty-split = 
    .label = Nové rozdelenie
zen-workspaces-panel-context-delete = 
    .label = Odstrániť priestor
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Zmeniť názov
zen-workspaces-panel-change-icon = 
    .label = Zmeniť ikonu
zen-workspaces-panel-context-default-profile = 
    .label = Nastaviť profil
zen-workspaces-panel-unload = 
    .label = Uvoľniť priestor z pamäte
zen-workspaces-panel-unload-others = 
    .label = Unload All Other Spaces
zen-workspaces-change-theme = 
    .label = Upraviť motív
zen-workspaces-panel-context-open = 
    .label = Otvoriť pracovnú plochu
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Upraviť priestor
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Priestory
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Komplementárny
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Rozdeliť
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analógový
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadický
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Plávajúci
zen-panel-ui-gradient-click-to-add = Kliknutím pridajte farbu
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Názov priestoru
zen-move-tab-to-workspace-button = 
    .label = Presunúť do...
    .tooltiptext = Presunúť všetky karty v tomto okne do priestoru
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profily sa používajú na oddelenie súborov cookie a údajov stránok medzi priestormi.
zen-workspace-creation-header = Vytvoriť priestor
zen-workspace-creation-label = Priestory sa používajú na organizáciu vašich kariet a relácií.
zen-workspace-default-profile = Default
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Odstrániť priestor?
zen-workspaces-delete-workspace-body = Naozaj chcete odstrániť priestor { $name }? Túto akciu nie je možné vrátiť späť.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Karty boli zatvorené! Použite <span>{ $shortcut }</span> na vrátenie späť.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Vyčistiť
    .tooltiptext = Zatvoriť všetky nepripnuté karty
zen-panel-ui-workspaces-change-forward = 
    .label = Nasledujúci priestor
zen-panel-ui-workspaces-change-back = 
    .label = Predchádzajúci priestor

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
