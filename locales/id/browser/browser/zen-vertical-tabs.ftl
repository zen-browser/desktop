# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Tab Di Sisi Kanan
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Mode Ringkas
zen-toolbar-context-compact-mode-enable = 
    .label = Aktifkan Mode Ringkas
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Sembunyikan bilah sisi
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Sembunyikan bilah alat
zen-toolbar-context-compact-mode-hide-both = 
    .label = Sembunyikan keduanya
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Move to Folder...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Folder Baru
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Perluas Bilah Sisi
sidebar-zen-create-new = 
    .label = Buat Baru...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Lepaskan dan pindah ke tab
           *[other] Lepaskan { $tabCount } tab dan pindah ke bawah
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Reset dan sematkan tab
           *[other] Reset dan sematkan { $tabCount } tab
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Kembali ke URL Awal
        [zen-default-pinned-cmd] Pisahkan dari tab tersemat
       *[other] { $tabSubtitle }
    }
