# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = perfil actual
unified-extensions-description = Les extensions aporten funcionalitats addicionals a { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Restableix la pestanya essencial
           *[false] Restableix la pestanya fixada
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essencials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Elimina dels essencials
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Edita l'URL essencial
           *[false] Edita l'URL fixada
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Substitueix amb l'URL actual
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Edita…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Restablir els essencials us porta de tornada a aquesta pàgina.
           *[false] Restablir la pestanya la retorna a aquesta pàgina.
        }
tab-context-zen-edit-title = 
    .label = Canvia l'etiqueta...
tab-context-zen-edit-icon = 
    .label = Canvia la icona...
zen-themes-corrupted = El vostre fitxer de modificacions { -brand-short-name } està malmès. S'ha restablert al tema per defecte.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    La nova barra d'URL s'ha activat, eliminant la necessitat de noves pàgines de pestanya.<br/><br/>
    Proveu d'obrir una pestanya nova per veure la nova barra d'URL en acció!
zen-disable = Deshabilita
pictureinpicture-minimize-btn = 
    .aria-label = Minimitza
    .tooltip = Minimitza
zen-panel-ui-gradient-generator-custom-color = Color personalitzat
zen-copy-urls-confirmation =
    { $count ->
        [1] S'ha copiat l'URL actual!
       *[other] S'han copiat { $count } URL!!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] S'ha copiat l'URL actual en format Markdown!
       *[other] S'han copiat { $count } URL en format Markdown!
    }
zen-general-cancel-label = 
    .label = Cancel·la
zen-general-confirm = 
    .label = Confirma
zen-pinned-tab-replaced = L'URL de la pestanya fixada s'ha substituït per l'URL actual.
zen-pinned-tab-url-edited = L'URL de la pestanya fixada s'ha actualitzat!
zen-pinned-tab-url-invalid = Això no sembla una URL vàlida.
zen-pinned-tab-edit-url-title = Edita l'URL fixada
zen-pinned-tab-edit-url-label = Introduïu l'URL a la qual ha d'apuntar aquesta pestanya fixada:
zen-tabs-renamed = S'ha canviat el nom de la pestanya correctament
zen-background-tab-opened-toast = S'ha obert una nova pestanya de fons
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = S'ha canviat el nom de l'espai de treball correctament
zen-split-view-limit-toast = No es poden afegir més panells a la vista dividida!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> de nou a { $action }
zen-shortcut-blocked-toast-default-action = utilitza-ho al { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Barra lateral oculta! Utilitzeu <span>{ $shortcut }</span> per tornar-la a mostrar.
zen-toggle-compact-mode-button = 
    .label = Mode compacte
    .tooltiptext = Commuta el mode compacte

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Més informació
zen-close-label = Tanca
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Cerca...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Icones
zen-emojis-picker-search = 
    .placeholder = Cerca emojis
urlbar-search-mode-zen_actions = Accions
urlbar-search-mode-workspaces = Espais
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Cerca { $name }
zen-site-search-hint-key = Premeu tabulador
zen-site-search-hint-key-or-space = Premeu tabulador o espai
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Cerca «{ $query }» a { $name }
zen-site-data-settings = Configuració
zen-generic-manage = Gestiona
zen-generic-more = Més
zen-generic-next = Següent
zen-essentials-promo-label = Afegeix als essencials
zen-essentials-promo-sublabel = Mantingueu les vostres pestanyes preferides a només un clic de distància
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Permès
zen-site-data-setting-block = Bloquejat
zen-site-data-protections-enabled = Habilitat
zen-site-data-protections-disabled = Deshabilitat
zen-site-data-security-info-extension = 
    .label = Extensió
zen-site-data-security-info-secure = 
    .label = Segur
zen-site-data-security-info-not-secure = 
    .label = No és segur
zen-site-data-manage-addons = 
    .label = Gestiona les extensions
zen-site-data-get-addons = 
    .label = Afegeix extensions
zen-site-data-site-settings = 
    .label = Totes les configuracions del lloc
zen-site-data-header-share = 
    .tooltiptext = Comparteix aquesta pàgina
zen-site-data-header-boost = 
    .tooltiptext = Creu una millora
zen-site-data-header-reader-mode = 
    .tooltiptext = Accedeix al mode lectura
zen-site-data-header-screenshot = 
    .tooltiptext = Fes una captura de pantalla
zen-site-data-header-bookmark = 
    .tooltiptext = Afegeix la pàgina a les adreces d'interès
zen-browser-toolbar = 
    .aria-label = Barra d'eines de la pàgina
zen-browser-toolbar-url = 
    .tooltiptext = Edita l'adreça
zen-browser-toolbar-input = 
    .aria-label = Adreça
    .placeholder = Introduïu una adreça
zen-browser-toolbar-portrait = 
    .tooltiptext = Captura en mode vertical
zen-browser-toolbar-screenshot = 
    .tooltiptext = Fes una captura de pantalla
zen-browser-toolbar-capture = 
    .aria-label = Captura vertical
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Fons llis
zen-browser-toolbar-capture-hue = 
    .aria-label = Color de fons
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Fons de l'escriptori
zen-browser-toolbar-capture-copy = 
    .label = Captura en mode vertical
zen-browser-toolbar-capture-copied-toast = Captura de pantalla copiada al porta-retalls!
zen-browser-toolbar-menu-copy-url = 
    .label = Copia l'URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Gestiona les extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Mostra l'URL complet
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Amaga l'URL complet
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Obre la consola web
zen-browser-toolbar-network = 
    .tooltiptext = Obre el panell de xarxa
zen-browser-toolbar-inspector = 
    .tooltiptext = Obre l'inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Informació del lloc
zen-browser-toolbar-rearrange = 
    .tooltiptext = Arrossegueu per reordenar
zen-browser-toolbar-layout = 
    .tooltiptext = Disposició de vista dividida
zen-browser-toolbar-unsplit = 
    .tooltiptext = Tanca la pestanya
zen-urlbar-copy-url-button = 
    .tooltiptext = Copia l'URL
zen-site-data-setting-site-protection = Protecció contra el seguiment
zen-site-data-setting-developer-mode = Mode de desenvolupador

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Una nova ubicació per a les extenions, permisos i molt més
zen-site-data-panel-feature-callout-subtitle = Feu clic a la icona per gestionar la configuració del lloc, veure la informació de seguretat, accedir a les extensions i dur a terme accions habituals.
zen-developer-mode-callout-title = El mode de desenvolupador està activat per a aquest lloc
zen-developer-mode-callout-subtitle = Els llocs locals disposen d'aquesta barra d'eines. Podeu desactivar-la per a qualsevol lloc des del seu tauler d'informació del lloc.
zen-developer-mode-callout-disable = Desactiva per a aquest lloc
zen-developer-mode-callout-keep = Mantén-ho activat
zen-open-link-in-glance = 
    .label = Obre l'enllaç en un cop d'ull
    .accesskey = G
zen-sidebar-notification-updated-heading = Actualització completada!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Novetats a { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Mostra les notes de la versió
zen-sidebar-notification-donate-label = Ajudeu-nos { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Feu una donació al projecte
zen-sidebar-notification-restart-safe-mode-label = Alguna cosa no funciona?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Reinici en mode segur
zen-window-sync-migration-dialog-title = Mantingueu les finestres sincronitzades
zen-window-sync-migration-dialog-message = El Zen ara sincronitza les finestres del mateix dispositiu, de manera que els canvis en una finestra es reflecteixen a les altres a l'instant.
zen-window-sync-migration-dialog-learn-more = Més informació
zen-window-sync-migration-dialog-accept = D'acord
zen-appmenu-new-blank-window = 
    .label = Nova finestra en blanc
zen-appmenu-new-little-window = 
    .label = Mini finestra nova
zen-little-window-open-in-space = Obre al <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Obre al { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Trieu un espai
zen-little-window-title = Mini Zen
zen-little-window-intro-title = S'ha obert al <i data-l10n-name="name">Mini Zen</i>
zen-little-window-intro-description = Feu clic a «Obre al» per moure aquesta pàgina a una finestra completa, o a { $shortcut } per tancar-la
zen-little-window-shortcut-notice-title = 
    .value = Aquesta drecera obre el Mini { -brand-short-name } des de qualsevol aplicació.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } obre el Mini { -brand-short-name } des de qualsevol aplicació.
zen-little-window-shortcut-notice-description = 
    .value = Podeu desactivar-ho aquí, o més endavant a la configuració.
zen-little-window-shortcut-notice-turn-off = 
    .label = Desactiva
zen-little-window-shortcut-notice-dismiss = 
    .label = Descarta
zen-little-window-download-source = 
    .value = De { $host }
