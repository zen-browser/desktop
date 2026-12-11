# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Faner til høyre
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Kompaktmodus
zen-toolbar-context-compact-mode-enable = 
    .label = Aktiver kompaktmodus
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Skjul sidepanelet
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Skjul verktøylinjen
zen-toolbar-context-compact-mode-hide-both = 
    .label = Skjul begge
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Flytt til mappe...
    .accesskey = Flytt
zen-toolbar-context-new-folder = 
    .label = Ny mappe
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Utvid sidepanelet
sidebar-zen-create-new = 
    .label = Opprett ny...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Avlast og bytt til fane
           *[other] Avlast { $tabCount } faner og bytt til den første
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Tilbakestill og fest fane
           *[other] Tilbakestill og fest { $tabCount } faner
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Tilbake til festet nettadresse
        [zen-default-pinned-cmd] Separer fra festet nettadresse
       *[other] { $tabSubtitle }
    }
