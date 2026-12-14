# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Nowe wydarzenie
zen-integrations-compose-messages = 
    .title = Nowa wiadomość
zen-integrations-compose-pages = 
    .title = Nowa strona
zen-integrations-compose-files = 
    .title = Nowy plik
zen-integrations-settings = 
    .title = Opcje
zen-integrations-menu-refresh = 
    .label = Odśwież
zen-integrations-menu-updated-now = 
    .label = Właśnie zaktualizowano
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Ostatnia aktualizacja { $age}
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Otwórz { $provider }
zen-integrations-menu-account = 
    .label = Konto
zen-integrations-menu-feedback = 
    .label = Wyślij opinię…
zen-integrations-menu-meetings = 
    .label = Przypomnij mi o spotkaniach
zen-integrations-menu-disable-events = 
    .label = Wyłącz podgląd kalendarza
zen-integrations-menu-disable-messages = 
    .label = Wyłącz podgląd skrzynki
zen-integrations-menu-disable-pages = 
    .label = Wyłącz podgląd stron
zen-integrations-menu-disable-files = 
    .label = Wyłącz podgląd plików
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Najedź na tę kartę, aby zobaczyć nadchodzące wydarzenia z { $provider }.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Najedź na tę kartę, aby zobaczyć nieprzeczytaną pocztę z { $provider }.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Najedź na tę kartę, żeby zobaczyć ostatnie strony z { $provider }.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Najedź na tę kartę, żeby zobaczyć ostatnie pliki z { $provider }.
zen-integrations-prompt-enable = 
    .label = Włącz
zen-integrations-prompt-dismiss = 
    .label = Nie pytaj ponownie
zen-integrations-loading = Ładowanie…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Zaloguj się do { $provider } w tej karcie, aby zobaczyć tutaj swoje wydarzenia.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Zaloguj się do { $provider } w tej karcie, aby zobaczyć pocztę tutaj.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Zaloguj się do { $provider } w tej karcie, aby zobaczyć tu swoje strony.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Zaloguj się do { $provider } w tej karcie, aby zobaczyć tu swoje pliki.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Otwórz { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Nie można odczytać wydarzeń { $provider}.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Nie można odczytać wiadomości { $provider}.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Nie udało się odczytać stron z { $provider }.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Nie udało się odczytać plików z { $provider }.
zen-integrations-retry = 
    .label = Spróbuj ponownie
zen-integrations-empty-messages = Brak nieprzeczytanych wiadomości
zen-integrations-empty-pages = Brak ostatnio używanych stron
zen-integrations-empty-files = Brak ostatnio używanych plików

## A pull request's state and checks

zen-integrations-pull-draft = Wersja robocza
zen-integrations-pull-open = Otwórz
zen-integrations-pull-merged = Scalony
zen-integrations-pull-closed = Zamknięty
zen-integrations-mail-no-subject = (Brak tematu)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes } min
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours } h
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days } d
zen-integrations-age-just-now = Przed chwilą
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } minutę temu
        [few] { $minutes } minuty temu
       *[many] { $minutes } minut temu
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } godzinę temu
        [few] { $hours } godziny temu
       *[many] { $hours } godzin temu
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } dzień temu
        [few] { $days } dni temu
       *[many] { $days } dni temu
    }
zen-integrations-context-pill = 
    .label = Pokaż czas do następnego spotkania

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } za { $minutes } min
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } teraz
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } o { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } nieprzeczytana
        [few] { $count } nieprzeczytane
       *[other] { $count } nieprzeczytanych
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = za { $minutes } min
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes } min temu
zen-integrations-pill-now = teraz
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Dołącz do { $title}
    .aria-label = Dołącz do { $title }, spotkania wideo, które zaraz się rozpocznie
zen-integrations-meeting-join = Dołącz
    .title = Dołącz do spotkania wideo
zen-integrations-meeting-dismiss = 
    .title = Odrzuć
    .aria-label = Odrzuć to spotkanie
