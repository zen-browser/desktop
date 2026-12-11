# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Καρτέλες στα δεξιά
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Συμπαγής λειτουργία
zen-toolbar-context-compact-mode-enable = 
    .label = Ενεργοποίηση συμπαγούς λειτουργίας
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Απόκρυψη πλαϊνής γραμμής
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Απόκρυψη γραμμής εργαλείων
zen-toolbar-context-compact-mode-hide-both = 
    .label = Απόκρυψη όλων
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Move to Folder...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Δημιουργία Φακέλου
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Επέκταση Πλαϊνής στήλης
sidebar-zen-create-new = 
    .label = Δημιουργία Νέας...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Εκφόρτωση και μετάβαση στην καρτέλα
           *[other] Εκφόρτωση { $tabCount } καρτελών και μετάβαση στην πρώτη
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Επαναφορά και καρφίτσωμα καρτέλας
           *[other] Επαναφορά και καρφίτσωμα { $tabCount } καρτελών
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Πίσω στην καρφιτσωμένη διεύθυνσή
        [zen-default-pinned-cmd] Διαχωρισμός από την καρφιτσωμένη καρτέλα
       *[other] { $tabSubtitle }
    }
