# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Gofodau
zen-panel-ui-spaces-label = 
    .label = Gofodau
zen-panel-ui-workspaces-create = 
    .label = Creu Gofod
zen-panel-ui-folder-create = 
    .label = Creu Ffolder
zen-panel-ui-live-folder-create = 
    .label = Ffolder Byw
zen-panel-ui-new-empty-split = 
    .label = Hollt Newydd
zen-workspaces-panel-context-delete = 
    .label = Dileu Gofod Gwaith
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Newid Enw…
zen-workspaces-panel-change-icon = 
    .label = Newid Eicon…
zen-workspaces-panel-context-default-profile = 
    .label = Gosod Proffil
zen-workspaces-panel-unload = 
    .label = Dadlwytho Gofod
zen-workspaces-panel-unload-others = 
    .label = Dadlwytho Pob Gofod Arall
zen-workspaces-change-theme = 
    .label = Thema…
zen-workspaces-panel-context-open = 
    .label = Agor Gofod Gwaith
    .accesskey = G
zen-workspaces-panel-context-edit = 
    .label = Golygu Gofod
    .accesskey = G
zen-bookmark-edit-panel-workspace-selector = 
    .value = Gofodau
    .accesskey = o
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Cyflenwol
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Hollti
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Cyfatebol
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadig
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Arnofiol
zen-panel-ui-gradient-click-to-add = Cliciwch i ychwanegu lliw
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Clicio neu lusg i newid yr arddull gwead
zen-workspace-creation-name = 
    .placeholder = Enw'r Gofod
zen-move-tab-to-workspace-button = 
    .label = Symud i
    .tooltiptext = Symud pob tab yn y ffenestr hon i Ofod
zen-workspaces-panel-context-manage = 
    .label = Rheoli Gofodau…
zen-workspace-creation-profile = Proffil
    .tooltiptext = Mae proffiliau'n cael eu defnyddio i wahanu cwcis a data gwefan rhwng gofodau.
zen-workspace-creation-header = Creu Gofod
zen-workspace-creation-label = Mae gofodau'n cael eu defnyddio i drefnu eich tabiau a'ch sesiynau.
zen-workspace-default-profile = Rhagosodedig
zen-move-tab-profile = 
    .label = Proffil { $name }
zen-move-tab-default-profile = 
    .label = Proffil Arferol
zen-move-tab-pinned = 
    .label = Piniwyd
zen-move-tab-unpinned = 
    .label = Wedi'i ddad-binio
zen-workspaces-delete-workspace-title = Dileu Gofod Gwaith?
zen-workspaces-delete-workspace-body = Ydych chi'n siŵr eich bod chi eisiau dileu { $name }? Does dim modd dadwneud y weithred hon.
zen-workspaces-remote-delete-title = Dileu Gofod wedi'i Gydweddu?
zen-workspaces-remote-delete-body = Cafodd { $name } ei ddileu ar ddyfais arall. Ei ddileu yma hefyd? Bydd ei gadw yn ei adfer ar eich dyfeisiau eraill.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Tabiau wedi'u Cau! Defnyddiwch <span>{ $shortcut }</span> i'w hailagor.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Clirio
    .tooltiptext = Cau pob tab heb ei binio
zen-panel-ui-workspaces-change-forward = 
    .label = Gofod Nesaf
zen-panel-ui-workspaces-change-back = 
    .label = Gofod Blaenorol

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Lock Space
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Yn cuddio'r gofod hwn nes i chi gadarnhau mai chi sydd yna
zen-space-lock-toggle = 
    .label = Cloi'r Gofod Hwn
zen-space-lock-now = 
    .label = Cloi Nawr
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = I ddatgloi eich mannau cloedig, nodwch eich manylion mewngofnodi Windows i gadarnhau mai chi ydyw.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = datgloi eich mannau cloedig
