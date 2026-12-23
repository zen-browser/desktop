# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = Einstellungen
zen-settings-window-restart-note = Wird nach einem Neustart von { -brand-short-name } wirksam

## Sidebar

zen-settings-window-pane-general = Allgemein
zen-settings-window-pane-appearance = Erscheinungsbild
zen-settings-window-pane-tabs = Tabs
zen-settings-window-pane-integrations = Integrationen
zen-settings-window-pane-containers = Container
zen-settings-window-pane-links = Links
zen-settings-window-pane-search = Suche
zen-settings-window-pane-language = Sprache
zen-settings-window-pane-shortcuts = Tastenkürzel
zen-settings-window-pane-advanced = Erweitert
zen-settings-window-filter = 
    .placeholder = Suchen
zen-settings-window-filter-results = Suchergebnisse
zen-settings-window-filter-no-results = Keine passenden Einstellungen gefunden.
zen-settings-window-filter-more = In weiteren Einstellungen suchen
zen-settings-window-link-privacy = Datenschutz & Sicherheit
zen-settings-window-link-passwords = Passwörter & automatisches Ausfüllen
zen-settings-window-link-permissions = Berechtigungen
zen-settings-window-link-accessibility = Barrierefreiheit
zen-settings-window-link-mods = Mods
zen-settings-window-link-more = Weitere Einstellungen
zen-settings-window-link-donate = Spenden
zen-settings-window-link-about = Über { -brand-short-name }

## General

zen-settings-window-default-browser = { -brand-short-name } funktioniert am besten als dein Standardbrowser
zen-settings-window-default-browser-button = { -brand-short-name } als Standard festlegen
zen-settings-window-startup-header = Start
zen-settings-window-launch-on-login = { -brand-short-name } beim Hochfahren des Computers automatisch öffnen
zen-settings-window-restore-session = Vorherige Fenster und Tabs öffnen
zen-settings-window-continue-where-left-off = Dort weitermachen, wo du aufgehört hast
zen-settings-window-check-default-browser = Immer prüfen, ob { -brand-short-name } dein Standardbrowser ist
zen-settings-window-downloads-header = Downloads
zen-settings-window-download-location = Speicherort für Downloads
zen-settings-window-download-location-other = 
    .label = Andere…
zen-settings-window-download-location-ask = 
    .label = Jedes Mal fragen
zen-settings-window-download-location-picker = Download-Ordner wählen
zen-settings-window-updates-header = Updates
zen-settings-window-update-version = Version { $version }
zen-settings-window-update-check = Nach Updates suchen…
zen-settings-window-update-history = Update-Verlauf
zen-settings-window-update-history-button = Anzeigen…

## Appearance

zen-settings-window-layout-header = Layout
zen-settings-window-layout = Symbolleisten-Layout
zen-settings-window-layout-single = Eine Symbolleiste
zen-settings-window-layout-multiple = Mehrere Symbolleisten
zen-settings-window-layout-collapsed = Eingeklappte Seitenleiste
zen-settings-window-tabs-right = Tabs rechts anzeigen
zen-settings-window-newtab-button = „Neuer Tab“-Button in der Tab-Liste anzeigen
zen-settings-window-newtab-button-top = „Neuer Tab“-Button über den Tabs behalten
zen-settings-window-toolbar-tint = Panel-Symbolleisten in der Farbe der Seite einfärben
zen-settings-window-toolbar-tint-description = In der geteilten Ansicht übernimmt die Symbolleiste jedes Panels die Farbe ihrer Seite.
zen-settings-window-backdrop-header = Fenster
zen-settings-window-backdrop = Fensterhintergrund
zen-settings-window-backdrop-description = Das Material, das Windows hinter den Fenstern von { -brand-short-name } zeichnet
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = Acryl

## Tabs

zen-settings-window-tabs-header = Verhalten
zen-settings-window-tabs-links-in-tabs = Links in Tabs statt in neuen Fenstern öffnen
zen-settings-window-tabs-switch-to-new = Beim Öffnen von Links oder Medien in einem neuen Tab sofort zu diesem wechseln
zen-settings-window-tabs-app-links-next-to-active = Links aus Apps neben dem aktiven Tab öffnen
zen-settings-window-tabs-recently-used-on-close = Beim Schließen eines Tabs zum zuletzt genutzten Tab wechseln
zen-settings-window-tabs-close-on-back = Tab schließen, wenn es beim Zurückgehen keinen Verlauf gibt
zen-settings-window-tabs-warn-on-close = Vor dem Schließen mehrerer Tabs fragen
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Vor dem Beenden mit ⌘Q warnen
        [windows] Vor dem Beenden mit Strg+Umschalt+Q warnen
       *[other] Vor dem Beenden mit Strg+Q warnen
    }
zen-settings-window-ctrl-tab-header = Strg+Tab
zen-settings-window-tabs-ctrl-tab-recent = Tabs in der Reihenfolge der letzten Nutzung durchlaufen
zen-settings-window-tabs-ctrl-tab-ignore-pending = Nicht geladene Tabs überspringen
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Essentials überspringen
zen-settings-window-pinned-header = Angeheftete Tabs
zen-settings-window-pinned-restore = Angeheftete Tabs beim Start auf ihre angeheftete Seite zurücksetzen
zen-settings-window-pinned-separate-essentials = Eigene Essentials für jeden Container
zen-settings-window-integrations-description = Fahr mit der Maus über einen angehefteten Tab oder ein Essential, um zu sehen, was es dort Neues gibt. Die Daten werden über die Sitzung des jeweiligen Tabs abgerufen und nirgendwo anders hingesendet.
zen-settings-window-integrations-enabled = Live-Vorschau anzeigen, wenn die Maus über angehefteten Tabs und Essentials schwebt
zen-settings-window-integrations-services-header = Dienste
zen-settings-window-integrations-calendar = Heutige Termine bei Google-Kalender-Tabs
zen-settings-window-integrations-gmail = Ungelesene E-Mails bei Gmail-Tabs
zen-settings-window-integrations-notion = Zuletzt verwendete Seiten bei Notion-Tabs
zen-settings-window-integrations-figma = Zuletzt verwendete Dateien bei Figma-Tabs
zen-settings-window-spaces-header = Arbeitsbereiche
zen-settings-window-spaces-sync-pinned-only = Nur angeheftete Tabs zwischen Fenstern synchronisieren
zen-settings-window-spaces-force-container = Beim Öffnen von Container-Tabs zum Arbeitsbereich wechseln, in dem der Container als Standard festgelegt ist
zen-settings-window-spaces-hide-default-container = Container-Indikator für den Standard-Container eines Arbeitsbereichs ausblenden

## Containers

zen-settings-window-containers-description = Container halten Cookies und Anmeldungen getrennt. Ziehe sie, um die Reihenfolge zu ändern.
zen-settings-window-containers-add = Container hinzufügen…
zen-settings-window-containers-edit = 
    .title = Bearbeiten
zen-settings-window-containers-remove = 
    .title = Entfernen
zen-settings-window-containers-remove-title = Diesen Container entfernen?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] Wenn du diesen Container entfernst, wird { $count } Container-Tab geschlossen.
       *[other] Wenn du diesen Container entfernst, werden { $count } Container-Tabs geschlossen.
    }
zen-settings-window-containers-remove-confirm = Entfernen
zen-settings-window-containers-remove-cancel = Abbrechen

## Links

zen-settings-window-little-header = Little { -brand-short-name }
zen-settings-window-little-description = Little { -brand-short-name } ist ein kleineres, schlichteres { -brand-short-name }-Fenster, ideal für Links aus anderen Apps oder für kurzlebige Links, die du nicht im { -brand-short-name }-Hauptfenster haben willst.
zen-settings-window-little-global-shortcut = Little { -brand-short-name } aus jeder App per Tastenkürzel öffnen
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Little { -brand-short-name } öffnen, wenn ich in einer beliebigen App { $shortcut } drücke
zen-settings-window-little-external-links = Links aus anderen Apps in Little { -brand-short-name } öffnen
zen-settings-window-glance-header = Schnellansicht
zen-settings-window-glance-description = Die Schnellansicht öffnet einen Link als Vorschau über dem aktuellen Tab. Ideal zum schnellen Nachschlagen.
zen-settings-window-glance-trigger = Schnellansicht öffnen, wenn beim Klick auf Links { $shortcut } gedrückt ist
zen-settings-window-glance-external-links = Links zu anderen Websites in der Schnellansicht öffnen
zen-settings-window-glance-external-links-note = Gilt nur für Essentials und angeheftete Tabs
zen-settings-window-space-routing = Lege fest, wo Links in { -brand-short-name } geöffnet werden.
zen-settings-window-space-routing-button = Arbeitsbereich-Routing…

## Search

zen-settings-window-search-engine = Standardsuchmaschine
zen-settings-window-search-suggestions = Suchvorschläge anzeigen
zen-settings-window-search-suggestions-private = Suchvorschläge in privaten Fenstern anzeigen
zen-settings-window-site-search-key = Taste zum Starten der Website-Suche
zen-settings-window-site-search-key-description = Drück sie, nachdem du eine Website oder ihr Schlüsselwort in die Adressleiste eingegeben hast.
zen-settings-window-site-search-key-tab = 
    .label = Tab
zen-settings-window-site-search-key-tab-or-space = 
    .label = Tab oder Leertaste
zen-settings-window-search-engines-header = Suchmaschinen
zen-settings-window-search-engines-description = Gib das Schlüsselwort einer Suchmaschine in die Adressleiste ein, um mit ihr zu suchen. Schalte eine Suchmaschine aus, um sie in der Suche auszublenden.
zen-settings-window-search-keyword = 
    .placeholder = Schlüsselwort
    .aria-label = Schlüsselwort
zen-settings-window-search-engine-remove = 
    .title = Entfernen
zen-settings-window-search-add = Suchmaschine hinzufügen…
zen-settings-window-search-restore = Standard wiederherstellen

## Language

zen-settings-window-language = Sprache von { -brand-short-name }
zen-settings-window-language-note = Eine Änderung kann es Websites erleichtern, dich zu verfolgen.
zen-settings-window-language-more = 
    .label = Weitere Sprachen…
zen-settings-window-website-languages = Bevorzugte Sprachen für Websites
zen-settings-window-website-languages-button = Auswählen…
zen-settings-window-translations-header = Übersetzungen
zen-settings-window-translations-enabled = Webseiten übersetzen
zen-settings-window-translations-offer = Übersetzung von Seiten in anderen Sprachen anbieten
zen-settings-window-translations-languages = Sprachen, die immer oder nie übersetzt werden
zen-settings-window-translations-button = Übersetzungseinstellungen…
zen-settings-window-spelling-header = Rechtschreibprüfung
zen-settings-window-spellcheck = Rechtschreibung während der Eingabe prüfen
zen-settings-window-dictionaries = Wörterbücher
zen-settings-window-dictionaries-download = Wörterbücher herunterladen…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = Funktionsname oder Tastenkürzel eingeben
zen-settings-window-shortcuts-header = Tastenkürzel
zen-settings-window-shortcuts-description = Wähle ein Tastenkürzel und klicke auf seine Tasten, um neue aufzunehmen. Drücke Entf zum Entfernen oder Esc zum Abbrechen.
zen-settings-window-shortcuts-customized = Deine Tastenkürzel
zen-settings-window-shortcuts-conflict = 
    .aria-label = Wenn eine Website dasselbe Tastenkürzel verwendet
zen-settings-window-shortcuts-conflict-both = 
    .label = Beide verwenden
zen-settings-window-shortcuts-conflict-zen = 
    .label = { -brand-short-name } bevorzugen
zen-settings-window-shortcuts-conflict-website = 
    .label = Website bevorzugen
zen-settings-window-shortcuts-conflict-both-description = Drück ein Tastenkürzel einmal, um das der Website zu nutzen. Drück es zweimal, um das von { -brand-short-name } zu nutzen.
zen-settings-window-shortcuts-conflict-zen-description = Wenn eine Website dasselbe Tastenkürzel verwendet, wird immer das von { -brand-short-name } ausgeführt.
zen-settings-window-shortcuts-conflict-website-description = Wenn eine Website dasselbe Tastenkürzel verwendet, wird immer das der Website ausgeführt.
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } führt dieses Tastenkürzel immer aus, Websites können es nicht übernehmen.
zen-settings-window-shortcuts-reset-one = Tastenkürzel auf Standard zurücksetzen
zen-settings-window-shortcuts-more = •••
    .title = Mehr
zen-settings-window-shortcuts-menu-remove = 
    .label = Tastenkürzel entfernen
zen-settings-window-shortcuts-menu-reset-all = 
    .label = Alle Tastenkürzel zurücksetzen
zen-settings-window-shortcuts-menu-extensions = 
    .label = Tastenkürzel für Erweiterungen…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Tasten drücken…
zen-settings-window-shortcuts-no-window = Öffne ein { -brand-short-name }-Fenster, um seine Tastenkürzel zu sehen und zu ändern.
zen-settings-window-shortcuts-no-results = Keine passenden Tastenkürzel gefunden.

## Sync

zen-settings-window-sync-signed-out = Nimm { -brand-short-name } überallhin mit
zen-settings-window-sync-signed-out-description = Melde dich an, um deine Arbeitsbereiche, Lesezeichen, Passwörter und mehr geräteübergreifend zu synchronisieren.
zen-settings-window-sync-sign-in = Anmelden…
zen-settings-window-sync-account-header = Konto
zen-settings-window-sync-manage-account = Konto verwalten
zen-settings-window-sync-not-verified = Dieses Konto muss noch bestätigt werden
zen-settings-window-sync-login-failed = Melde dich erneut an, um weiter zu synchronisieren
zen-settings-window-sync-sign-in-again = Erneut anmelden…
zen-settings-window-sync-header = Synchronisation
zen-settings-window-sync-settings = Sync-Einstellungen…
zen-settings-window-dialog-done = Fertig
zen-settings-window-dialog-close = 
    .title = Schließen
    .aria-label = Schließen
zen-settings-window-sync-off = Die Synchronisation ist ausgeschaltet
zen-settings-window-sync-turn-on = Synchronisation einschalten…
zen-settings-window-sync-status = Status
zen-settings-window-sync-status-syncing = Wird synchronisiert…
zen-settings-window-sync-status-never = Noch nicht synchronisiert
zen-settings-window-sync-status-just-now = Gerade eben aktualisiert
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Aktualisiert am { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Jetzt synchronisieren
zen-settings-window-sync-engine-spaces = Arbeitsbereiche
zen-settings-window-sync-spaces-unpinned = Nicht angeheftete Tabs einbeziehen
zen-settings-window-sync-spaces-unpinned-description = Auch die normalen Tabs jedes Arbeitsbereichs synchronisieren, nicht nur angeheftete Tabs und Ordner.
zen-settings-window-sync-engine-bookmarks = Lesezeichen
zen-settings-window-sync-engine-history = Verlauf
zen-settings-window-sync-engine-tabs = Offene Tabs
zen-settings-window-sync-engine-passwords = Passwörter
zen-settings-window-sync-engine-addons = Add-ons
zen-settings-window-sync-engine-prefs = Einstellungen
zen-settings-window-sync-note = Synchronisierte Daten sind Ende-zu-Ende-verschlüsselt.
zen-settings-window-sync-connect-device = Weiteres Gerät verbinden…
zen-settings-window-sync-sign-out = Abmelden…
zen-settings-window-sync-more = Weitere Sync-Einstellungen…

## Advanced

zen-settings-window-browsing-header = Surfen
zen-settings-window-smooth-scroll = Sanften Bildlauf verwenden
zen-settings-window-autoscroll = Automatischen Bildlauf verwenden
zen-settings-window-caret-browsing = Immer die Pfeiltasten zum Navigieren innerhalb von Seiten verwenden
zen-settings-window-find-as-you-type = Bei Tastatureingabe sofort nach Text suchen
zen-settings-window-media-header = Medien
zen-settings-window-drm = DRM-kontrollierte Inhalte wiedergeben
zen-settings-window-pip-toggle = Bild-im-Bild-Steuerung für Videos anzeigen
zen-settings-window-pip-auto = Bild-im-Bild aktivieren, wenn du einen Video-Tab verlässt
zen-settings-window-window-header = Fenster
zen-settings-window-haptic-feedback = Haptisches Feedback beim Neuanordnen von Tabs
zen-settings-window-drag-from-content = Fenster am oberen Seitenrand ziehen
zen-settings-window-compact-flash-popup = Im Kompaktmodus beim Tab-Wechsel kurz die Symbolleiste anzeigen
zen-settings-window-performance-header = Leistung
zen-settings-window-more-settings = Weitere Einstellungen…
