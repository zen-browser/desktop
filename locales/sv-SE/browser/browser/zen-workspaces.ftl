# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Arbetsytor
zen-panel-ui-spaces-label = 
    .label = Arbetsytor
zen-panel-ui-workspaces-create = 
    .label = Skapa arbetsyta
zen-panel-ui-folder-create = 
    .label = Skapa mapp
zen-panel-ui-live-folder-create = 
    .label = Live mapp
zen-panel-ui-new-empty-split = 
    .label = Ny delad vy
zen-workspaces-panel-context-delete = 
    .label = Ta bort arbetsyta
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Ändra namn…
zen-workspaces-panel-change-icon = 
    .label = Ändra ikon…
zen-workspaces-panel-context-default-profile = 
    .label = Ange profil
zen-workspaces-panel-unload = 
    .label = Frigör arbetsyta
zen-workspaces-panel-unload-others = 
    .label = Avlasta alla andra arbetsytor
zen-workspaces-change-theme = 
    .label = Tema…
zen-workspaces-panel-context-open = 
    .label = Öppen arbetsyta
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Redigera arbetsyta
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Arbetsytor
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Komplementär
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Delad vy
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analog
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadisk
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Flytande
zen-panel-ui-gradient-click-to-add = Klicka för att lägga till en färg
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Klicka eller svep för att ändra texturstil
zen-workspace-creation-name = 
    .placeholder = Namn på arbetsyta
zen-move-tab-to-workspace-button = 
    .label = Flytta till
    .tooltiptext = Flytta alla flikar i detta fönster till en arbetsyta
zen-workspaces-panel-context-manage = 
    .label = Hantera arbetsytor…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profiler används för att separera kakor och webbplatsdata mellan arbetsytor.
zen-workspace-creation-header = Skapa en arbetsyta
zen-workspace-creation-label = Arbetsytor används för att organisera dina flikar och sessioner.
zen-workspace-default-profile = Standard
zen-move-tab-profile = 
    .label = { $name } Profil
zen-move-tab-default-profile = 
    .label = Standardprofil
zen-move-tab-pinned = 
    .label = Fäst
zen-move-tab-unpinned = 
    .label = Ofäst
zen-workspaces-delete-workspace-title = Radera arbetsyta?
zen-workspaces-delete-workspace-body = Är du säker på att du vill radera { $name }? den här åtgärden kan inte ångras.
zen-workspaces-remote-delete-title = Radera synkroniserad arbetsyta?
zen-workspaces-remote-delete-body = { $name } raderades på en annan enhet. Radera den här också? Att behålla den kommer att återställa den på dina andra enheter.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Flikar stängda! Använd <span>{ $shortcut }</span> för att ångra.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Rensa
    .tooltiptext = Stäng alla flikar som inte är fästa
zen-panel-ui-workspaces-change-forward = 
    .label = Nästa arbetsyta
zen-panel-ui-workspaces-change-back = 
    .label = Föregående arbetsyta

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Lås arbetsyta
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Döljer denna arbetsyta tills du bekräftar att det är du
zen-space-lock-toggle = 
    .label = Lås denna arbetsyta
zen-space-lock-now = 
    .label = Lås nu
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = För att låsa upp dina låsta arbetsytor, ange dina inloggningsuppgifter i Windows för att bekräfta att det är du.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = lås upp dina låsta arbetsytor
