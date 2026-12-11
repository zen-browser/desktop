# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = แท็บทางด้านขวา
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = โหมดกะทัดรัด
zen-toolbar-context-compact-mode-enable = 
    .label = เปิดใช้โหมดกะทัดรัด
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = ซ่อนแถบด้านข้าง
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = ซ่อนแถบเครื่องมือ
zen-toolbar-context-compact-mode-hide-both = 
    .label = ซ่อนทั้งคู่
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = Move to Folder...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = สร้างโฟลเดอร์ใหม่
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = ขยายแถบด้านข้าง
sidebar-zen-create-new = 
    .label = สร้างใหม่...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Unload and switch to tab
           *[other] Unload { $tabCount } tabs and switch to the first
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Reset and pin tab
           *[other] Reset and pin { $tabCount } tabs
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Back to pinned url
        [zen-default-pinned-cmd] Separate from pinned tab
       *[other] { $tabSubtitle }
    }
