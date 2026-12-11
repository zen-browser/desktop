# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Вкладки праворуч
    .accesskey = Р
zen-toolbar-context-compact-mode = 
    .label = Компактний режим
zen-toolbar-context-compact-mode-enable = 
    .label = Увімкнути компактний режим
    .accesskey = Ре
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Приховати бічну панель
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Приховати панель інструментів
zen-toolbar-context-compact-mode-hide-both = 
    .label = Приховувати обидві
    .accesskey = Н
zen-toolbar-context-move-to-folder = 
    .label = Перемістити до теки...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Нова тека
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Вставити та знайти
zen-scroll-to-selected-tab = 
    .tooltiptext = Прогорнути до вибраної вкладки
    .aria-label = Прогорнути до вибраної вкладки
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Розгорнути бічну панель
sidebar-zen-create-new = 
    .label = Створити новий...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Вивантажити й перемкнутися на вкладку
            [few] Вивантажити { $tabCount } вкладки й перемкнутися до першої
           *[other] Вивантажити { $tabCount } вкладок й перемкнутися до першої
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Скинути та закріпити вкладку
            [few] Скинути та закріпити { $tabCount } вкладки
           *[other] Скинути та закріпити { $tabCount } вкладок
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Назад до закріпленої URL-адреси
        [zen-default-pinned-cmd] Відокремити від закріпленої вкладки
       *[other] { $tabSubtitle }
    }
