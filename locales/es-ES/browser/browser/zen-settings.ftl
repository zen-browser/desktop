# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = Ajustes
zen-settings-window-restart-note = Se aplica tras reiniciar { -brand-short-name }

## Sidebar

zen-settings-window-pane-general = General
zen-settings-window-pane-appearance = Apariencia
zen-settings-window-pane-tabs = Pestañas
zen-settings-window-pane-containers = Contenedores
zen-settings-window-pane-links = Enlaces
zen-settings-window-pane-search = Buscar
zen-settings-window-pane-language = Idioma
zen-settings-window-pane-shortcuts = Atajos
zen-settings-window-pane-advanced = Avanzado
zen-settings-window-filter = 
    .placeholder = Buscar
zen-settings-window-filter-results = Resultados de búsqueda
zen-settings-window-filter-no-results = Ningún ajuste coincide con su búsqueda.
zen-settings-window-filter-more = Buscar en más ajustes
zen-settings-window-link-privacy = Privacidad y seguridad
zen-settings-window-link-passwords = Contraseñas y autocompletado
zen-settings-window-link-permissions = Permisos
zen-settings-window-link-accessibility = Accesibilidad
zen-settings-window-link-mods = Mods
zen-settings-window-link-more = Más ajustes
zen-settings-window-link-donate = Donar
zen-settings-window-link-about = Acerca de { -brand-short-name }

## General

zen-settings-window-default-browser = { -brand-short-name } funciona mejor como su navegador predeterminado
zen-settings-window-default-browser-button = Establecer { -brand-short-name } como predeterminado
zen-settings-window-startup-header = Inicio
zen-settings-window-launch-on-login = Abrir { -brand-short-name } automáticamente al iniciar el equipo
zen-settings-window-restore-session = Abrir ventanas y pestañas anteriores
zen-settings-window-continue-where-left-off = Continuar donde lo dejó
zen-settings-window-check-default-browser = Comprobar siempre si { -brand-short-name } es su navegador predeterminado
zen-settings-window-downloads-header = Descargas
zen-settings-window-download-location = Ubicación de descargas
zen-settings-window-download-location-other = 
    .label = Otra…
zen-settings-window-download-location-ask = 
    .label = Preguntar siempre
zen-settings-window-download-location-picker = Elegir carpeta de descargas
zen-settings-window-updates-header = Actualizaciones
zen-settings-window-update-version = Versión { $version }
zen-settings-window-update-check = Buscar actualizaciones…
zen-settings-window-update-history = Historial de actualizaciones
zen-settings-window-update-history-button = Mostrar…

## Appearance

zen-settings-window-layout-header = Disposición
zen-settings-window-layout = Disposición de la barra de herramientas
zen-settings-window-layout-single = Barra de herramientas única
zen-settings-window-layout-multiple = Varias barras de herramientas
zen-settings-window-layout-collapsed = Barra lateral contraída
zen-settings-window-tabs-right = Mostrar pestañas a la derecha
zen-settings-window-newtab-button = Mostrar el botón de nueva pestaña en la lista de pestañas
zen-settings-window-newtab-button-top = Mantener el botón de nueva pestaña por encima de las pestañas
zen-settings-window-backdrop-header = Ventana
zen-settings-window-backdrop = Fondo de ventana
zen-settings-window-backdrop-description = El material que Windows dibuja detrás de las ventanas de { -brand-short-name }
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica alt
zen-settings-window-backdrop-acrylic = 
    .label = Acrílico

## Tabs

zen-settings-window-tabs-header = Comportamiento
zen-settings-window-tabs-links-in-tabs = Abrir enlaces en pestañas en lugar de ventanas nuevas
zen-settings-window-tabs-switch-to-new = Al abrir enlaces o multimedia en una nueva pestaña, cambiar a ella inmediatamente
zen-settings-window-tabs-app-links-next-to-active = Open links from apps next to your active tab
zen-settings-window-tabs-recently-used-on-close = Go to the most recently used tab when closing a tab
zen-settings-window-tabs-close-on-back = Close a tab when going back with no history
zen-settings-window-tabs-warn-on-close = Preguntar antes de cerrar múltiples pestañas
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Warn before quitting with ⌘Q
        [windows] Warn before quitting with Ctrl+Shift+Q
       *[other] Warn before quitting with Ctrl+Q
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = Cycle through tabs in recently used order
zen-settings-window-tabs-ctrl-tab-ignore-pending = Skip tabs that aren’t loaded
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Skip Essentials
zen-settings-window-pinned-header = Pestañas fijadas
zen-settings-window-pinned-restore = Restore pinned tabs to their pinned page on startup
zen-settings-window-pinned-separate-essentials = Keep separate Essentials for each container
zen-settings-window-spaces-header = Espacios
zen-settings-window-spaces-sync-pinned-only = Only sync pinned tabs between windows
zen-settings-window-spaces-force-container = Switch to the space where a container is set as default when opening container tabs
zen-settings-window-spaces-hide-default-container = Hide the container indicator for a space’s default container

## Containers

zen-settings-window-containers-description = Containers keep cookies and logins separate. Drag to reorder them.
zen-settings-window-containers-add = Añadir contenedor…
zen-settings-window-containers-edit = 
    .title = Editar
zen-settings-window-containers-remove = 
    .title = Eliminar
zen-settings-window-containers-remove-title = ¿Eliminar este contenedor?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] Removing this container closes { $count } container tab.
       *[other] Removing this container closes { $count } container tabs.
    }
zen-settings-window-containers-remove-confirm = Eliminar
zen-settings-window-containers-remove-cancel = Cancelar

## Links

zen-settings-window-little-header = Little { -brand-short-name }
zen-settings-window-little-description = Little { -brand-short-name } is a smaller, simpler { -brand-short-name } window, perfect for links from other apps or temporary links you don’t want in the main { -brand-short-name } window.
zen-settings-window-little-global-shortcut = Open Little { -brand-short-name } with its shortcut from any app
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Open Little { -brand-short-name } when I press { $shortcut } in any app
zen-settings-window-little-external-links = Links from other apps open in Little { -brand-short-name }
zen-settings-window-glance-header = Glance
zen-settings-window-glance-description = Glance opens a link in a preview on top of the current tab. It’s perfect for quick lookups.
zen-settings-window-glance-trigger = Open Glance when clicking on links with { $shortcut } held
zen-settings-window-glance-external-links = Open Glance when clicking on links to other sites
zen-settings-window-glance-external-links-note = This only affects Essentials and pinned tabs
zen-settings-window-space-routing = Choose where links open inside { -brand-short-name }.
zen-settings-window-space-routing-button = Space Routing…

## Search

zen-settings-window-search-engine = Motor de búsqueda predeterminado
zen-settings-window-search-suggestions = Mostrar sugerencias de búsqueda
zen-settings-window-search-suggestions-private = Mostrar sugerencias de búsqueda en ventanas privadas
zen-settings-window-search-engines-header = Motores de búsqueda
zen-settings-window-search-engines-description = Escriba la palabra clave de un motor en la barra de direcciones para buscar con él. Desactive un motor para ocultarlo de la búsqueda.
zen-settings-window-search-keyword = 
    .placeholder = Palabra clave
    .aria-label = Palabra clave
zen-settings-window-search-engine-remove = 
    .title = Eliminar
zen-settings-window-search-add = Añadir motor de búsqueda…
zen-settings-window-search-restore = Restablecer valores predeterminados

## Language

zen-settings-window-language = Idioma de { -brand-short-name }
zen-settings-window-language-note = Cambiarlo podría facilitar que los sitios web le rastreen.
zen-settings-window-language-more = 
    .label = Más idiomas…
zen-settings-window-website-languages = Idiomas preferidos para sitios web
zen-settings-window-website-languages-button = Elegir…
zen-settings-window-translations-header = Traducciones
zen-settings-window-translations-enabled = Traducir páginas web
zen-settings-window-translations-offer = Ofrecer traducir páginas en otros idiomas
zen-settings-window-translations-languages = Idiomas que siempre o nunca traducir
zen-settings-window-translations-button = Ajustes de traducción…
zen-settings-window-spelling-header = Corrector ortográfico
zen-settings-window-spellcheck = Revisar la ortografía según escribe
zen-settings-window-dictionaries = Diccionarios
zen-settings-window-dictionaries-download = Descargar diccionarios…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = Type a feature name or shortcut
zen-settings-window-shortcuts-header = Atajos de teclado
zen-settings-window-shortcuts-description = Select a shortcut, then click its keys to record new ones. Press Delete to remove it or Escape to cancel.
zen-settings-window-shortcuts-customized = Sus atajos
zen-settings-window-shortcuts-conflict = 
    .aria-label = When a website uses the same shortcut
zen-settings-window-shortcuts-conflict-both = 
    .label = Usar ambos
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
    .title = Más
zen-settings-window-shortcuts-menu-remove = 
    .label = Eliminar atajo
zen-settings-window-shortcuts-menu-reset-all = 
    .label = Restablecer todos los atajos
zen-settings-window-shortcuts-menu-extensions = 
    .label = Extension Shortcuts…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Press keys…
zen-settings-window-shortcuts-no-window = Open a { -brand-short-name } window to see and change its shortcuts.
zen-settings-window-shortcuts-no-results = No shortcuts match your search.

## Sync

zen-settings-window-sync-signed-out = Take { -brand-short-name } with you
zen-settings-window-sync-signed-out-description = Sign in to sync your spaces, bookmarks, passwords and more across devices.
zen-settings-window-sync-sign-in = Iniciar sesión…
zen-settings-window-sync-account-header = Cuenta
zen-settings-window-sync-manage-account = Manage Account
zen-settings-window-sync-not-verified = This account needs to be verified
zen-settings-window-sync-login-failed = Sign in again to keep syncing
zen-settings-window-sync-sign-in-again = Sign In Again…
zen-settings-window-sync-header = Sincronización
zen-settings-window-sync-settings = Ajustes de sincronización…
zen-settings-window-dialog-done = Hecho
zen-settings-window-dialog-close = 
    .title = Cerrar
    .aria-label = Cerrar
zen-settings-window-sync-off = La sincronización está desactivada
zen-settings-window-sync-turn-on = Activar sincronización…
zen-settings-window-sync-status = Estado
zen-settings-window-sync-status-syncing = Sincronizando…
zen-settings-window-sync-status-never = Not synced yet
zen-settings-window-sync-status-just-now = Updated just now
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Updated { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Sincronizar ahora
zen-settings-window-sync-engine-spaces = Espacios
zen-settings-window-sync-spaces-unpinned = Incluir pestañas no fijadas
zen-settings-window-sync-spaces-unpinned-description = Also sync the regular tabs of each space, not just your pinned tabs and folders.
zen-settings-window-sync-engine-bookmarks = Marcadores
zen-settings-window-sync-engine-history = Historial
zen-settings-window-sync-engine-tabs = Open tabs
zen-settings-window-sync-engine-passwords = Contraseñas
zen-settings-window-sync-engine-addons = Complementos
zen-settings-window-sync-engine-prefs = Ajustes
zen-settings-window-sync-note = Los datos sincronizados están cifrados de extremo a extremo.
zen-settings-window-sync-connect-device = Conectar otro dispositivo…
zen-settings-window-sync-sign-out = Cerrar sesión…
zen-settings-window-sync-more = Más ajustes de sincronización…

## Advanced

zen-settings-window-browsing-header = Browsing
zen-settings-window-smooth-scroll = Usar desplazamiento suave
zen-settings-window-autoscroll = Usar desplazamiento automático
zen-settings-window-caret-browsing = Usar siempre las teclas de cursor para navegar por las páginas
zen-settings-window-find-as-you-type = Buscar texto al empezar a escribir
zen-settings-window-media-header = Multimedia
zen-settings-window-drm = Reproducir contenido controlado por DRM
zen-settings-window-pip-toggle = Show picture-in-picture video controls
zen-settings-window-pip-auto = Enable picture-in-picture when you leave a video tab
zen-settings-window-window-header = Ventana
zen-settings-window-haptic-feedback = Haptic feedback when reordering tabs
zen-settings-window-drag-from-content = Drag the window from the top of the page
zen-settings-window-compact-flash-popup = Briefly show the toolbar when switching tabs in compact mode
zen-settings-window-performance-header = Rendimiento
zen-settings-window-more-settings = Más ajustes…
