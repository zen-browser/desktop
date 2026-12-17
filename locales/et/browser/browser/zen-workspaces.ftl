# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Tööruumid
zen-panel-ui-spaces-label = 
    .label = Tööruumid
zen-panel-ui-workspaces-create = 
    .label = Uus tööruum
zen-panel-ui-folder-create = 
    .label = Uus kaust
zen-panel-ui-live-folder-create = 
    .label = Reaalajas sisuga kaust
zen-panel-ui-new-empty-split = 
    .label = Uus jaotatud vaade
zen-workspaces-panel-context-delete = 
    .label = Kustuta tööruum
    .accesskey = K
zen-workspaces-panel-change-name = 
    .label = Muuda nime…
zen-workspaces-panel-change-icon = 
    .label = Muuda ikooni
zen-workspaces-panel-context-default-profile = 
    .label = Määra profiil
zen-workspaces-panel-unload = 
    .label = Eemalda tööruum mälust
zen-workspaces-panel-unload-others = 
    .label = Eemalda mälust kõik muud tööruumid
zen-workspaces-change-theme = 
    .label = Muuda teemat
zen-workspaces-panel-context-open = 
    .label = Ava tööruum
    .accesskey = A
zen-workspaces-panel-context-edit = 
    .label = Muuda tööruumi
    .accesskey = M
zen-bookmark-edit-panel-workspace-selector = 
    .value = Tööruumid
    .accesskey = T
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Täiendvärvid
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Täiendvärvide kolmik
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Lähedased värvid
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Kolmkõla
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Hõljuv
zen-panel-ui-gradient-click-to-add = Klõpsa värvi lisamiseks
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Tekstuuri stiili muutmiseks klõpsa või viipa
zen-workspace-creation-name = 
    .placeholder = Tööruumi nimi
zen-move-tab-to-workspace-button = 
    .label = Tõsta asukohta
    .tooltiptext = Tõsta kõik selle akna vahekaardid tööruumi
zen-workspaces-panel-context-manage = 
    .label = Halda tööruume…
zen-workspace-creation-profile = Profiil
    .tooltiptext = Profiile kasutatakse küpsiste ning saidi andmete eraldamiseks tööruumide vahel.
zen-workspace-creation-header = Loo uus tööruum
zen-workspace-creation-label = Tööruume kasutatakse kaartide ja sessioonide organiseerimiseks.
zen-workspace-default-profile = Vaikimisi
zen-move-tab-profile = 
    .label = Profiil: { $name }
zen-move-tab-default-profile = 
    .label = Vaikimisi profiil
zen-move-tab-pinned = 
    .label = Esiletõstetud
zen-move-tab-unpinned = 
    .label = Pole esiletõstetud
zen-workspaces-delete-workspace-title = Kas kustutad tööruumi?
zen-workspaces-delete-workspace-body = Kas oled kindel, et soovid kustutada tööruumi { $name }? Seda tegevust ei saa tagasi võtta.
zen-workspaces-remote-delete-title = Kas kustutad sünkroonitud tööruumi?
zen-workspaces-remote-delete-body = { $name } on kustutatud teises seadmes. Kas teeme sama ka siin? Kui säilitad ta, siis saab ta ka muudes seadmetes taastatud.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Vahekaardid on suletud! Tegevuse saad pöörata tagasi klõpsates <span>{ $shortcut }</span>.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Tühjenda
    .tooltiptext = Sulge kõik vahekaardid, mis pole esile tõstetud
zen-panel-ui-workspaces-change-forward = 
    .label = Järgmine tööruum
zen-panel-ui-workspaces-change-back = 
    .label = Eelmine tööruum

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
