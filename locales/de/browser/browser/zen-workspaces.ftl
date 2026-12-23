# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Arbeitsbereiche
zen-panel-ui-spaces-label = 
    .label = Arbeitsbereiche
zen-panel-ui-workspaces-create = 
    .label = Arbeitsbereich erstellen
zen-panel-ui-folder-create = 
    .label = Ordner erstellen
zen-panel-ui-live-folder-create = 
    .label = Live-Ordner
zen-panel-ui-new-empty-split = 
    .label = Neue geteilte Ansicht
zen-workspaces-panel-context-delete = 
    .label = Arbeitsbereich löschen
    .accesskey = L
zen-workspaces-panel-change-name = 
    .label = Namen ändern…
zen-workspaces-panel-change-icon = 
    .label = Symbol ändern…
zen-workspaces-panel-context-default-profile = 
    .label = Profil festlegen
zen-workspaces-panel-unload = 
    .label = Arbeitsbereich entladen
zen-workspaces-panel-unload-others = 
    .label = Alle anderen Arbeitsbereiche entladen
zen-workspaces-change-theme = 
    .label = Design anpassen…
zen-workspaces-panel-context-open = 
    .label = Arbeitsbereich öffnen
    .accesskey = ö
zen-workspaces-panel-context-edit = 
    .label = Arbeitsbereich bearbeiten
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Arbeitsbereiche
    .accesskey = A
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Komplementär
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Split-Komplementär
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analog
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadisch
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Schwebend
zen-panel-ui-gradient-click-to-add = Klick hier, um eine Farbe hinzuzufügen
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Klicke oder wische, um den Texturstil zu ändern
zen-workspace-creation-name = 
    .placeholder = Name des Arbeitsbereichs
zen-move-tab-to-workspace-button = 
    .label = Verschieben nach
    .tooltiptext = Alle Tabs in diesem Fenster in einen Arbeitsbereich verschieben
zen-workspaces-panel-context-manage = 
    .label = Arbeitsbereiche verwalten…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profile trennen Cookies und Website-Daten zwischen verschiedenen Arbeitsbereichen.
zen-workspace-creation-header = Arbeitsbereich erstellen
zen-workspace-creation-label = Arbeitsbereiche helfen dir, deine Tabs und Sitzungen zu organisieren.
zen-workspace-default-profile = Standard
zen-move-tab-profile = 
    .label = Profil { $name }
zen-move-tab-default-profile = 
    .label = Standardprofil
zen-move-tab-pinned = 
    .label = Angeheftet
zen-move-tab-unpinned = 
    .label = Nicht angeheftet
zen-workspaces-delete-workspace-title = Arbeitsbereich löschen?
zen-workspaces-delete-workspace-body = Möchtest du { $name } wirklich löschen? Das lässt sich nicht rückgängig machen.
zen-workspaces-remote-delete-title = Synchronisierten Arbeitsbereich löschen?
zen-workspaces-remote-delete-body = { $name } wurde auf einem anderen Gerät gelöscht. Auch hier löschen? Wenn du den Arbeitsbereich behältst, wird er auf deinen anderen Geräten wiederhergestellt.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Tabs geschlossen! Nutze <span>{ $shortcut }</span>, um das rückgängig zu machen.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Aufräumen
    .tooltiptext = Alle nicht angehefteten Tabs schließen
zen-panel-ui-workspaces-change-forward = 
    .label = Nächster Arbeitsbereich
zen-panel-ui-workspaces-change-back = 
    .label = Vorheriger Arbeitsbereich

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Arbeitsbereich sperren
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Blendet diesen Arbeitsbereich aus, bis du bestätigst, dass du es bist
zen-space-lock-toggle = 
    .label = Diesen Arbeitsbereich sperren
zen-space-lock-now = 
    .label = Jetzt sperren
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Gib deine Windows-Anmeldedaten ein, um deine gesperrten Arbeitsbereiche zu entsperren und zu bestätigen, dass du es bist.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = deine gesperrten Arbeitsbereiche entsperren
