# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Пространства
zen-panel-ui-spaces-label = 
    .label = Пространства
zen-panel-ui-workspaces-create = 
    .label = Создать пространство
zen-panel-ui-folder-create = 
    .label = Создать папку
zen-panel-ui-live-folder-create = 
    .label = Живая папка
zen-panel-ui-new-empty-split = 
    .label = Новая разделённая вкладка
zen-workspaces-panel-context-delete = 
    .label = Удалить пространство
    .accesskey = В
zen-workspaces-panel-change-name = 
    .label = Переименовать
zen-workspaces-panel-change-icon = 
    .label = Изменить значок
zen-workspaces-panel-context-default-profile = 
    .label = Настроить профиль
zen-workspaces-panel-unload = 
    .label = Выгрузить пространство
zen-workspaces-panel-unload-others = 
    .label = Выгрузить все остальные пространства
zen-workspaces-change-theme = 
    .label = Изменить тему
zen-workspaces-panel-context-open = 
    .label = Открыть пространство
    .accesskey = Щ
zen-workspaces-panel-context-edit = 
    .label = Редактировать пространство
    .accesskey = У
zen-bookmark-edit-panel-workspace-selector = 
    .value = Пространства
    .accesskey = Ц
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Комплементарное
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Раздельное
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Аналоговое
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Триада
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Плавающее
zen-panel-ui-gradient-click-to-add = Нажмите, чтобы добавить цвет
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Название пространства
zen-move-tab-to-workspace-button = 
    .label = Переместить в...
    .tooltiptext = Переместить все вкладки в пространство
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Профиль
    .tooltiptext = Профили используются для разделения файлов куки и данных сайта между пространствами.
zen-workspace-creation-header = Создать пространство
zen-workspace-creation-label = Пространства используются для организации ваших вкладок и сеансов.
zen-workspace-default-profile = По умолчанию
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Удалить пространство?
zen-workspaces-delete-workspace-body = Вы уверены, что хотите удалить { $name }? Это действие необратимо.
zen-workspaces-remote-delete-title = Удалить синхронизированное пространство?
zen-workspaces-remote-delete-body = { $name } был удалён на другом устройстве. Удалить его здесь тоже? Сохранение восстановит его на других ваших устройствах.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Вкладки закрыты! Нажмите <span>{ $shortcut }</span> для отмены.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Очистить
    .tooltiptext = Закрыть все не закреплённые вкладки
zen-panel-ui-workspaces-change-forward = 
    .label = Следующее пространство
zen-panel-ui-workspaces-change-back = 
    .label = Предыдущее пространство

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Lock Space
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Hides this space until you confirm it’s you
zen-space-lock-toggle = 
    .label = Lock This Space
zen-space-lock-now = 
    .label = Lock Now
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = To unlock your locked spaces, enter your Windows sign-in details to confirm it’s you.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = unlock your locked spaces
