# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Простори
zen-panel-ui-spaces-label = 
    .label = Простори
zen-panel-ui-workspaces-create = 
    .label = Створити простір
zen-panel-ui-folder-create = 
    .label = Створити теку
zen-panel-ui-live-folder-create = 
    .label = Жива тека
zen-panel-ui-new-empty-split = 
    .label = Нове розділення
zen-workspaces-panel-context-delete = 
    .label = Видалити простір
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Змінити назву
zen-workspaces-panel-change-icon = 
    .label = Змінити значок
zen-workspaces-panel-context-default-profile = 
    .label = Встановити профіль
zen-workspaces-panel-unload = 
    .label = Вивантажити простір
zen-workspaces-panel-unload-others = 
    .label = Вивантажити всі інші простори
zen-workspaces-change-theme = 
    .label = Змінити тему
zen-workspaces-panel-context-open = 
    .label = Відкрити робочу область
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Редагувати простір
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Простори
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Додатковий
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Роздільний
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Аналоговий
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Трійковий
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Плавучий
zen-panel-ui-gradient-click-to-add = Клацніть, щоби додати колір
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Натисніть або проведіть, щоб змінити стиль текстури
zen-workspace-creation-name = 
    .placeholder = Назва простору
zen-move-tab-to-workspace-button = 
    .label = Перемістити до...
    .tooltiptext = Перемістити всі вкладки в цьому вікні в простір
zen-workspaces-panel-context-manage = 
    .label = Керування просторами…
zen-workspace-creation-profile = Профіль
    .tooltiptext = Профілі використовуються для розділення файлів cookie і даних сайту між просторами.
zen-workspace-creation-header = Створити простір
zen-workspace-creation-label = Простори використовуються для організації ваших вкладок та сеансів.
zen-workspace-default-profile = Типово
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Видалити простір?
zen-workspaces-delete-workspace-body = Упевнені, що хочете видалити { $name }? Цю дію неможливо скасувати.
zen-workspaces-remote-delete-title = Видалити синхронізований простір?
zen-workspaces-remote-delete-body = { $name } було видалено на іншому пристрої. Видалити його і тут? Якщо ви його залишите, він відновиться на інших ваших пристроях.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Вкладки закрито! Скористайтеся <span>{ $shortcut }</span>, аби повернути їх.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Очистити
    .tooltiptext = Закрити всі відкріплені вкладки
zen-panel-ui-workspaces-change-forward = 
    .label = Наступний простір
zen-panel-ui-workspaces-change-back = 
    .label = Попередній простір

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Заблокувати простір
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Приховує цей простір, доки ви не підтвердите, що це ви
zen-space-lock-toggle = 
    .label = Заблокувати цей простір
zen-space-lock-now = 
    .label = Заблокувати зараз
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Щоб розблокувати заблоковані простори, введіть дані для входу у Windows, щоб підтвердити, що це ви.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = відкрийте замкнені простори
