# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Panely napravo
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Kompaktní režim
zen-toolbar-context-compact-mode-enable = 
    .label = Povolit kompaktní režim
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Skrýt boční panel
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Skrýt panel nástrojů
zen-toolbar-context-compact-mode-hide-both = 
    .label = Skrýt obojí
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Přesunout do složky...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Nová složka
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Zvětšit boční panel
sidebar-zen-create-new = 
    .label = Vytvořit nový...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Uspat a přepnout na panel
            [few] Uspat { $tabCount } panely a přepnout na první
           *[other] Uspat { $tabCount } panelů a přepnout na první
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Resetovat a připnout kartu
            [few] Resetovat a připnout { $tabCount } panely
           *[other] Resetovat a připnout { $tabCount } panelů
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Back to pinned url
        [zen-default-pinned-cmd] Separate from pinned tab
       *[other] { $tabSubtitle }
    }
