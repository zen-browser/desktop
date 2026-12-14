# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Sritys
zen-panel-ui-spaces-label = 
    .label = Sritys
zen-panel-ui-workspaces-create = 
    .label = Kurti sritį
zen-panel-ui-folder-create = 
    .label = Kurti aplanką
zen-panel-ui-live-folder-create = 
    .label = Tiesioginis aplankas
zen-panel-ui-new-empty-split = 
    .label = Naujas skaidymas
zen-workspaces-panel-context-delete = 
    .label = Ištrinti sritį
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Keisti pavadinimą
zen-workspaces-panel-change-icon = 
    .label = Keisti piktogramą
zen-workspaces-panel-context-default-profile = 
    .label = Nustatyti profilį
zen-workspaces-panel-unload = 
    .label = Iškelti erdvę
zen-workspaces-panel-unload-others = 
    .label = Iškelti visas kitas sritis
zen-workspaces-change-theme = 
    .label = Redaguoti temą
zen-workspaces-panel-context-open = 
    .label = Atverti darbo sritį
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Redaguoti sritį
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Sritys
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Papildomas
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Skaidymas
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analoginis
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadinis
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Slankusis
zen-panel-ui-gradient-click-to-add = Spustelėkite, kad pridėtumėte spalvą
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Erdvės pavadinimas
zen-move-tab-to-workspace-button = 
    .label = Perkelti į...
    .tooltiptext = Perkelti visas korteles šiame lange į sritį
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profilis
    .tooltiptext = Profiliai naudojami atskirti slapukus ir svetainės duomenis tarp sričių.
zen-workspace-creation-header = Kurti sritį
zen-workspace-creation-label = Sritys naudojamos tvarkyti jūsų korteles ir seansus.
zen-workspace-default-profile = Numatytasis
zen-move-tab-profile = 
    .label = { $name } profilis
zen-move-tab-default-profile = 
    .label = Numatytasis profilis
zen-move-tab-pinned = 
    .label = Prisegta
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Ištrinti sritį?
zen-workspaces-delete-workspace-body = Ar tikrai norite ištrinti „{ $name }“? Šio veiksmo anuliuoti negalima.
zen-workspaces-remote-delete-title = Ištrinti sinchronizuotą sritį?
zen-workspaces-remote-delete-body = „{ $name }“ buvo ištrinta kitame įrenginyje. Ištrinti ir čia? Išlaikius, ji bus atkurta kituose jūsų įrenginiuose.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Kortelės užvertos! Naudokite <span>{ $shortcut }</span>, kad anuliuotumėte.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Valyti
    .tooltiptext = Užverti visas neprisegtas korteles
zen-panel-ui-workspaces-change-forward = 
    .label = Tolesnis sritis
zen-panel-ui-workspaces-change-back = 
    .label = Ankstesnis sritis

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
