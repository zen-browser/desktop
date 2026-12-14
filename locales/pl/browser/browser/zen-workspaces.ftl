# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Przestrzenie
zen-panel-ui-spaces-label = 
    .label = Przestrzenie
zen-panel-ui-workspaces-create = 
    .label = Utwórz przestrzeń
zen-panel-ui-folder-create = 
    .label = Utwórz folder
zen-panel-ui-live-folder-create = 
    .label = Folder dynamiczny
zen-panel-ui-new-empty-split = 
    .label = Nowy podział
zen-workspaces-panel-context-delete = 
    .label = Usuń przestrzeń
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Zmień nazwę
zen-workspaces-panel-change-icon = 
    .label = Zmień ikonę
zen-workspaces-panel-context-default-profile = 
    .label = Ustaw profil
zen-workspaces-panel-unload = 
    .label = Wyładuj przestrzeń
zen-workspaces-panel-unload-others = 
    .label = Wyładuj wszystkie inne przestrzenie
zen-workspaces-change-theme = 
    .label = Edytuj motyw…
zen-workspaces-panel-context-open = 
    .label = Otwórz obszar roboczy
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Edytuj przestrzeń
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Przestrzenie
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Uzupełniający
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Podzielony
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analogiczny
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadyczny
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Pływający
zen-panel-ui-gradient-click-to-add = Kliknij, aby dodać kolor
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Kliknij lub przesuń palcem, aby zmienić styl tekstury
zen-workspace-creation-name = 
    .placeholder = Nazwa przestrzeni
zen-move-tab-to-workspace-button = 
    .label = Przenieś do...
    .tooltiptext = Przenieś wszystkie karty z tego okna do przestrzeni
zen-workspaces-panel-context-manage = 
    .label = Zarządzaj przestrzeniami…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profile służą do rozdzielania plików cookie i danych witryny między przestrzeniami.
zen-workspace-creation-header = Utwórz przestrzeń
zen-workspace-creation-label = Przestrzenie są wykorzystywane do zorganizowania kart i sesji.
zen-workspace-default-profile = Domyślny
zen-move-tab-profile = 
    .label = Profil { $name }
zen-move-tab-default-profile = 
    .label = Domyślny profil
zen-move-tab-pinned = 
    .label = Przypięta
zen-move-tab-unpinned = 
    .label = Nieprzypięte
zen-workspaces-delete-workspace-title = Usunąć przestrzeń?
zen-workspaces-delete-workspace-body = Czy na pewno chcesz usunąć { $name }? Tej czynności nie można cofnąć.
zen-workspaces-remote-delete-title = Usunąć zsynchronizowaną przestrzeń?
zen-workspaces-remote-delete-body = Przestrzeń { $name } została usunięta na innym urządzeniu. Czy usunąć ją również tutaj? Jeśli ją zachowasz, zostanie przywrócona na pozostałych urządzeniach.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Zamknięto karty! Użyj <span>{ $shortcut }</span> aby przywrócić.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Wyczyść
    .tooltiptext = Zamknij wszystkie nieprzypięte karty
zen-panel-ui-workspaces-change-forward = 
    .label = Następna przestrzeń
zen-panel-ui-workspaces-change-back = 
    .label = Poprzednia przestrzeń

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Zablokuj przestrzeń
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Ukrywa tę przestrzeń, dopóki nie potwierdzisz swojej tożsamości
zen-space-lock-toggle = 
    .label = Zablokuj tę przestrzeń
zen-space-lock-now = 
    .label = Zablokuj teraz
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Aby odblokować zablokowane przestrzenie, wprowadź dane logowania do systemu Windows i potwierdź, że to Ty.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = odblokuj zablokowane przestrzenie
