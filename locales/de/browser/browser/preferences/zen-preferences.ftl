# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

pane-zen-looks-title = Aussehen
category-zen-looks = 
    .tooltiptext = { pane-zen-looks-title }
zen-warning-language = Das Ändern der Standardsprache könnte es Websites erleichtern, dich zu verfolgen.
zen-vertical-tabs-layout-header = Browser-Layout
zen-vertical-tabs-layout-description = Wähle das Layout, das am besten zu dir passt
zen-layout-single-toolbar = Nur Seitenleiste
zen-layout-multiple-toolbar = Seitenleiste und obere Symbolleiste
zen-layout-collapsed-toolbar = Eingeklappte Seitenleiste
sync-currently-syncing-workspaces = Arbeitsbereiche
sync-engine-workspaces = 
    .label = Arbeitsbereiche
    .tooltiptext = Arbeitsbereiche zwischen Geräten synchronisieren
    .accesskey = W
zen-glance-title = Schnellansicht
zen-glance-header = Allgemeine Einstellungen für die Schnellansicht
zen-glance-description = Verschaffe dir einen schnellen Überblick über deine Links, ohne sie in einem neuen Tab zu öffnen
zen-glance-trigger-label = Auslösemethode
zen-glance-enabled = 
    .label = Schnellansicht aktivieren
zen-glance-trigger-ctrl-click = 
    .label =
        { PLATFORM() ->
            [macos] ⌃ + Klick
           *[other] Strg + Klick
        }
    .aria-label =
        { PLATFORM() ->
            [macos] Control + Klick
           *[other] Strg + Klick
        }
zen-glance-trigger-alt-click = 
    .label =
        { PLATFORM() ->
            [macos] ⌥ + Klick
           *[other] Alt + Klick
        }
    .aria-label =
        { PLATFORM() ->
            [macos] Option + Klick
           *[other] Alt + Klick
        }
zen-glance-trigger-shift-click = 
    .label =
        { PLATFORM() ->
            [macos] ⇧ + Klick
           *[other] Umschalt + Klick
        }
    .aria-label = Umschalt + Klick
zen-glance-trigger-meta-click = 
    .label =
        { PLATFORM() ->
            [macos] ⌘ + Klick
           *[other] Meta (Befehlstaste) + Klick
        }
    .aria-label =
        { PLATFORM() ->
            [macos] Command + Klick
           *[other] Meta (Befehlstaste) + Klick
        }
zen-look-and-feel-compact-view-header = In der Kompaktansicht anzeigen
zen-look-and-feel-compact-view-description = Zeige nur die Symbolleisten an, die du verwendest!
zen-look-and-feel-compact-view-enabled = 
    .label = { -brand-short-name }-Kompaktmodus aktivieren
zen-look-and-feel-compact-view-top-toolbar = 
    .label = Im Kompaktmodus auch die obere Symbolleiste ausblenden
zen-look-and-feel-compact-toolbar-flash-popup = 
    .label = Symbolleiste im Kompaktmodus beim Wechseln oder Öffnen neuer Tabs kurz einblenden
zen-look-and-feel-window-drag-header = Fenster ziehen
zen-look-and-feel-window-drag-description = Verschiebe das Fenster, indem du leeren Platz am oberen Rand von Websites ziehst, genau wie bei der Titelleiste.
zen-window-drag-enabled = 
    .label = Ziehen des Fensters über Webseiten erlauben
pane-zen-tabs-title = Tab-Verwaltung
category-zen-workspaces = 
    .tooltiptext = { pane-zen-tabs-title }
pane-settings-workspaces-title = Arbeitsbereiche
zen-tabs-select-recently-used-on-close = 
    .label = Beim Schließen eines Tabs zum zuletzt verwendeten Tab wechseln statt zum nächsten
zen-tabs-close-on-back-with-no-history = 
    .label = Tab schließen und zum Ursprungs-Tab (oder dem zuletzt verwendeten Tab) wechseln, wenn es beim Zurückgehen keinen Verlauf gibt
zen-settings-workspaces-sync = 
    .label = Seitenleiste zwischen Geräten synchronisieren
    .description = Halte deine Arbeitsbereiche, angehefteten Tabs und Ordner über dein Mozilla-Konto auf allen Geräten synchron.
zen-settings-normal-tabs-sync = 
    .label = Nicht angeheftete Tabs einbeziehen
    .description = Synchronisiere auch die normalen Tabs jedes Arbeitsbereichs, nicht nur deine angehefteten Tabs und Ordner.
zen-settings-workspaces-sync-unpinned-tabs = 
    .label = Nur angeheftete Tabs in Arbeitsbereichen synchronisieren
zen-tabs-cycle-by-attribute = 
    .label = Strg+Tab wechselt nur zwischen Essential- oder Arbeitsbereich-Tabs
zen-tabs-cycle-ignore-pending-tabs = 
    .label = Nicht geladene Tabs beim Wechseln mit Strg+Tab ignorieren
zen-tabs-cycle-by-attribute-warning = Strg+Tab wechselt in der Reihenfolge der letzten Nutzung, da diese Option aktiviert ist
zen-look-and-feel-compact-toolbar-themed = 
    .label = Design-Hintergrund für kompakte Symbolleiste verwenden
zen-workspace-continue-where-left-off = 
    .label = Dort fortfahren, wo du aufgehört hast
pane-zen-pinned-tab-manager-title = Angeheftete Tabs
zen-pinned-tab-manager-header = Allgemeine Einstellungen für angeheftete Tabs
zen-pinned-tab-manager-description = Zusätzliches Verhalten von angehefteten Tabs verwalten
zen-pinned-tab-manager-restore-pinned-tabs-to-pinned-url = 
    .label = Angeheftete Tabs beim Start auf ihre ursprüngliche URL zurücksetzen
zen-pinned-tab-manager-container-specific-essentials-enabled = 
    .label = Container-spezifische Essentials aktivieren
zen-pinned-tab-manager-close-shortcut-behavior-label = Verhalten des Tastenkürzels zum Schließen von Tabs
zen-pinned-tab-manager-reset-unload-switch-close-shortcut-option = 
    .label = URL zurücksetzen, entladen und zum nächsten Tab wechseln
zen-pinned-tab-manager-unload-switch-close-shortcut-option = 
    .label = Entladen und zum nächsten Tab wechseln
zen-pinned-tab-manager-reset-switch-close-shortcut-option = 
    .label = URL zurücksetzen und zum nächsten Tab wechseln
zen-pinned-tab-manager-switch-close-shortcut-option = 
    .label = Zum nächsten Tab wechseln
zen-pinned-tab-manager-reset-close-shortcut-option = 
    .label = URL zurücksetzen
zen-pinned-tab-manager-close-close-shortcut-option = 
    .label = Tab schließen
pane-zen-workspaces-header = Arbeitsbereiche
zen-settings-workspaces-header = Allgemeine Einstellungen für Arbeitsbereiche
zen-settings-workspaces-description = Mit Arbeitsbereichen kannst du mehrere Browser-Sitzungen gleichzeitig haben!
zen-settings-workspaces-enabled = 
    .label = Arbeitsbereiche aktivieren
zen-settings-workspaces-hide-default-container-indicator = 
    .label = Standard-Container-Indikator in der Tab-Leiste ausblenden
pane-zen-theme-title = Design-Einstellungen
zen-vertical-tabs-title = Seitenleiste und Tab-Layout
zen-vertical-tabs-header = Vertikale Tabs
zen-vertical-tabs-description = Verwalte deine Tabs in einem vertikalen Layout
zen-vertical-tabs-show-expand-button = 
    .label = Ausklapp-Button anzeigen
zen-vertical-tabs-newtab-on-tab-list = 
    .label = „Neuer Tab“-Button in der Tab-Liste anzeigen
zen-vertical-tabs-newtab-top-button-up = 
    .label = „Neuer Tab“-Button nach oben verschieben
zen-vertical-tabs-expand-tabs-by-default = Tabs standardmäßig ausklappen
zen-vertical-tabs-dont-expand-tabs-by-default = Tabs standardmäßig nicht ausklappen
zen-vertical-tabs-expand-tabs-on-hover = Tabs beim Drüberfahren ausklappen (funktioniert nicht im Kompaktmodus)
zen-vertical-tabs-expand-tabs-header = Wie Tabs ausgeklappt werden
zen-vertical-tabs-expand-tabs-description = Wähle aus, wie Tabs in der Seitenleiste ausgeklappt werden
zen-theme-marketplace-header = Zen-Mods
zen-theme-disable-all-enabled = 
    .title = Alle Mods deaktivieren
zen-theme-disable-all-disabled = 
    .title = Alle Mods aktivieren
zen-theme-marketplace-description = Finde und installiere Mods aus dem Store.
zen-theme-marketplace-remove-button = 
    .label = Mod entfernen
zen-theme-marketplace-check-for-updates-button = 
    .label = Nach Updates suchen
zen-theme-marketplace-import-button = 
    .label = Mods importieren
zen-theme-marketplace-export-button = 
    .label = Mods exportieren
zen-theme-marketplace-import-success = Mods erfolgreich importiert
zen-theme-marketplace-import-failure = Beim Importieren der Mods ist ein Fehler aufgetreten
zen-theme-marketplace-export-success = Mods erfolgreich exportiert
zen-theme-marketplace-export-failure = Beim Exportieren der Mods ist ein Fehler aufgetreten
zen-theme-marketplace-updates-success = Mods erfolgreich aktualisiert
zen-theme-marketplace-updates-failure = Es konnten keine Updates gefunden werden!
zen-theme-marketplace-toggle-enabled-button = 
    .title = Mod deaktivieren
zen-theme-marketplace-toggle-disabled-button = 
    .title = Mod aktivieren
zen-theme-marketplace-remove-confirmation = Möchtest du diesen Mod wirklich entfernen?
zen-theme-marketplace-close-modal = Schließen
zen-theme-marketplace-theme-header-title = 
    .title = CSS-Selektor: { $name }
zen-theme-marketplace-dropdown-default-label = 
    .label = Keine
zen-theme-marketplace-input-default-placeholder = 
    .placeholder = Etwas eingeben…
pane-zen-marketplace-title = Zen-Mods
zen-preferences-open-zen-settings = { -brand-short-name }-Einstellungen
zen-settings-workspaces-force-container-tabs-to-workspace = 
    .label = Zum Arbeitsbereich wechseln, in dem der Container als Standard festgelegt ist, wenn Container-Tabs geöffnet werden
zen-theme-marketplace-link = Store besuchen
zen-dark-theme-styles-header = Dunkles Design
zen-dark-theme-styles-description = Passe das dunkle Design nach deinen Wünschen an
zen-dark-theme-styles-amoled = Nacht-Design
zen-dark-theme-styles-default = Dunkles Standard-Design
zen-dark-theme-styles-colorful = Farbenfrohes dunkles Design
zen-compact-mode-styles-left = Tab-Leiste ausblenden
zen-compact-mode-styles-top = Obere Leiste ausblenden
zen-compact-mode-styles-both = Beides ausblenden
pane-zen-CKS-title = Tastenkürzel
category-zen-CKS = 
    .tooltiptext = { pane-zen-CKS-title }
category-zen-marketplace = 
    .tooltiptext = Zen-Mods
zenCKSOption-group-zen-workspace = Arbeitsbereiche
zenCKSOption-group-zen-tabs = Tabs
zenCKSOption-group-zen-split-view = Geteilte Ansicht
zenCKSOption-group-zen-layout = Layout
zen-text-action-copy-url-shortcut = Aktuelle URL kopieren
zen-text-action-copy-url-markdown-shortcut = Aktuelle URL als Markdown kopieren
zen-rename-tab-shortcut = Tab umbenennen
zen-toggle-pin-tab-shortcut = Tab anheften/lösen
zen-toggle-developer-mode-shortcut = Toggle Developer Mode
zen-compact-mode-shortcut-show-sidebar = Schwebende Seitenleiste umschalten
zen-compact-mode-shortcut-toggle = Kompaktmodus umschalten
zen-glance-expand = Schnellansicht vergrößern
zen-workspace-shortcut-switch-1 = Zu Arbeitsbereich 1 wechseln
zen-workspace-shortcut-switch-2 = Zu Arbeitsbereich 2 wechseln
zen-workspace-shortcut-switch-3 = Zu Arbeitsbereich 3 wechseln
zen-workspace-shortcut-switch-4 = Zu Arbeitsbereich 4 wechseln
zen-workspace-shortcut-switch-5 = Zu Arbeitsbereich 5 wechseln
zen-workspace-shortcut-switch-6 = Zu Arbeitsbereich 6 wechseln
zen-workspace-shortcut-switch-7 = Zu Arbeitsbereich 7 wechseln
zen-workspace-shortcut-switch-8 = Zu Arbeitsbereich 8 wechseln
zen-workspace-shortcut-switch-9 = Zu Arbeitsbereich 9 wechseln
zen-workspace-shortcut-switch-10 = Zu Arbeitsbereich 10 wechseln
zen-workspace-shortcut-create = Neuen Arbeitsbereich erstellen
zen-sidebar-shortcut-toggle = Seitenleisten-Breite umschalten
zen-library-shortcut-toggle = Bibliothek umschalten
zen-pinned-tab-shortcut-reset = Angehefteten Tab zurücksetzen
zen-split-view-shortcut-grid = Raster-Layout für geteilte Ansicht umschalten
zen-split-view-shortcut-vertical = Vertikales Layout für geteilte Ansicht umschalten
zen-split-view-shortcut-horizontal = Horizontales Layout für geteilte Ansicht umschalten
zen-split-view-shortcut-unsplit = Geteilte Ansicht schließen
zen-new-empty-split-view-shortcut = Neue leere geteilte Ansicht
zen-close-all-unpinned-tabs-shortcut = Alle nicht angehefteten Tabs schließen
zen-duplicate-tab-shortcut = Tab duplizieren
