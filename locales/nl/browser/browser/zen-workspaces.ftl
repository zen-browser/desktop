# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Ruimtes
zen-panel-ui-spaces-label = 
    .label = Ruimtes
zen-panel-ui-workspaces-create = 
    .label = Ruimte aanmaken
zen-panel-ui-folder-create = 
    .label = Map aanmaken
zen-panel-ui-live-folder-create = 
    .label = Live map
zen-panel-ui-new-empty-split = 
    .label = Nieuwe splitsing
zen-workspaces-panel-context-delete = 
    .label = Ruimte verwijderen
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Naam wijzigen
zen-workspaces-panel-change-icon = 
    .label = Icoon wijzigen
zen-workspaces-panel-context-default-profile = 
    .label = Profiel instellen
zen-workspaces-panel-unload = 
    .label = Ruimte ontladen
zen-workspaces-panel-unload-others = 
    .label = Alle andere ruimtes ontladen
zen-workspaces-change-theme = 
    .label = Thema bewerken
zen-workspaces-panel-context-open = 
    .label = Ruimte openen
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Ruimte bewerken
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Ruimtes
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Aanvullend
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Splitsen
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Vergelijkbaar
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Driezijdig
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Zwevend
zen-panel-ui-gradient-click-to-add = Klik om een kleur toe te voegen
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Klik of veeg om de textuurstijl te wijzigen
zen-workspace-creation-name = 
    .placeholder = Ruimte naam
zen-move-tab-to-workspace-button = 
    .label = Verplaats naar...
    .tooltiptext = Verplaats alle tabbladen in dit venster naar een ruimte
zen-workspaces-panel-context-manage = 
    .label = Ruimtes beheren...
zen-workspace-creation-profile = Profiel
    .tooltiptext = Profielen worden gebruikt om cookies en site-gegevens tussen ruimtes te scheiden.
zen-workspace-creation-header = Maak een ruimte
zen-workspace-creation-label = Ruimtes worden gebruikt om je tabbladen en sessies te organiseren.
zen-workspace-default-profile = Standaard
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Ruimte verwijderen?
zen-workspaces-delete-workspace-body = Weet je zeker dat je { $name } wilt verwijderen? Deze actie kan niet ongedaan gemaakt worden.
zen-workspaces-remote-delete-title = Gesynchroniseerde ruimte verwijderen?
zen-workspaces-remote-delete-body = { $name } is verwijderd op een ander apparaat. Hier ook verwijderen? Als je het behoudt, zal het ook op andere apparaten worden hersteld.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Tabbladen gesloten! Gebruik <span>{ $shortcut }</span> om ongedaan te maken.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Wissen
    .tooltiptext = Alle niet-vastgezette tabbladen sluiten
zen-panel-ui-workspaces-change-forward = 
    .label = Volgende ruimte
zen-panel-ui-workspaces-change-back = 
    .label = Vorige ruimte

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
