# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = поточний профіль
unified-extensions-description = Розширення використовуються, щоб додати більше функціональних можливостей до { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Скинути основну вкладку
           *[false] Скинути закріплену вкладку
        }
    .accesskey = Р
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } комірок заповнено
tab-context-zen-remove-essential = 
    .label = Вилучити з основних елементів
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Редагувати основну URL-адресу
           *[false] Редагувати закріплену URL-адресу
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Замінити на поточну URL-адресу
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Редагувати…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Змінити мітку...
tab-context-zen-edit-icon = 
    .label = Змінити значок...
zen-themes-corrupted = Ваш файл модифікацій { -brand-short-name } пошкоджено. Вони були скинуті до типової теми.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Увімкнено новий рядок URL-адрес, що усуває потребу в нових сторінках вкладок.<br/><br/>
    Спробуйте відкрити нову вкладку, щоб побачити новий рядок URL-адреси в дії!
zen-disable = Вимкнути
pictureinpicture-minimize-btn = 
    .aria-label = Згорнути
    .tooltip = Згорнути
zen-panel-ui-gradient-generator-custom-color = Власний колір
zen-copy-urls-confirmation =
    { $count ->
        [1] Скопійовано поточну URL-адресу!
        [few] Скопійовано { $count } URL-адреси!
       *[many] Скопійовано { $count } URL-адрес!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Скопійовано URL-адресу як Markdown!
        [few] Скопійовано { $count } URL-адреси як Markdown!
       *[many] Скопійовано { $count } URL-адрес як Markdown!
    }
zen-general-cancel-label = 
    .label = Скасувати
zen-general-confirm = 
    .label = Підтвердити
zen-pinned-tab-replaced = URL-адресу закріпленої вкладки замінено на поточну URL-адресу.
zen-pinned-tab-url-edited = Оновлено URL-адресу закріпленої вкладки!
zen-pinned-tab-url-invalid = Це не схоже на дійсну URL-адресу.
zen-pinned-tab-edit-url-title = Редагувати закріплену URL-адресу
zen-pinned-tab-edit-url-label = Введіть URL-адресу, на яку має посилатися ця закріплена вкладка:
zen-tabs-renamed = Вкладку успішно перейменовано!
zen-background-tab-opened-toast = Відкрито нову фонову вкладку!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Робочий простір успішно перейменовано!
zen-split-view-limit-toast = Неможливо додати більше панелей до розділеного перегляду!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> знову для { $action }
zen-shortcut-blocked-toast-default-action = використовувати це в { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Бічна панель прихована! Щоб знову показати бічну панель, скористайтеся посиланням <span>{ $shortcut }</span>.
zen-toggle-compact-mode-button = 
    .label = Компактний режим
    .tooltiptext = Увімк. / Вимк. компактний режим

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Дізнатися більше
zen-close-label = Закрити
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Пошук...
zen-icons-picker-emoji = 
    .label = Емоджі
zen-icons-picker-svg = 
    .label = Значки
zen-emojis-picker-search = 
    .placeholder = Знайти емоджі
urlbar-search-mode-zen_actions = Дії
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
zen-site-data-settings = Налаштування
zen-generic-manage = Керувати
zen-generic-more = Більше
zen-generic-next = Далі
zen-essentials-promo-label = Додати до необхідного
zen-essentials-promo-sublabel = Тримайте ваші улюблені вкладки на відстані одного клацу
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Дозволено
zen-site-data-setting-block = Заблоковано
zen-site-data-protections-enabled = Увімкнено
zen-site-data-protections-disabled = Вимкнено
zen-site-data-security-info-extension = 
    .label = Розширення
zen-site-data-security-info-secure = 
    .label = Захищено
zen-site-data-security-info-not-secure = 
    .label = Не захищено
zen-site-data-manage-addons = 
    .label = Керування розширеннями
zen-site-data-get-addons = 
    .label = Додати розширення
zen-site-data-site-settings = 
    .label = Усі налаштування сайту
zen-site-data-header-share = 
    .tooltiptext = Поділитися цією сторінкою
zen-site-data-header-boost = 
    .tooltiptext = Створити підсилення
zen-site-data-header-reader-mode = 
    .tooltiptext = Увійти у режим читання
zen-site-data-header-screenshot = 
    .tooltiptext = Зробити знімок екрана
zen-site-data-header-bookmark = 
    .tooltiptext = Додати цю сторінку в закладки
zen-browser-toolbar = 
    .aria-label = Панель інструментів сторінки
zen-browser-toolbar-url = 
    .tooltiptext = Змінити адреси
zen-browser-toolbar-input = 
    .aria-label = Адреси
    .placeholder = Введіть адресу
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Зробити знімок екрана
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
    .tooltiptext = Відкрити вебконсоль
zen-browser-toolbar-network = 
    .tooltiptext = Відкрити мережеву панель
zen-browser-toolbar-inspector = 
    .tooltiptext = Відкрити інспектора
zen-browser-toolbar-site-info = 
    .tooltiptext = Інформація про сайт
zen-browser-toolbar-rearrange = 
    .tooltiptext = Перетягніть, щоб змінити порядок
zen-browser-toolbar-layout = 
    .tooltiptext = Макет із розділеним поданням
zen-browser-toolbar-unsplit = 
    .tooltiptext = Закрити вкладку
zen-urlbar-copy-url-button = 
    .tooltiptext = Копіювати URL-адресу
zen-site-data-setting-site-protection = Захист від відстеження
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Новий дім для доповнень, дозволів тощо
zen-site-data-panel-feature-callout-subtitle = Натисніть значок, щоби керувати налаштуваннями сайту, переглядати інформацію про безпеку, отримувати доступ до розширень і виконувати поширені дії.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Відкрити посилання в передперегляді
    .accesskey = G
zen-sidebar-notification-updated-heading = Оновлення завершено!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Що нового в { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Переглянути примітки до випуску
zen-sidebar-notification-donate-label = Підтримати { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Пожертвуйте на проєкт
zen-sidebar-notification-restart-safe-mode-label = Щось зламалося?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Перезапустити в безпечному режимі
zen-window-sync-migration-dialog-title = Тримати ваші вікна синхронізованими
zen-window-sync-migration-dialog-message = Zen тепер синхронізує вікна на одному пристрої, тому зміни в одному вікні миттєво показуватимуться в інших.
zen-window-sync-migration-dialog-learn-more = Дізнатися більше
zen-window-sync-migration-dialog-accept = Зрозуміло
zen-appmenu-new-blank-window = 
    .label = Нове несинхронізоване вікно
zen-appmenu-new-little-window = 
    .label = Нове маленьке вікно
zen-little-window-open-in-space = Відкрити в <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Відкрити в { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Обрати простір
zen-little-window-title = Малий Zen
zen-little-window-intro-title = Відкрито в <i data-l10n-name="name">Малому Zen</i>
zen-little-window-intro-description = Натисніть «Відкрити в», щоб перемістити цю сторінку в окреме вікно, або натисніть { $shortcut }, щоб закрити її
zen-little-window-shortcut-notice-title = 
    .value = Це скорочення відкриває Малий { -brand-short-name } з будь-якого застосунку.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } відкриває Малий { -brand-short-name } з будь-якого застосунку.
zen-little-window-shortcut-notice-description = 
    .value = Ви можете вимкнути це тут або пізніше в налаштуваннях.
zen-little-window-shortcut-notice-turn-off = 
    .label = Вимкнути
zen-little-window-shortcut-notice-dismiss = 
    .label = Відхилити
zen-little-window-download-source = 
    .value = З { $host }
