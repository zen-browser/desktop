# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Prostory
zen-panel-ui-spaces-label = 
    .label = Prostory
zen-panel-ui-workspaces-create = 
    .label = Vytvořit prostor
zen-panel-ui-folder-create = 
    .label = Vytvořit složku
zen-panel-ui-live-folder-create = 
    .label = Živá složka
zen-panel-ui-new-empty-split = 
    .label = Nové rozdělení
zen-workspaces-panel-context-delete = 
    .label = Odstranit pracovní prostor
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Změnit název
zen-workspaces-panel-change-icon = 
    .label = Změnit ikonu
zen-workspaces-panel-context-default-profile = 
    .label = Nastavit profil
zen-workspaces-panel-unload = 
    .label = Uspat prostor
zen-workspaces-panel-unload-others = 
    .label = Uvolnit všechny ostatní prostory
zen-workspaces-change-theme = 
    .label = Upravit motiv
zen-workspaces-panel-context-open = 
    .label = Otevřít pracovní prostor
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Upravit prostor
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Prostory
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Protilehlé
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Rozdělené
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Příbuzné
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Trojbarevné
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Plovoucí
zen-panel-ui-gradient-click-to-add = Kliknutím přidáte barvu
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Název prostoru
zen-move-tab-to-workspace-button = 
    .label = Přesunout do...
    .tooltiptext = Přesunout všechny panely v tomto okně do pracovního prostoru
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profily se používají k oddělení cookies a údajů webových stránek mezi prostory.
zen-workspace-creation-header = Vytvořte si prostor
zen-workspace-creation-label = Prostory slouží k organizaci Vašich karet a relací.
zen-workspace-default-profile = Výchozí
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Odstranit prostor?
zen-workspaces-delete-workspace-body = Opravdu chcete smazat { $name }? Tuto akci nelze vrátit zpět.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Panely byly zavřeny! Použijte <span>{ $shortcut }</span> pro zrušení.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Vyčistit
    .tooltiptext = Zavřít všechny nepřipnuté panely
zen-panel-ui-workspaces-change-forward = 
    .label = Další prostor
zen-panel-ui-workspaces-change-back = 
    .label = Předchozí prostor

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
