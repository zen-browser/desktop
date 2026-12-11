# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Tabs rechts anzeigen
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Kompaktmodus
zen-toolbar-context-compact-mode-enable = 
    .label = Kompaktmodus einschalten
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Nur Seitenleiste ausblenden
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Nur Symbolleiste ausblenden
zen-toolbar-context-compact-mode-hide-both = 
    .label = Beides ausblenden
    .accesskey = B
zen-toolbar-context-move-to-folder = 
    .label = In Ordner verschieben...
    .accesskey = O
zen-toolbar-context-new-folder = 
    .label = Neuer Ordner
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Einfügen und suchen
zen-scroll-to-selected-tab = 
    .tooltiptext = Zum ausgewählten Tab scrollen
    .aria-label = Zum ausgewählten Tab scrollen
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Seitenleiste ausklappen
sidebar-zen-create-new = 
    .label = Neu erstellen...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Tab entladen und wechseln
           *[other] { $tabCount } Tabs entladen und zum ersten wechseln
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Tab zurücksetzen und anheften
           *[other] { $tabCount } Tabs zurücksetzen und anheften
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Zurück zur angehefteten URL
        [zen-default-pinned-cmd] Vom angehefteten Tab lösen
       *[other] { $tabSubtitle }
    }
