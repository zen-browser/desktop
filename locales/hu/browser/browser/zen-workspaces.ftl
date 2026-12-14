# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Más munkakörnyezetek
zen-panel-ui-spaces-label = 
    .label = Környezetek
zen-panel-ui-workspaces-create = 
    .label = Környezet létrehozása
zen-panel-ui-folder-create = 
    .label = Mappa létrehozása
zen-panel-ui-live-folder-create = 
    .label = Élő mappa
zen-panel-ui-new-empty-split = 
    .label = Új osztott nézet
zen-workspaces-panel-context-delete = 
    .label = Környezet törlése
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Átnevezés
zen-workspaces-panel-change-icon = 
    .label = Ikon módosítása
zen-workspaces-panel-context-default-profile = 
    .label = Profil beállítása
zen-workspaces-panel-unload = 
    .label = Környezet ürítése
zen-workspaces-panel-unload-others = 
    .label = Minden egyéb környezet ürítése
zen-workspaces-change-theme = 
    .label = Téma módosítása
zen-workspaces-panel-context-open = 
    .label = Munkakörnyezet megnyitása
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Környezet módosítása
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Környezetek
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Komplementer
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Szétválasztás
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analóg
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triád
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Lebegő
zen-panel-ui-gradient-click-to-add = Kattintson egy szín hozzáadásához
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Környezet neve
zen-move-tab-to-workspace-button = 
    .label = Áthelyezés...
    .tooltiptext = Az ablak összes lapjának áthelyezése egy környezetbe
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profil
    .tooltiptext = A profilok arra szolgálnak, hogy a sütiket és a webhelyadatokat elkülönítsék a munkakörnyezetek között.
zen-workspace-creation-header = Környezet létrehozása
zen-workspace-creation-label = A munkakörnyezetek a lapok és munkamenetek rendszerezésére szolgálnak.
zen-workspace-default-profile = Alapértelmezett
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Munkakörnyezet törlése?
zen-workspaces-delete-workspace-body = Biztosan törölni szeretnéd ezt: { $name }? Ez a művelet visszafordíthatatlan.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Lapok bezárva! A visszavonáshoz használd a(z) <span>{ $shortcut }</span>.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Törlés
    .tooltiptext = Összes rögzítetlen lap bezárása
zen-panel-ui-workspaces-change-forward = 
    .label = Következő környezet
zen-panel-ui-workspaces-change-back = 
    .label = Előző környezet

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
