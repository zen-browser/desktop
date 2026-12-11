# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = علامات التبويب على اليسار
    .accesskey = ر
zen-toolbar-context-compact-mode = 
    .label = الوضع المدمج
zen-toolbar-context-compact-mode-enable = 
    .label = تمكين الوضع المدمج
    .accesskey = د
zen-toolbar-context-compact-mode-just-tabs = 
    .label = إخفاء الشريط الجانبي
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = إخفاء شريط الأدوات
zen-toolbar-context-compact-mode-hide-both = 
    .label = إخفاء كليهما
    .accesskey = خ
zen-toolbar-context-move-to-folder = 
    .label = Move to Folder...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = مجلّد جديد
    .accesskey = ن
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = توسيع الشريط الجانبي
sidebar-zen-create-new = 
    .label = إنشاء جديد...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] تفريغ والتبديل إلى علامة التبويب
           *[other] تفريغ { $tabCount } علامات التبويب والتبديل إلى الأولى
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] إعادة تعيين علامة التبويب وتثبيتها
           *[other] إعادة تعيين وتثبيت { $tabCount }
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] العودة إلى الرابط المثبت
        [zen-default-pinned-cmd] فصل عن علامة التبويب المثبتة
       *[other] { $tabSubtitle }
    }
