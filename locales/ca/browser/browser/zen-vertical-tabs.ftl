# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Pestanyes a la dreta
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Mode compacte
zen-toolbar-context-compact-mode-enable = 
    .label = Habilita el mode compacte
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Amaga la barra lateral
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Amaga la barra d'eines
zen-toolbar-context-compact-mode-hide-both = 
    .label = Amaga les dues
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Mou a la carpeta...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Carpeta nova
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Enganxa i cerca
zen-scroll-to-selected-tab = 
    .tooltiptext = Desplaceu-vos fins a la pestanya seleccionada
    .aria-label = Desplaceu-vos fins a la pestanya seleccionada
zen-scroll-to-selected-tab-label = 
    .value = Desplaçar-se a la pestanya
sidebar-zen-expand = 
    .label = Expandeix la barra lateral
sidebar-zen-create-new = 
    .label = Crea una nova...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Hiberna i canvia a la pestanya
           *[other] Hiberna { $tabCount } pestanyes i canvia a la primera
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Restableix i fixa la pestanya
           *[other] Restableix i fixa les { $tabCount } pestanyes
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Torna a l'URL fixat
        [zen-default-pinned-cmd] Separa de la pestanya fixada
       *[other] { $tabSubtitle }
    }
