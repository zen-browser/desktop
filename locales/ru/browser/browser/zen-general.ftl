# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = текущий профиль
unified-extensions-description = Расширения дополняют функционал { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Сбросить важную вкладку
           *[false] Сбросить закрепленную вкладку
        }
    .accesskey = К
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num }/{ $max } мест занято
tab-context-zen-remove-essential = 
    .label = Удалить из важного
    .accesskey = К
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Изменить URL-адрес из важного
           *[false] Изменить закрепленный URL-адрес
        }
    .accesskey = З
tab-context-zen-replace-pinned-url-with-current = 
    .label = Заменить текущим URL-адресом
    .accesskey = С
tab-context-zen-edit-pinned-url = 
    .label = Редактировать…
    .accesskey = У
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Переименовать...
tab-context-zen-edit-icon = 
    .label = Изменить значок...
zen-themes-corrupted = Файл модов { -brand-short-name } повреждён. Тема сброшена к стандартной.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Новая адресная строка активирована, теперь нет необходимости использовать отдельные страницы для новых вкладок.<br/><br/>
    Попробуйте открыть новую вкладку, чтобы увидеть новую адресную строку в действии!
zen-disable = Выключить
pictureinpicture-minimize-btn = 
    .aria-label = Свернуть
    .tooltip = Свернуть
zen-panel-ui-gradient-generator-custom-color = Свой цвет
zen-copy-urls-confirmation =
    { $count ->
        [1] Copied current URL!
       *[other] Copied { $count } URLs!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Copied current URL as Markdown!
       *[other] Copied { $count } URLs as Markdown!
    }
zen-general-cancel-label = 
    .label = Отменить
zen-general-confirm = 
    .label = Подтвердить
zen-pinned-tab-replaced = Адрес закреплённой вкладки заменён на текущий адрес!
zen-pinned-tab-url-edited = Ссылка на закрепленную вкладку обновлена!
zen-pinned-tab-url-invalid = Это не похоже на допустимый URL.
zen-pinned-tab-edit-url-title = Редактировать прикрепленный URL
zen-pinned-tab-edit-url-label = Введите URL на который должна вести эта вкладка:
zen-tabs-renamed = Вкладка успешно переименована!
zen-background-tab-opened-toast = Открыта новая фоновая вкладка!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Пространство успешно переименовано!
zen-split-view-limit-toast = Невозможно добавить больше панелей в раздельный вид!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Компактный режим
    .tooltiptext = Переключить компактный режим

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Узнать больше
zen-close-label = Закрыть
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Найти...
zen-icons-picker-emoji = 
    .label = Эмодзи
zen-icons-picker-svg = 
    .label = Иконки
zen-emojis-picker-search = 
    .placeholder = Поиск эмодзи
urlbar-search-mode-zen_actions = Действия
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Search { $name }
zen-site-search-hint-key = Press Tab
zen-site-search-hint-key-or-space = Press Tab or Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Search { $name } for “{ $query }”
zen-site-data-settings = Настройки
zen-generic-manage = Изменить
zen-generic-more = Ещё
zen-generic-next = Далее
zen-essentials-promo-label = Добавить в важное
zen-essentials-promo-sublabel = Доступ к любимым вкладкам в один клик
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Разрешено
zen-site-data-setting-block = Запрещено
zen-site-data-protections-enabled = Включено
zen-site-data-protections-disabled = Отключено
zen-site-data-security-info-extension = 
    .label = Расширение
zen-site-data-security-info-secure = 
    .label = Безопасно
zen-site-data-security-info-not-secure = 
    .label = Небезопасно
zen-site-data-manage-addons = 
    .label = Управление расширениями
zen-site-data-get-addons = 
    .label = Добавить расширения
zen-site-data-site-settings = 
    .label = Все настройки сайта
zen-site-data-header-share = 
    .tooltiptext = Поделиться страницей
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Режим чтения
zen-site-data-header-screenshot = 
    .tooltiptext = Сделать снимок экрана
zen-site-data-header-bookmark = 
    .tooltiptext = Добавить в закладки
zen-browser-toolbar = 
    .aria-label = Page toolbar
zen-browser-toolbar-url = 
    .tooltiptext = Edit address
zen-browser-toolbar-input = 
    .aria-label = Address
    .placeholder = Enter an address
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Take a screenshot
zen-browser-toolbar-capture = 
    .aria-label = Portrait capture
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Plain background
zen-browser-toolbar-capture-hue = 
    .aria-label = Background color
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Desktop background
zen-browser-toolbar-capture-copy = 
    .label = Capture in Portrait Mode
zen-browser-toolbar-capture-copied-toast = Screenshot copied to the clipboard!
zen-browser-toolbar-menu-copy-url = 
    .label = Copy URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Manage Extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Show Full URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Hide Full URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Open Web Console
zen-browser-toolbar-network = 
    .tooltiptext = Open Network panel
zen-browser-toolbar-inspector = 
    .tooltiptext = Open Inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Site information
zen-browser-toolbar-rearrange = 
    .tooltiptext = Drag to rearrange
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Close Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = Скопировать URL
zen-site-data-setting-site-protection = Защита от отслеживания
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Новый дом для расширений, разрешений и всего остального
zen-site-data-panel-feature-callout-subtitle = Нажмите на значок для доступа к настройкам сайта, параметрам безопасности, расширениям и прочим действиям.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Открыть ссылку в предпросмотре
    .accesskey = П
zen-sidebar-notification-updated-heading = Обновление завершено!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Что нового в { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Примечания к выпуску
zen-sidebar-notification-donate-label = Поддержать { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Поддержать проект
zen-sidebar-notification-restart-safe-mode-label = Что-то пошло не так?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Перезапустить в безопасном режиме
zen-window-sync-migration-dialog-title = Синхронизируйте окна
zen-window-sync-migration-dialog-message = Теперь Zen синхронизирует окна на одном устройстве, поэтому изменения в одном окне будут мгновенно отображаться в других.
zen-window-sync-migration-dialog-learn-more = Узнать больше
zen-window-sync-migration-dialog-accept = Понятно
zen-appmenu-new-blank-window = 
    .label = Новое пустое окно
zen-appmenu-new-little-window = 
    .label = New Little Window
zen-little-window-open-in-space = Open in <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Open in { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Choose a Space
zen-little-window-title = Little Zen
zen-little-window-intro-title = Opened in <i data-l10n-name="name">Little Zen</i>
zen-little-window-intro-description = Click “Open in” to move this page to a full window, or { $shortcut } to close
zen-little-window-shortcut-notice-title = 
    .value = This shortcut opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-description = 
    .value = You can turn it off here, or later in Settings.
zen-little-window-shortcut-notice-turn-off = 
    .label = Turn Off
zen-little-window-shortcut-notice-dismiss = 
    .label = Dismiss
zen-little-window-download-source = 
    .value = From { $host }
