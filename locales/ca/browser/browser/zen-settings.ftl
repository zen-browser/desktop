# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = Configuració
zen-settings-window-restart-note = S'aplica després de reiniciar el { -brand-short-name }

## Sidebar

zen-settings-window-pane-general = General
zen-settings-window-pane-appearance = Aparença
zen-settings-window-pane-tabs = Pestanyes
zen-settings-window-pane-containers = Contenidors
zen-settings-window-pane-links = Enllaços
zen-settings-window-pane-search = Cerca
zen-settings-window-pane-language = Idioma
zen-settings-window-pane-shortcuts = Dreceres
zen-settings-window-pane-advanced = Avançat
zen-settings-window-filter = 
    .placeholder = Cerca
zen-settings-window-filter-results = Resultats de la cerca
zen-settings-window-filter-no-results = No hi ha cap configuració que coincideixi amb la cerca.
zen-settings-window-filter-more = Cerca a Més configuracions
zen-settings-window-link-privacy = Privadesa i seguretat
zen-settings-window-link-passwords = Contrasenyes i emplenament automàtic
zen-settings-window-link-permissions = Permisos
zen-settings-window-link-accessibility = Accessibilitat
zen-settings-window-link-mods = Modificacions
zen-settings-window-link-more = Més configuracions
zen-settings-window-link-donate = Feu un donatiu
zen-settings-window-link-about = Quant al { -brand-short-name }

## General

zen-settings-window-default-browser = El { -brand-short-name } funciona millor com a navegador per defecte
zen-settings-window-default-browser-button = Estableix el { -brand-short-name } per defecte
zen-settings-window-startup-header = Inici
zen-settings-window-launch-on-login = Obre el { -brand-short-name } automàticament en iniciar l'ordinador
zen-settings-window-restore-session = Obre les finestres i pestanyes anteriors
zen-settings-window-continue-where-left-off = Continua on ho vau deixar
zen-settings-window-check-default-browser = Comprova sempre si el { -brand-short-name } és el navegador per defecte
zen-settings-window-downloads-header = Baixades
zen-settings-window-download-location = Ubicació de les baixades
zen-settings-window-download-location-other = 
    .label = Un altre…
zen-settings-window-download-location-ask = 
    .label = Demana-ho sempre
zen-settings-window-download-location-picker = Trieu la carpeta de baixades
zen-settings-window-updates-header = Actualitzacions
zen-settings-window-update-version = Versió { $version }
zen-settings-window-update-check = Cerca actualitzacions…
zen-settings-window-update-history = Historial d'actualitzacions
zen-settings-window-update-history-button = Mostra…

## Appearance

zen-settings-window-layout-header = Disposició
zen-settings-window-layout = Disposició de la barra d'eines
zen-settings-window-layout-single = Barra d'eines única
zen-settings-window-layout-multiple = Múltiples barres d'eines
zen-settings-window-layout-collapsed = Barra lateral plegada
zen-settings-window-tabs-right = Mostra les pestanyes a la dreta
zen-settings-window-newtab-button = Mostra el botó de nova pestanya a la llista de pestanyes
zen-settings-window-newtab-button-top = Mantén el botó de nova pestanya a sobre de les pestanyes
zen-settings-window-backdrop-header = Finestra
zen-settings-window-backdrop = Fons de la finestra
zen-settings-window-backdrop-description = El material que el Windows dibuixa darrere les finestres del { -brand-short-name }
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = Acrílic

## Tabs

zen-settings-window-tabs-header = Comportament
zen-settings-window-tabs-links-in-tabs = Obre els enllaços en pestanyes en lloc d'en finestres noves
zen-settings-window-tabs-switch-to-new = En obrir enllaços o contingut multimèdia en una pestanya nova, canvia a ella immediatament
zen-settings-window-tabs-app-links-next-to-active = Obre els enllaços de les aplicacions al costat de la pestanya activa
zen-settings-window-tabs-recently-used-on-close = Ves a la pestanya utilitzada més recentment en tancar una pestanya
zen-settings-window-tabs-close-on-back = Tanca una pestanya en retrocedir sense historial
zen-settings-window-tabs-warn-on-close = Pregunta abans de tancar diverses pestanyes
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Avisa abans de sortir amb ⌘Q
        [windows] Avisar abans de sortir amb Ctrl+Maj+Q
       *[other] Avisa abans de sortir amb Ctrl+Q
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = Alterna entre les pestanyes segons l'ordre d'ús recent
zen-settings-window-tabs-ctrl-tab-ignore-pending = Omet les pestanyes que no estan carregades
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Omet els essencials
zen-settings-window-pinned-header = Pestanyes fixades
zen-settings-window-pinned-restore = Restaurar les pestanyes fixades a la pàgina fixada en iniciar
zen-settings-window-pinned-separate-essentials = Mantén separats els elements essencials per a cada contenidor
zen-settings-window-spaces-header = Espais
zen-settings-window-spaces-sync-pinned-only = Sincronitza només les pestanyes fixades entre finestres
zen-settings-window-spaces-force-container = Canvia a l'espai on un contenidor està establert per defecte en obrir pestanyes de contenidor
zen-settings-window-spaces-hide-default-container = Amaga l'indicador de contenidor per al contenidor per defecte d'un espai

## Containers

zen-settings-window-containers-description = Els contenidors mantenen separades les galetes i les sessions iniciades. Arrossegueu-los per reordenar-los.
zen-settings-window-containers-add = Afegeix un contenidor…
zen-settings-window-containers-edit = 
    .title = Edita
zen-settings-window-containers-remove = 
    .title = Elimina
zen-settings-window-containers-remove-title = Voleu eliminar aquest contenidor?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] Eliminar aquest contenidor tanca { $count } pestanya del contenidor.
       *[other] Eliminar aquest contenidor tanca { $count } pestanyes del contenidor.
    }
zen-settings-window-containers-remove-confirm = Elimina
zen-settings-window-containers-remove-cancel = Cancel·la

## Links

zen-settings-window-little-header = Mini { -brand-short-name }
zen-settings-window-little-description = El Mini { -brand-short-name } és una finestra del { -brand-short-name } més petita i senzilla, perfecta per a enllaços des d'altres aplicacions o per a enllaços temporals que no voleu tenir a la finestra principal del { -brand-short-name }.
zen-settings-window-little-global-shortcut = Obre el Mini { -brand-short-name } amb la seva drecera des de qualsevol aplicació
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Obre el Mini { -brand-short-name } quan premi { $shortcut } a qualsevol aplicació
zen-settings-window-little-external-links = Els enllaços d'altres aplicacions s'obren a Mini { -brand-short-name }
zen-settings-window-glance-header = Cop d'ull
zen-settings-window-glance-description = Glance opens a link in a preview on top of the current tab. It’s perfect for quick lookups.
zen-settings-window-glance-trigger = Open Glance when clicking on links with { $shortcut } held
zen-settings-window-glance-external-links = Open Glance when clicking on links to other sites
zen-settings-window-glance-external-links-note = This only affects Essentials and pinned tabs
zen-settings-window-space-routing = Choose where links open inside { -brand-short-name }.
zen-settings-window-space-routing-button = Space Routing…

## Search

zen-settings-window-search-engine = Default search engine
zen-settings-window-search-suggestions = Show search suggestions
zen-settings-window-search-suggestions-private = Show search suggestions in private windows
zen-settings-window-search-engines-header = Search Engines
zen-settings-window-search-engines-description = Type an engine’s keyword in the address bar to search with it. Turn an engine off to hide it from search.
zen-settings-window-search-keyword = 
    .placeholder = Paraula clau
    .aria-label = Paraula clau
zen-settings-window-search-engine-remove = 
    .title = Elimina
zen-settings-window-search-add = Afegeix un motor de cerca…
zen-settings-window-search-restore = Restaura els valors per defecte

## Language

zen-settings-window-language = Idioma del { -brand-short-name }
zen-settings-window-language-note = Canviar-ho podria fer que fos més fàcil per als llocs web seguir-vos el rastre.
zen-settings-window-language-more = 
    .label = Més idiomes…
zen-settings-window-website-languages = Preferred languages for websites
zen-settings-window-website-languages-button = Tria…
zen-settings-window-translations-header = Traduccions
zen-settings-window-translations-enabled = Tradueix pàgines web
zen-settings-window-translations-offer = Ofereix l'opció de traduir pàgines en altres idiomes
zen-settings-window-translations-languages = Idiomes que cal traduir sempre o mai
zen-settings-window-translations-button = Configuració de la traducció…
zen-settings-window-spelling-header = Corrector ortogràfic
zen-settings-window-spellcheck = Check your spelling as you type
zen-settings-window-dictionaries = Dictionaries
zen-settings-window-dictionaries-download = Download Dictionaries…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = Type a feature name or shortcut
zen-settings-window-shortcuts-header = Keyboard Shortcuts
zen-settings-window-shortcuts-description = Select a shortcut, then click its keys to record new ones. Press Delete to remove it or Escape to cancel.
zen-settings-window-shortcuts-customized = Your Shortcuts
zen-settings-window-shortcuts-conflict = 
    .aria-label = When a website uses the same shortcut
zen-settings-window-shortcuts-conflict-both = 
    .label = Use Both
zen-settings-window-shortcuts-conflict-zen = 
    .label = Prefer { -brand-short-name }
zen-settings-window-shortcuts-conflict-website = 
    .label = Prefer Website
zen-settings-window-shortcuts-conflict-both-description = Press a shortcut once to use the website’s shortcut. Press it twice to use { -brand-short-name }’s shortcut.
zen-settings-window-shortcuts-conflict-zen-description = When a website uses the same shortcut, { -brand-short-name }’s shortcut always runs.
zen-settings-window-shortcuts-conflict-website-description = When a website uses the same shortcut, the website’s shortcut always runs.
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } always runs this shortcut, so websites can’t take it over.
zen-settings-window-shortcuts-reset-one = Reset Shortcut to Default
zen-settings-window-shortcuts-more = •••
    .title = More
zen-settings-window-shortcuts-menu-remove = 
    .label = Remove Shortcut
zen-settings-window-shortcuts-menu-reset-all = 
    .label = Reset All Shortcuts
zen-settings-window-shortcuts-menu-extensions = 
    .label = Extension Shortcuts…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Press keys…
zen-settings-window-shortcuts-no-window = Open a { -brand-short-name } window to see and change its shortcuts.
zen-settings-window-shortcuts-no-results = No shortcuts match your search.

## Sync

zen-settings-window-sync-signed-out = Take { -brand-short-name } with you
zen-settings-window-sync-signed-out-description = Sign in to sync your spaces, bookmarks, passwords and more across devices.
zen-settings-window-sync-sign-in = Sign In…
zen-settings-window-sync-account-header = Account
zen-settings-window-sync-manage-account = Manage Account
zen-settings-window-sync-not-verified = This account needs to be verified
zen-settings-window-sync-login-failed = Sign in again to keep syncing
zen-settings-window-sync-sign-in-again = Sign In Again…
zen-settings-window-sync-header = Sync
zen-settings-window-sync-settings = Sync Settings…
zen-settings-window-dialog-done = Fet
zen-settings-window-dialog-close = 
    .title = Tanca
    .aria-label = Tanca
zen-settings-window-sync-off = Sync is turned off
zen-settings-window-sync-turn-on = Turn On Sync…
zen-settings-window-sync-status = Status
zen-settings-window-sync-status-syncing = Syncing…
zen-settings-window-sync-status-never = Not synced yet
zen-settings-window-sync-status-just-now = Updated just now
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Updated { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Sync Now
zen-settings-window-sync-engine-spaces = Spaces
zen-settings-window-sync-spaces-unpinned = Include unpinned tabs
zen-settings-window-sync-spaces-unpinned-description = Also sync the regular tabs of each space, not just your pinned tabs and folders.
zen-settings-window-sync-engine-bookmarks = Bookmarks
zen-settings-window-sync-engine-history = History
zen-settings-window-sync-engine-tabs = Open tabs
zen-settings-window-sync-engine-passwords = Passwords
zen-settings-window-sync-engine-addons = Add-ons
zen-settings-window-sync-engine-prefs = Settings
zen-settings-window-sync-note = Synced data is end-to-end encrypted.
zen-settings-window-sync-connect-device = Connect Another Device…
zen-settings-window-sync-sign-out = Sign Out…
zen-settings-window-sync-more = More Sync Settings…

## Advanced

zen-settings-window-browsing-header = Browsing
zen-settings-window-smooth-scroll = Use smooth scrolling
zen-settings-window-autoscroll = Use autoscrolling
zen-settings-window-caret-browsing = Always use the cursor keys to navigate within pages
zen-settings-window-find-as-you-type = Search for text when you start typing
zen-settings-window-media-header = Media
zen-settings-window-drm = Play DRM-controlled content
zen-settings-window-pip-toggle = Show picture-in-picture video controls
zen-settings-window-pip-auto = Enable picture-in-picture when you leave a video tab
zen-settings-window-window-header = Window
zen-settings-window-haptic-feedback = Haptic feedback when reordering tabs
zen-settings-window-drag-from-content = Drag the window from the top of the page
zen-settings-window-compact-flash-popup = Briefly show the toolbar when switching tabs in compact mode
zen-settings-window-performance-header = Performance
zen-settings-window-more-settings = More Settings…
