# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Välilehdet oikealla puolella
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Kompakti tila
zen-toolbar-context-compact-mode-enable = 
    .label = Ota kompakti tila käyttöön
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Piilota sivupalkki
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Piilota työkalupalkki
zen-toolbar-context-compact-mode-hide-both = 
    .label = Piilota molemmat
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Move to Folder...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Uusi kansio
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Laajenna sivupalkkia
sidebar-zen-create-new = 
    .label = Luo uusi...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Pura ja vaihda välilehteen
           *[other] Pura { $tabCount } välilehdet ja vaihda ensimmäiseen
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Nollaa ja kiinnitä välilehti
           *[other] Nollaa ja kiinnitä { $tabCount } välilehdet
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Back to pinned url
        [zen-default-pinned-cmd] Separate from pinned tab
       *[other] { $tabSubtitle }
    }
