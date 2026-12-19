# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = Dein aktuelles Profil
unified-extensions-description = Mit Erweiterungen kannst du { -brand-short-name } um zusätzliche Funktionen erweitern.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Essential-Tab zurücksetzen
           *[false] Angehefteten Tab zurücksetzen
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } Plätzen belegt
tab-context-zen-remove-essential = 
    .label = Aus Essentials entfernen
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Essentials URL bearbeiten
           *[false] Angeheftete URL bearbeiten
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Mit aktueller URL ersetzen
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Bearbeiten…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Titel ändern…
tab-context-zen-edit-icon = 
    .label = Symbol ändern…
zen-themes-corrupted = Deine { -brand-short-name }-Mods-Datei ist beschädigt. Sie wurde auf das Standard-Design zurückgesetzt.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Die neue Adressleiste wurde aktiviert und macht neue Tab-Seiten überflüssig.<br/><br/>
    Öffne einfach einen neuen Tab, um die neue Adressleiste auszuprobieren!
zen-disable = Deaktivieren
pictureinpicture-minimize-btn = 
    .aria-label = Minimieren
    .tooltip = Minimieren
zen-panel-ui-gradient-generator-custom-color = Eigene Farbe
zen-copy-urls-confirmation =
    { $count ->
        [1] Aktuelle URL kopiert!
       *[other] { $count } URLs kopiert!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Aktuelle URL als Markdown kopiert!
       *[other] { $count } URLs als Markdown kopiert!
    }
zen-general-cancel-label = 
    .label = Abbrechen
zen-general-confirm = 
    .label = Bestätigen
zen-pinned-tab-replaced = Die URL des angehefteten Tabs wurde aktualisiert!
zen-pinned-tab-url-edited = Angeheftete URL wurde aktualisiert!
zen-pinned-tab-url-invalid = Das sieht nicht nach einer gültigen URL aus.
zen-pinned-tab-edit-url-title = Angeheftete URL bearbeiten
zen-pinned-tab-edit-url-label = Gib die URL an, auf die der angeheftete Tab verweisen soll:
zen-tabs-renamed = Tab umbenannt!
zen-background-tab-opened-toast = Neuer Tab im Hintergrund geöffnet!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Arbeitsbereich umbenannt!
zen-split-view-limit-toast = Diese Split View kann keine weiteren Panels aufnehmen!
zen-shortcut-blocked-toast = Drück <span>{ $shortcut }</span> noch einmal, um { $action }
zen-shortcut-blocked-toast-default-action = es in { -brand-short-name } zu nutzen
zen-sidebar-drag-collapsed-toast = Seitenleiste ausgeblendet! Mit <span>{ $shortcut }</span> holst du sie zurück.
zen-toggle-compact-mode-button = 
    .label = Kompakter Modus
    .tooltiptext = Kompakten Modus umschalten

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Mehr erfahren
zen-close-label = Schließen
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Suchen...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Symbole
zen-emojis-picker-search = 
    .placeholder = Emojis durchsuchen
urlbar-search-mode-zen_actions = Aktionen
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Search { $name }
zen-site-search-hint-key = Press Tab
zen-site-search-hint-key-or-space = Press Tab or Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Search { $name } for “{ $query }”
zen-site-data-settings = Einstellungen
zen-generic-manage = Verwalten
zen-generic-more = Mehr
zen-generic-next = Weiter
zen-essentials-promo-label = Zu Essentials hinzufügen
zen-essentials-promo-sublabel = Deine Lieblings-Tabs, immer nur einen Klick entfernt
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Erlaubt
zen-site-data-setting-block = Blockiert
zen-site-data-protections-enabled = Aktiviert
zen-site-data-protections-disabled = Deaktiviert
zen-site-data-security-info-extension = 
    .label = Erweiterung
zen-site-data-security-info-secure = 
    .label = Sicher
zen-site-data-security-info-not-secure = 
    .label = Nicht sicher
zen-site-data-manage-addons = 
    .label = Erweiterungen verwalten
zen-site-data-get-addons = 
    .label = Erweiterungen hinzufügen
zen-site-data-site-settings = 
    .label = Alle Website-Einstellungen
zen-site-data-header-share = 
    .tooltiptext = Diese Seite teilen
zen-site-data-header-boost = 
    .tooltiptext = Boost erstellen
zen-site-data-header-reader-mode = 
    .tooltiptext = Lesemodus aktivieren
zen-site-data-header-screenshot = 
    .tooltiptext = Bildschirmfoto erstellen
zen-site-data-header-bookmark = 
    .tooltiptext = Diese Seite als Lesezeichen speichern
zen-browser-toolbar = 
    .aria-label = Seiten-Symbolleiste
zen-browser-toolbar-url = 
    .tooltiptext = Adresse bearbeiten
zen-browser-toolbar-input = 
    .aria-label = Adresse
    .placeholder = Adresse eingeben
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Bildschirmfoto aufnehmen
zen-browser-toolbar-capture = 
    .aria-label = Portrait capture
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Plain background
zen-browser-toolbar-capture-hue = 
    .aria-label = Background color
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Desktop background
zen-browser-toolbar-capture-copy = 
    .label = Capture in Portrait Mode
zen-browser-toolbar-capture-copied-toast = Screenshot copied to the clipboard!
zen-browser-toolbar-menu-copy-url = 
    .label = Copy URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Manage Extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Show Full URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Hide Full URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Web-Konsole öffnen
zen-browser-toolbar-network = 
    .tooltiptext = Netzwerkanalyse öffnen
zen-browser-toolbar-inspector = 
    .tooltiptext = Inspektor öffnen
zen-browser-toolbar-site-info = 
    .tooltiptext = Website-Informationen
zen-browser-toolbar-rearrange = 
    .tooltiptext = Zum Neuanordnen ziehen
zen-browser-toolbar-layout = 
    .tooltiptext = Layout der geteilten Ansicht
zen-browser-toolbar-unsplit = 
    .tooltiptext = Tab schließen
zen-urlbar-copy-url-button = 
    .tooltiptext = URL kopieren
zen-site-data-setting-site-protection = Tracking-Schutz
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Hier findest du Add-ons, Berechtigungen und mehr
zen-site-data-panel-feature-callout-subtitle = Klicke auf das Symbol, um Website-Einstellungen anzupassen, Sicherheitsinfos anzuzeigen, auf Erweiterungen zuzugreifen und häufige Aktionen auszuführen.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Link in Schnellansicht öffnen
    .accesskey = G
zen-sidebar-notification-updated-heading = Update abgeschlossen!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Was in { -brand-short-name } neu ist
zen-sidebar-notification-updated-tooltip = 
    .title = Versionshinweise anzeigen
zen-sidebar-notification-donate-label = Unterstütze { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Spende für das Projekt
zen-sidebar-notification-restart-safe-mode-label = Funktioniert etwas nicht?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Im abgesicherten Modus neu starten
zen-window-sync-migration-dialog-title = Halte deine Fenster synchron
zen-window-sync-migration-dialog-message = Zen synchronisiert jetzt Fenster auf demselben Gerät, sodass Änderungen in einem Fenster sofort in den anderen übernommen werden.
zen-window-sync-migration-dialog-learn-more = Mehr erfahren
zen-window-sync-migration-dialog-accept = Verstanden
zen-appmenu-new-blank-window = 
    .label = Neues leeres Fenster
zen-appmenu-new-little-window = 
    .label = Neues Little-Zen-Fenster
zen-little-window-open-in-space = In <b data-l10n-name="space">{ $space }</b> öffnen
zen-little-window-open-in-new-window = In { -brand-short-name } öffnen
zen-little-window-choose-space = 
    .tooltiptext = Wähle einen Space
zen-little-window-title = Little Zen
zen-little-window-intro-title = In <i data-l10n-name="name">Little Zen</i> geöffnet
zen-little-window-intro-description = Klick auf „Öffnen in“, um diese Seite in ein vollständiges Fenster zu verschieben, oder drück { $shortcut } zum Schließen
zen-little-window-shortcut-notice-title = 
    .value = Dieses Tastenkürzel öffnet Little { -brand-short-name } aus jeder App.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } öffnet Little { -brand-short-name } aus jeder App.
zen-little-window-shortcut-notice-description = 
    .value = Du kannst es hier oder später in den Einstellungen ausschalten.
zen-little-window-shortcut-notice-turn-off = 
    .label = Ausschalten
zen-little-window-shortcut-notice-dismiss = 
    .label = Schließen
zen-little-window-download-source = 
    .value = Von { $host }
