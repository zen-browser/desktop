# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = aktualny profil
unified-extensions-description = Rozszerzenia są używane, aby zapewnić dodatkową funkcjonalność w { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Zresetuj niezbędną kartę
           *[false] Zresetuj przypiętą kartę
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Niezbędne
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Usuń z niezbędnych
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Edytuj adres URL niezbędnej karty
           *[false] Edytuj adres URL przypiętej karty
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Zastąp bieżącym adresem URL
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Edytuj…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Po zresetowaniu niezbędna karta wróci do tej strony.
           *[false] Po zresetowaniu karta wróci do tej strony.
        }
tab-context-zen-edit-title = 
    .label = Zmień nazwę...
tab-context-zen-edit-icon = 
    .label = Zmień ikonę...
zen-themes-corrupted = Twój plik modyfikacji { -brand-short-name } jest uszkodzony. Przywrócono domyślny motyw.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Włączono nowy pasek adresu URL, dzięki czemu nie ma już potrzeby korzystania ze strony nowej karty.<br/><br/>
    Spróbuj otworzyć nową kartę, aby zobaczyć, jak działa nowy pasek adresu URL!
zen-disable = Deaktywuj
pictureinpicture-minimize-btn = 
    .aria-label = Zminimalizuj
    .tooltip = Zminimalizuj
zen-panel-ui-gradient-generator-custom-color = Niestandardowy kolor
zen-copy-urls-confirmation =
    { $count ->
        [1] Skopiowano bieżący adres URL!
        [few] Skopiowano { $count } adresy URL!
       *[many] Skopiowano { $count } adresów URL!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Skopiowano bieżący adres URL jako Markdown!
        [few] Skopiowano { $count } adresy URL jako Markdown!
       *[many] Skopiowano { $count } adresów URL jako Markdown!
    }
zen-general-cancel-label = 
    .label = Anuluj
zen-general-confirm = 
    .label = Potwierdź
zen-pinned-tab-replaced = URL przypiętej karty został zastąpiony bieżącym adresem!
zen-pinned-tab-url-edited = Adres URL przypiętej karty został zaktualizowany!
zen-pinned-tab-url-invalid = To nie wygląda na prawidłowy adres URL.
zen-pinned-tab-edit-url-title = Edytuj adres URL przypiętej karty
zen-pinned-tab-edit-url-label = Wprowadź adres URL, do którego ma prowadzić ta przypięta karta:
zen-tabs-renamed = Nazwa karty została pomyślnie zmieniona!
zen-background-tab-opened-toast = Nowa karta została otworzona w tle!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Zmieniono nazwę przestrzeni!
zen-split-view-limit-toast = Nie można dodać kolejnych paneli do widoku podzielonego!
zen-shortcut-blocked-toast = Naciśnij ponownie <span>{ $shortcut }</span>: { $action }
zen-shortcut-blocked-toast-default-action = użyj w { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Pasek boczny ukryty! Użyj <span>{ $shortcut }</span>, aby przywrócić pasek boczny.
zen-toggle-compact-mode-button = 
    .label = Tryb kompaktowy
    .tooltiptext = Przełącz tryb kompaktowy

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Dowiedz się więcej
zen-close-label = Zamknij
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Szukaj...
zen-icons-picker-emoji = 
    .label = Emoji
zen-icons-picker-svg = 
    .label = Ikony
zen-emojis-picker-search = 
    .placeholder = Szukaj emoji
urlbar-search-mode-zen_actions = Akcje
urlbar-search-mode-workspaces = Przestrzenie
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Wyszukaj { $name}
zen-site-search-hint-key = Naciśnij Tab
zen-site-search-hint-key-or-space = Naciśnij Tab lub Spację
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = { $name }: szukaj “{ $query }”
zen-site-data-settings = Ustawienia
zen-generic-manage = Zarządzaj
zen-generic-more = Więcej
zen-generic-next = Następne
zen-essentials-promo-label = Dodaj do niezbędnych
zen-essentials-promo-sublabel = Utrzymuj swoje ulubione karty w zasięgu myszki
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Dozwolone
zen-site-data-setting-block = Zablokowane
zen-site-data-protections-enabled = Włączone
zen-site-data-protections-disabled = Wyłączone
zen-site-data-security-info-extension = 
    .label = Rozszerzenie
zen-site-data-security-info-secure = 
    .label = Zabezpieczone
zen-site-data-security-info-not-secure = 
    .label = Niezabezpieczone
zen-site-data-manage-addons = 
    .label = Zarządzaj rozszerzeniami
zen-site-data-get-addons = 
    .label = Dodaj rozszerzenia
zen-site-data-site-settings = 
    .label = Wszystkie ustawienia strony
zen-site-data-header-share = 
    .tooltiptext = Udostępnij tę stronę
zen-site-data-header-boost = 
    .tooltiptext = Utwórz Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Przejdź do trybu czytania
zen-site-data-header-screenshot = 
    .tooltiptext = Zrzut ekranu
zen-site-data-header-bookmark = 
    .tooltiptext = Dodaj tę stronę do zakładek
zen-browser-toolbar = 
    .aria-label = Pasek narzędzi strony
zen-browser-toolbar-url = 
    .tooltiptext = Edytuj adres
zen-browser-toolbar-input = 
    .aria-label = Adres
    .placeholder = Wprowadź adres
zen-browser-toolbar-portrait = 
    .tooltiptext = Zrzut w trybie portretowym
zen-browser-toolbar-screenshot = 
    .tooltiptext = Zrób zrzut ekranu
zen-browser-toolbar-capture = 
    .aria-label = Zrzut portretowy
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Jednolite tło
zen-browser-toolbar-capture-hue = 
    .aria-label = Kolor tła
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Tło pulpitu
zen-browser-toolbar-capture-copy = 
    .label = Zrzut w trybie portretowym
zen-browser-toolbar-capture-copied-toast = Zrzut ekranu skopiowany do schowka!
zen-browser-toolbar-menu-copy-url = 
    .label = Kopiuj URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Zarządzaj rozszerzeniami…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Pokaż pełny URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Ukryj pełny URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Otwórz Konsolę Web
zen-browser-toolbar-network = 
    .tooltiptext = Otwórz panel sieci
zen-browser-toolbar-inspector = 
    .tooltiptext = Otwórz Inspektor
zen-browser-toolbar-site-info = 
    .tooltiptext = Informacja o stronie
zen-browser-toolbar-rearrange = 
    .tooltiptext = Przeciągnij, aby zmienić kolejność
zen-browser-toolbar-layout = 
    .tooltiptext = Układ widoku podzielonego
zen-browser-toolbar-unsplit = 
    .tooltiptext = Zamknij kartę
zen-urlbar-copy-url-button = 
    .tooltiptext = Kopiuj URL
zen-site-data-setting-site-protection = Ochrona przed śledzeniem
zen-site-data-setting-developer-mode = Tryb programisty

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Nowy dom dla dodatków, uprawnień i więcej
zen-site-data-panel-feature-callout-subtitle = Kliknij ikonę, aby zarządzać ustawieniami witryny, wyświetlać informacje o zabezpieczeniach, uzyskiwać dostęp do rozszerzeń i wykonywać akcje.
zen-developer-mode-callout-title = Tryb deweloperski jest włączony dla tej strony
zen-developer-mode-callout-subtitle = W lokalnych stronach dostępny jest ten pasek narzędzi. Można go wyłączyć dla dowolnej strony z panelu informacji o stronie.
zen-developer-mode-callout-disable = Wyłącz dla tej strony
zen-developer-mode-callout-keep = Zostaw włączony
zen-open-link-in-glance = 
    .label = Otwórz link w szybkim podglądzie
    .accesskey = G
zen-sidebar-notification-updated-heading = Aktualizacja ukończona!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Co nowego w { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Zobacz informacje o aktualizacji
zen-sidebar-notification-donate-label = Wesprzyj { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Wesprzyj projekt
zen-sidebar-notification-restart-safe-mode-label = Coś się zepsuło?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Zrestartuj w trybie bezpiecznym
zen-window-sync-migration-dialog-title = Utrzymuj synchronizację okien
zen-window-sync-migration-dialog-message = Zen synchronizuje teraz okna na tym samym urządzeniu, dzięki czemu zmiany wprowadzone w jednym oknie są natychmiast odzwierciedlane w pozostałych.
zen-window-sync-migration-dialog-learn-more = Dowiedz się więcej
zen-window-sync-migration-dialog-accept = Rozumiem
zen-appmenu-new-blank-window = 
    .label = Nowe puste okno
zen-appmenu-new-little-window = 
    .label = Nowe małe okno
zen-little-window-open-in-space = Otwórz w <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Otwórz w { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Wybierz przestrzeń
zen-little-window-title = Mały Zen
zen-little-window-intro-title = Otwarto w <i data-l10n-name="name">Małym Zenie</i>
zen-little-window-intro-description = Kliknij „Otwórz w”, aby przenieść tę stronę do pełnego okna, lub { $shortcut }, aby zamknąć
zen-little-window-shortcut-notice-title = 
    .value = Ten skrót otwiera Mały { -brand-short-name } z dowolnej aplikacji.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } otwiera Mały { -brand-short-name } z dowolnej aplikacji.
zen-little-window-shortcut-notice-description = 
    .value = Możesz to wyłączyć tutaj, lub później w ustawieniach.
zen-little-window-shortcut-notice-turn-off = 
    .label = Wyłącz
zen-little-window-shortcut-notice-dismiss = 
    .label = Odrzuć
zen-little-window-download-source = 
    .value = Z { $host }
