# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Schede a destra
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Modalità compatta
zen-toolbar-context-compact-mode-enable = 
    .label = Abilita modalità compatta
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Nascondi barra laterale
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Nascondi barra degli strumenti
zen-toolbar-context-compact-mode-hide-both = 
    .label = Nascondi entrambi
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Sposta nella cartella
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Nuova cartella
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Incolla & Cerca
zen-scroll-to-selected-tab = 
    .tooltiptext = Scorri alla scheda selezionata
    .aria-label = Scorri alla scheda selezionata
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Espandi barra laterale
sidebar-zen-create-new = 
    .label = Crea Nuova
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Scarica e passa alla scheda
           *[other] Scarica le { $tabCount } schede e passa alla prima
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Reimposta e fissa la scheda
           *[other] Reimposta e fissa le { $tabCount } schede
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Torna all'url bloccato
        [zen-default-pinned-cmd] Separa dalla scheda bloccata
       *[other] { $tabSubtitle }
    }
