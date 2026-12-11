# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Faner til højre
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Kompakt tilstand
zen-toolbar-context-compact-mode-enable = 
    .label = Aktivér kompakt tilstand
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Skjul sidepanel
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Skjul værktøjslinje
zen-toolbar-context-compact-mode-hide-both = 
    .label = Skjul begge
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Move to Folder...
    .accesskey = M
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
    .label = Udvid Sidepanel
sidebar-zen-create-new = 
    .label = Opret ny...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Stop indlæsning og skift til fane
           *[other] Stop indlæsning af { $tabCount } faner og skift til den første
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Nulstil og fastgør fane
           *[other] Nulstil og fastgør { $tabCount } faner
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Tilbage til fastgjort url
        [zen-default-pinned-cmd] Adskil fra fastgjort fane
       *[other] { $tabSubtitle }
    }
