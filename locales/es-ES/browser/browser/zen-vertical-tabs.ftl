# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Pestañas a la derecha
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Modo compacto
zen-toolbar-context-compact-mode-enable = 
    .label = Habilitar modo compacto
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Ocultar barra lateral
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Ocultar barra de herramientas
zen-toolbar-context-compact-mode-hide-both = 
    .label = Ocultar ambas
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Mover a la carpeta...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Nueva carpeta
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Pegar y buscar
zen-scroll-to-selected-tab = 
    .tooltiptext = Desplazar hasta la pestaña seleccionada
    .aria-label = Desplazar hasta la pestaña seleccionada
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Expandir barra lateral
sidebar-zen-create-new = 
    .label = Crear nuevo...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Suspender y cambiar de pestaña
           *[other] Suspender { $tabCount } pestañas y cambiar a la primera
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Restablecer y fijar pestaña
           *[other] Restablecer y fijar { $tabCount } pestañas
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Volver a la URL fijada
        [zen-default-pinned-cmd] Separar de la pestaña fijada
       *[other] { $tabSubtitle }
    }
