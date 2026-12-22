# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = Ustawienia
zen-settings-window-restart-note = Zostanie zastosowane po ponownym uruchomieniu { -brand-short-name }

## Sidebar

zen-settings-window-pane-general = Ogólne
zen-settings-window-pane-appearance = Wygląd
zen-settings-window-pane-tabs = Karty
zen-settings-window-pane-integrations = Integracje
zen-settings-window-pane-containers = Kontenery
zen-settings-window-pane-links = Linki
zen-settings-window-pane-search = Wyszukiwanie
zen-settings-window-pane-language = Język
zen-settings-window-pane-shortcuts = Skróty klawiaturowe
zen-settings-window-pane-advanced = Zaawansowane
zen-settings-window-filter = 
    .placeholder = Szukaj
zen-settings-window-filter-results = Wyniki wyszukiwania
zen-settings-window-filter-no-results = Żadne ustawienia nie pasują do Twojego wyszukiwania.
zen-settings-window-filter-more = Szukaj w sekcji „Więcej ustawień”
zen-settings-window-link-privacy = Prywatność i bezpieczeństwo
zen-settings-window-link-passwords = Hasła i autouzupełnianie
zen-settings-window-link-permissions = Uprawnienia
zen-settings-window-link-accessibility = Ułatwienia dostępu
zen-settings-window-link-mods = Modyfikacje
zen-settings-window-link-more = Więcej ustawień
zen-settings-window-link-donate = Wesprzyj
zen-settings-window-link-about = O { -brand-short-name }

## General

zen-settings-window-default-browser = { -brand-short-name } działa najlepiej jako domyślna przeglądarka
zen-settings-window-default-browser-button = Ustaw { -brand-short-name } jako domyślną przeglądarkę
zen-settings-window-startup-header = Uruchamianie
zen-settings-window-launch-on-login = Otwieraj { -brand-short-name } automatycznie po uruchomieniu komputera
zen-settings-window-restore-session = Otwieraj poprzednie okna i karty
zen-settings-window-continue-where-left-off = Kontynuuj od miejsca, w którym skończono
zen-settings-window-check-default-browser = Zawsze sprawdzaj, czy { -brand-short-name } jest domyślną przeglądarką
zen-settings-window-downloads-header = Pobrane
zen-settings-window-download-location = Miejsce pobierania plików
zen-settings-window-download-location-other = 
    .label = Inne…
zen-settings-window-download-location-ask = 
    .label = Pytaj za każdym razem
zen-settings-window-download-location-picker = Wybierz folder pobierania
zen-settings-window-updates-header = Aktualizacje
zen-settings-window-update-version = Wersja { $version }
zen-settings-window-update-check = Sprawdź dostępność aktualizacji…
zen-settings-window-update-history = Historia aktualizacji
zen-settings-window-update-history-button = Pokaż…

## Appearance

zen-settings-window-layout-header = Układ
zen-settings-window-layout = Układ paska narzędzi
zen-settings-window-layout-single = Pojedynczy pasek narzędzi
zen-settings-window-layout-multiple = Wiele pasków narzędzi
zen-settings-window-layout-collapsed = Zwinięty panel boczny
zen-settings-window-tabs-right = Pokazuj karty po prawej
zen-settings-window-newtab-button = Pokazuj przycisk nowej karty na liście kart
zen-settings-window-newtab-button-top = Utrzymuj przycisk nowej karty nad kartami
zen-settings-window-toolbar-tint = Dopasuj kolor pasków narzędzi paneli do strony
zen-settings-window-toolbar-tint-description = W widoku podzielonym pasek narzędzi każdego panelu przyjmuje kolor swojej strony.
zen-settings-window-backdrop-header = Okno
zen-settings-window-backdrop = Tło okna
zen-settings-window-backdrop-description = Materiał, który system Windows wyświetla w tle okien { -brand-short-name }
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = Akryl

## Tabs

zen-settings-window-tabs-header = Zachowanie
zen-settings-window-tabs-links-in-tabs = Otwieraj linki w kartach zamiast nowych okien
zen-settings-window-tabs-switch-to-new = Podczas otwierania linków lub mediów w nowej karcie przełączaj na nią natychmiast
zen-settings-window-tabs-app-links-next-to-active = Otwieraj linki z aplikacji obok aktywnej karty
zen-settings-window-tabs-recently-used-on-close = Przechodź do ostatnio używanej karty podczas zamykania karty
zen-settings-window-tabs-close-on-back = Zamykaj kartę, gdy nie można już cofnąć się do poprzedniej strony
zen-settings-window-tabs-warn-on-close = Pytaj przed zamknięciem wielu kart
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Ostrzegaj przed zamknięciem za pomocą ⌘Q
        [windows] Ostrzegaj przed zamknięciem za pomocą Ctrl+Shift+Q
       *[other] Ostrzegaj przed zamknięciem za pomocą Ctrl+Q
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = Przełączaj karty w kolejności ostatniego użycia
zen-settings-window-tabs-ctrl-tab-ignore-pending = Pomijaj karty, które nie są załadowane
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Pomijaj niezbędne karty
zen-settings-window-pinned-header = Przypięte karty
zen-settings-window-pinned-restore = Przywracaj przypięte karty do ich przypiętych stron podczas uruchamiania
zen-settings-window-pinned-separate-essentials = Używaj osobnych niezbędnych kart dla każdego kontenera
zen-settings-window-integrations-description = Najedź na przypiętą kartę lub niezbędną kartę, żeby zobaczyć, co w niej nowego. Dane są odczytywane w sesji tej karty i nigdzie nie trafiają.
zen-settings-window-integrations-enabled = Pokazuj podgląd na żywo po najechaniu na przypięte i niezbędne karty
zen-settings-window-integrations-services-header = Usługi
zen-settings-window-integrations-calendar = Dzisiejsze wydarzenia na kartach Kalendarza Google
zen-settings-window-integrations-gmail = Nieprzeczytane wiadomości na karcie Gmail
zen-settings-window-integrations-notion = Ostatnie strony na kartach Notion
zen-settings-window-integrations-figma = Ostatnie pliki na kartach Figma
zen-settings-window-spaces-header = Przestrzenie
zen-settings-window-spaces-sync-pinned-only = Synchronizuj między oknami tylko przypięte karty
zen-settings-window-spaces-force-container = Przełączaj na przestrzeń, w której kontener jest ustawiony jako domyślny, podczas otwierania kart kontenera
zen-settings-window-spaces-hide-default-container = Ukrywaj wskaźnik domyślnego kontenera przestrzeni

## Containers

zen-settings-window-containers-description = Kontenery oddzielają od siebie pliki cookie i dane logowania. Przeciągnij je, aby zmienić ich kolejność.
zen-settings-window-containers-add = Dodaj kontener…
zen-settings-window-containers-edit = 
    .title = Edytuj
zen-settings-window-containers-remove = 
    .title = Usuń
zen-settings-window-containers-remove-title = Usunąć ten kontener?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] Usunięcie tego kontenera spowoduje zamknięcie { $count } karty kontenera.
        [few] Usunięcie tego kontenera spowoduje zamknięcie { $count } kart kontenera.
        [many] Usunięcie tego kontenera spowoduje zamknięcie { $count } kart kontenera.
       *[other] Usunięcie tego kontenera spowoduje zamknięcie { $count } karty kontenera.
    }
zen-settings-window-containers-remove-confirm = Usuń
zen-settings-window-containers-remove-cancel = Anuluj

## Links

zen-settings-window-little-header = Mały { -brand-short-name }
zen-settings-window-little-description = Mały { -brand-short-name } to mniejsze, prostsze okno { -brand-short-name }, idealne do linków z innych aplikacji lub tymczasowych linków, których nie chcesz otwierać w głównym oknie { -brand-short-name }.
zen-settings-window-little-global-shortcut = Otwieraj Mały { -brand-short-name } za pomocą skrótu z dowolnej aplikacji
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Otwieraj Mały { -brand-short-name } po naciśnięciu { $shortcut } w dowolnej aplikacji
zen-settings-window-little-external-links = Otwieraj linki z innych aplikacji w Małym { -brand-short-name }
zen-settings-window-glance-header = Szybki podgląd
zen-settings-window-glance-description = Szybki podgląd otwiera link w podglądzie nad bieżącą kartą. Idealnie nadaje się do szybkiego sprawdzania informacji.
zen-settings-window-glance-trigger = Otwieraj szybki podgląd po kliknięciu linku z przytrzymanym { $shortcut }
zen-settings-window-glance-external-links = Otwieraj szybki podgląd po kliknięciu linku do innej witryny
zen-settings-window-glance-external-links-note = Dotyczy tylko niezbędnych i przypiętych kart
zen-settings-window-space-routing = Wybierz, gdzie linki mają się otwierać w { -brand-short-name }.
zen-settings-window-space-routing-button = Przekierowywanie do przestrzeni…

## Search

zen-settings-window-search-engine = Domyślna wyszukiwarka
zen-settings-window-search-suggestions = Pokazuj sugestie wyszukiwania
zen-settings-window-search-suggestions-private = Pokazuj sugestie wyszukiwania w oknach prywatnych
zen-settings-window-site-search-key = Klawisz rozpoczynający wyszukiwanie w witrynie
zen-settings-window-site-search-key-description = Naciśnij go po wpisaniu w pasku adresu nazwy witryny lub jej słowa kluczowego.
zen-settings-window-site-search-key-tab = 
    .label = Tab
zen-settings-window-site-search-key-tab-or-space = 
    .label = Tab lub Spacja
zen-settings-window-search-engines-header = Wyszukiwarki
zen-settings-window-search-engines-description = Wpisz słowo kluczowe wyszukiwarki w pasku adresu, aby za jej pomocą wyszukiwać. Wyłącz wyszukiwarkę, aby ukryć ją w wyszukiwaniu.
zen-settings-window-search-keyword = 
    .placeholder = Słowo kluczowe
    .aria-label = Słowo kluczowe
zen-settings-window-search-engine-remove = 
    .title = Usuń
zen-settings-window-search-add = Dodaj wyszukiwarkę…
zen-settings-window-search-restore = Przywróć domyślne

## Language

zen-settings-window-language = Język { -brand-short-name }
zen-settings-window-language-note = Zmiana domyślnego języka może ułatwić stronom internetowym śledzenie Twojej aktywności.
zen-settings-window-language-more = 
    .label = Więcej języków…
zen-settings-window-website-languages = Preferowane języki dla stron internetowych
zen-settings-window-website-languages-button = Wybierz…
zen-settings-window-translations-header = Tłumaczenia
zen-settings-window-translations-enabled = Tłumacz strony internetowe
zen-settings-window-translations-offer = Proponuj tłumaczenie stron w innych językach
zen-settings-window-translations-languages = Wybierz, które języki tłumaczyć zawsze, a których nigdy
zen-settings-window-translations-button = Ustawienia tłumaczenia…
zen-settings-window-spelling-header = Sprawdzanie pisowni
zen-settings-window-spellcheck = Sprawdzaj pisownię podczas pisania
zen-settings-window-dictionaries = Słowniki
zen-settings-window-dictionaries-download = Pobierz słowniki…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = Wpisz nazwę funkcji lub skrót
zen-settings-window-shortcuts-header = Skróty klawiaturowe
zen-settings-window-shortcuts-description = Wybierz skrót i kliknij jego klawisze, aby ustawić nowe. Naciśnij Delete, aby usunąć skrót, lub Escape, aby anulować.
zen-settings-window-shortcuts-customized = Twoje skróty
zen-settings-window-shortcuts-conflict = 
    .aria-label = Gdy strona internetowa używa tego samego skrótu
zen-settings-window-shortcuts-conflict-both = 
    .label = Użyj obu
zen-settings-window-shortcuts-conflict-zen = 
    .label = Preferuj { -brand-short-name }
zen-settings-window-shortcuts-conflict-website = 
    .label = Preferuj stronę internetową
zen-settings-window-shortcuts-conflict-both-description = Naciśnij skrót raz, aby użyć skrótu strony internetowej. Naciśnij go dwa razy, aby użyć skrótu { -brand-short-name }.
zen-settings-window-shortcuts-conflict-zen-description = Gdy strona internetowa używa tego samego skrótu, zawsze działa skrót { -brand-short-name }.
zen-settings-window-shortcuts-conflict-website-description = Gdy strona internetowa używa tego samego skrótu, zawsze działa skrót strony internetowej.
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } zawsze wykonuje ten skrót, więc strony internetowe nie mogą go przejąć.
zen-settings-window-shortcuts-reset-one = Przywróć domyślny skrót
zen-settings-window-shortcuts-more = •••
    .title = Więcej
zen-settings-window-shortcuts-menu-remove = 
    .label = Usuń skrót
zen-settings-window-shortcuts-menu-reset-all = 
    .label = Zresetuj wszystkie skróty
zen-settings-window-shortcuts-menu-extensions = 
    .label = Skróty rozszerzeń…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Naciśnij klawisze…
zen-settings-window-shortcuts-no-window = Otwórz okno { -brand-short-name }, aby zobaczyć i zmienić jego skróty.
zen-settings-window-shortcuts-no-results = Żadne skróty nie pasują do Twojego wyszukiwania.

## Sync

zen-settings-window-sync-signed-out = Zabierz { -brand-short-name } ze sobą
zen-settings-window-sync-signed-out-description = Zaloguj się, aby synchronizować przestrzenie, zakładki, hasła i inne dane między urządzeniami.
zen-settings-window-sync-sign-in = Zaloguj się…
zen-settings-window-sync-account-header = Konto
zen-settings-window-sync-manage-account = Zarządzaj kontem
zen-settings-window-sync-not-verified = To konto musi zostać zweryfikowane
zen-settings-window-sync-login-failed = Zaloguj się ponownie, aby kontynuować synchronizację
zen-settings-window-sync-sign-in-again = Zaloguj się ponownie…
zen-settings-window-sync-header = Synchronizacja
zen-settings-window-sync-settings = Ustawienia synchronizacji…
zen-settings-window-dialog-done = Gotowe
zen-settings-window-dialog-close = 
    .title = Zamknij
    .aria-label = Zamknij
zen-settings-window-sync-off = Synchronizacja jest wyłączona
zen-settings-window-sync-turn-on = Włącz synchronizację…
zen-settings-window-sync-status = Stan
zen-settings-window-sync-status-syncing = Synchronizowanie…
zen-settings-window-sync-status-never = Jeszcze nie zsynchronizowano
zen-settings-window-sync-status-just-now = Właśnie zaktualizowano
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Zaktualizowano { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Synchronizuj teraz
zen-settings-window-sync-engine-spaces = Przestrzenie
zen-settings-window-sync-spaces-unpinned = Uwzględnij nieprzypięte karty
zen-settings-window-sync-spaces-unpinned-description = Synchronizuj również zwykłe karty każdej przestrzeni, a nie tylko przypięte karty i foldery.
zen-settings-window-sync-engine-bookmarks = Zakładki
zen-settings-window-sync-engine-history = Historia
zen-settings-window-sync-engine-tabs = Otwarte karty
zen-settings-window-sync-engine-passwords = Hasła
zen-settings-window-sync-engine-addons = Dodatki
zen-settings-window-sync-engine-prefs = Ustawienia
zen-settings-window-sync-note = Synchronizowane dane są w pełni szyfrowane (end-to-end).
zen-settings-window-sync-connect-device = Połącz inne urządzenie…
zen-settings-window-sync-sign-out = Wyloguj się…
zen-settings-window-sync-more = Więcej ustawień synchronizacji…

## Advanced

zen-settings-window-browsing-header = Przeglądanie
zen-settings-window-smooth-scroll = Używaj płynnego przewijania
zen-settings-window-autoscroll = Używaj automatycznego przewijania
zen-settings-window-caret-browsing = Zawsze używaj klawiszy kursora do poruszania się w obrębie stron
zen-settings-window-find-as-you-type = Wyszukuj tekst po rozpoczęciu pisania
zen-settings-window-media-header = Multimedia
zen-settings-window-drm = Odtwarzaj treści chronione przez DRM
zen-settings-window-pip-toggle = Pokazuj elementy sterujące trybu „Obraz w obrazie” w filmach
zen-settings-window-pip-auto = Włączaj tryb „Obraz w obrazie” po opuszczeniu karty z filmem
zen-settings-window-window-header = Okno
zen-settings-window-haptic-feedback = Wibracje przy zmianie kolejności kart
zen-settings-window-drag-from-content = Przeciągaj okno za górną część strony
zen-settings-window-compact-flash-popup = Wyświetlaj na krótko pasek narzędzi podczas przełączania kart w trybie kompaktowym
zen-settings-window-performance-header = Wydajność
zen-settings-window-more-settings = Więcej ustawień…
