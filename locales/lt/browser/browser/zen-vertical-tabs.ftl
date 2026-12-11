# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Kortelės dešinėje
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Kompaktinis režimas
zen-toolbar-context-compact-mode-enable = 
    .label = Įjungti kompaktinį režimą
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Slėpti šoninę juostą
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Slėpti įrankių juostą
zen-toolbar-context-compact-mode-hide-both = 
    .label = Slėpti abi
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Perkelti į aplanką...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Naujas aplankas
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Išskleisti šoninę juostą
sidebar-zen-create-new = 
    .label = Kurti naują...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Iškelti { $tabCount } kortelę ir perjungti į pirmąją
            [few] Iškelti { $tabCount } korteles ir perjungti į pirmąją
            [many] Iškelti { $tabCount } kortelės ir perjungti į pirmąją
           *[other] Iškelti { $tabCount } kortelių ir perjungti į pirmąją
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Atkurti ir prisegti { $tabCount } kortelę
            [few] Atkurti ir prisegti { $tabCount } korteles
            [many] Atkurti ir prisegti { $tabCount } kortelės
           *[other] Atkurti ir prisegti { $tabCount } kortelių
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Atgal į prisegtą URL
        [zen-default-pinned-cmd] Atskirti nuo prisegtos kortelės
       *[other] { $tabSubtitle }
    }
