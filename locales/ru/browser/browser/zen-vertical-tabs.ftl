# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Вкладки справа
    .accesskey = Р
zen-toolbar-context-compact-mode = 
    .label = Компактный вид
zen-toolbar-context-compact-mode-enable = 
    .label = Включить компактный вид
    .accesskey = В
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Скрыть боковую панель
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Скрыть панель инструментов
zen-toolbar-context-compact-mode-hide-both = 
    .label = Скрыть оба
    .accesskey = Н
zen-toolbar-context-move-to-folder = 
    .label = Переместить в папку...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Новая папка
    .accesskey = Т
zen-tabs-newtab-paste-and-search = 
    .label = Paste & Search
zen-scroll-to-selected-tab = 
    .tooltiptext = Scroll to the selected tab
    .aria-label = Scroll to the selected tab
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Развернуть боковую панель
sidebar-zen-create-new = 
    .label = Создать новый...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Выгрузить и переключиться на вкладку
           *[other] Выгрузить { $tabCount } вкладки(-ок) и переключиться на первую
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Сбросить и закрепить вкладку
           *[other] Сбросить и закрепить { $tabCount } вкладки(-ок)
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Назад к закрепленному адресу
        [zen-default-pinned-cmd] Отделить от закреплённой вкладки
       *[other] { $tabSubtitle }
    }
