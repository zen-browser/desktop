# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = perfil actual
unified-extensions-description = Las extensiones se utilizan para agregar más funcionalidades a { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Restablecer pestaña esencial
           *[false] Restablecer pestaña fijada
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Esenciales
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } huecos llenos
tab-context-zen-remove-essential = 
    .label = Quitar de esenciales
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Editar URL esencial
           *[false] Editar URL fijada
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Reemplazar con la URL actual
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Editar…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Al restablecer el esencial, lo devuelve a esta página.
           *[false] Al restablecer la pestaña, la devuelve a esta página.
        }
tab-context-zen-edit-title = 
    .label = Cambiar etiqueta...
tab-context-zen-edit-icon = 
    .label = Cambiar icono...
zen-themes-corrupted = Su archivo de mods de { -brand-short-name } está dañado. Se ha restablecido el tema por defecto.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Se ha habilitado la nueva barra de direcciones, eliminando la necesidad de la página de nueva pestaña.<br/><br/>
    ¡Pruebe a abrir una nueva pestaña para ver la nueva barra de direcciones en acción!
zen-disable = Deshabilitar
pictureinpicture-minimize-btn = 
    .aria-label = Minimizar
    .tooltip = Minimizar
zen-panel-ui-gradient-generator-custom-color = Color personalizado
zen-copy-urls-confirmation =
    { $count ->
        [1] ¡Se ha copiado la URL actual!
       *[other] ¡Se han copiado { $count } URL!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] ¡Se ha copiado la URL actual en formato Markdown!
       *[other] ¡Se han copiado { $count } URL en formato Markdown!
    }
zen-general-cancel-label = 
    .label = Cancelar
zen-general-confirm = 
    .label = Confirmar
zen-pinned-tab-replaced = La URL de la pestaña fijada se ha reemplazado por la URL actual.
zen-pinned-tab-url-edited = ¡La URL de la pestaña fijada ha sido actualizada!
zen-pinned-tab-url-invalid = Eso no parece una URL válida.
zen-pinned-tab-edit-url-title = Editar URL fijada
zen-pinned-tab-edit-url-label = Introduzca la URL a la que debe apuntar esta pestaña fijada:
zen-tabs-renamed = ¡La pestaña se ha renombrado con éxito!
zen-background-tab-opened-toast = ¡Nueva pestaña abierta en segundo plano!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = ¡El espacio de trabajo ha sido renombrado con éxito!
zen-split-view-limit-toast = ¡No se pueden añadir más paneles a la vista dividida!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> de nuevo a { $action }
zen-shortcut-blocked-toast-default-action = usarlo en { -brand-short-name }
zen-sidebar-drag-collapsed-toast = ¡Barra lateral oculta! Use <span>{ $shortcut }</span> para volver a mostrar la barra lateral.
zen-toggle-compact-mode-button = 
    .label = Modo compacto
    .tooltiptext = Alternar modo compacto

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Más información
zen-close-label = Cerrar
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Buscar...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Iconos
zen-emojis-picker-search = 
    .placeholder = Buscar emojis
urlbar-search-mode-zen_actions = Acciones
urlbar-search-mode-workspaces = Espacios
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Búsqueda de { $name }
zen-site-search-hint-key = Pulsar Tab
zen-site-search-hint-key-or-space = Pulsar Tab o Espacio
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Buscar “{ $query }” en { $name }
zen-site-data-settings = Ajustes
zen-generic-manage = Gestionar
zen-generic-more = Más
zen-generic-next = Siguiente
zen-essentials-promo-label = Añadir a esenciales
zen-essentials-promo-sublabel = Mantenga sus pestañas favoritas a solo un clic de distancia
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Permitido
zen-site-data-setting-block = Bloqueado
zen-site-data-protections-enabled = Activada
zen-site-data-protections-disabled = Desactivada
zen-site-data-security-info-extension = 
    .label = Extensión
zen-site-data-security-info-secure = 
    .label = Seguro
zen-site-data-security-info-not-secure = 
    .label = No seguro
zen-site-data-manage-addons = 
    .label = Gestionar extensiones
zen-site-data-get-addons = 
    .label = Añadir extensión
zen-site-data-site-settings = 
    .label = Todas las configuraciones del sitio
zen-site-data-header-share = 
    .tooltiptext = Compartir esta página
zen-site-data-header-boost = 
    .tooltiptext = Crear un Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Entrar en modo lectura
zen-site-data-header-screenshot = 
    .tooltiptext = Tomar una captura de pantalla
zen-site-data-header-bookmark = 
    .tooltiptext = Añadir esta página a marcadores
zen-browser-toolbar = 
    .aria-label = Barra de herramientas de página
zen-browser-toolbar-url = 
    .tooltiptext = Editar dirección
zen-browser-toolbar-input = 
    .aria-label = Dirección
    .placeholder = Introduzca una dirección
zen-browser-toolbar-portrait = 
    .tooltiptext = Capturar en modo vertical
zen-browser-toolbar-screenshot = 
    .tooltiptext = Tomar una captura de pantalla
zen-browser-toolbar-capture = 
    .aria-label = Captura vertical
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Fondo liso
zen-browser-toolbar-capture-hue = 
    .aria-label = Color de fondo
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Fondo de escritorio
zen-browser-toolbar-capture-copy = 
    .label = Capturar en modo vertical
zen-browser-toolbar-capture-copied-toast = ¡Captura de pantalla copiada al portapapeles!
zen-browser-toolbar-menu-copy-url = 
    .label = Copiar URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Gestionar extensiones…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Mostrar URL completa
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Ocultar URL completa
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Abrir consola web
zen-browser-toolbar-network = 
    .tooltiptext = Abrir panel de red
zen-browser-toolbar-inspector = 
    .tooltiptext = Abrir inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Información del sitio
zen-browser-toolbar-rearrange = 
    .tooltiptext = Arrastrar para reorganizar
zen-browser-toolbar-layout = 
    .tooltiptext = Disposición de vista dividida
zen-browser-toolbar-unsplit = 
    .tooltiptext = Cerrar pestaña
zen-urlbar-copy-url-button = 
    .tooltiptext = Copiar URL
zen-site-data-setting-site-protection = Protección contra el rastreo
zen-site-data-setting-developer-mode = Modo desarrollador

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Un nuevo hogar para complementos, permisos y más
zen-site-data-panel-feature-callout-subtitle = Haga clic en el icono para administrar la configuración del sitio, ver información de seguridad, acceder a extensiones, y realizar acciones comunes.
zen-developer-mode-callout-title = Modo desarrollador activado para este sitio
zen-developer-mode-callout-subtitle = Los sitios locales obtienen esta barra de herramientas. Puede desactivarla para cualquier sitio desde su panel de información del sitio.
zen-developer-mode-callout-disable = Desactivar para este sitio
zen-developer-mode-callout-keep = Mantenerlo activado
zen-open-link-in-glance = 
    .label = Abrir enlace en Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = ¡Actualización completada!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Novedades en { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Ver notas de la versión
zen-sidebar-notification-donate-label = Soporte { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Donar al proyecto
zen-sidebar-notification-restart-safe-mode-label = ¿Algo dejó de funcionar?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Reiniciar en modo seguro
zen-window-sync-migration-dialog-title = Mantenga sus ventanas sincronizadas
zen-window-sync-migration-dialog-message = Ahora Zen sincroniza las ventanas en el mismo dispositivo, por lo que los cambios en una ventana se reflejan en las demás instantáneamente.
zen-window-sync-migration-dialog-learn-more = Más información
zen-window-sync-migration-dialog-accept = Entendido
zen-appmenu-new-blank-window = 
    .label = Nueva ventana en blanco
zen-appmenu-new-little-window = 
    .label = Nueva ventana pequeña
zen-little-window-open-in-space = Abrir en <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Abrir en { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Elija un espacio
zen-little-window-title = Pequeño Zen
zen-little-window-intro-title = Abierto en <i data-l10n-name="name">Pequeño Zen</i>
zen-little-window-intro-description = Haga clic en "Abrir en" para mover esta página a una ventana completa, o { $shortcut } para cerrar
zen-little-window-shortcut-notice-title = 
    .value = Este atajo abre Little { -brand-short-name } desde cualquier aplicación.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } abre Little { -brand-short-name } desde cualquier aplicación.
zen-little-window-shortcut-notice-description = 
    .value = Puede desactivarlo aquí, o más tarde en Ajustes.
zen-little-window-shortcut-notice-turn-off = 
    .label = Desactivar
zen-little-window-shortcut-notice-dismiss = 
    .label = Descartar
zen-little-window-download-source = 
    .value = De { $host }
