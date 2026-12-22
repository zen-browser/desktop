# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Nou esdeveniment
zen-integrations-compose-messages = 
    .title = Nou missatge
zen-integrations-compose-pages = 
    .title = Nova pàgina
zen-integrations-compose-files = 
    .title = Nou fitxer
zen-integrations-settings = 
    .title = Opcions
zen-integrations-menu-refresh = 
    .label = Actualitza
zen-integrations-menu-updated-now = 
    .label = Actualitzat ara mateix
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Darrera actualització: { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Obre el { $provider }
zen-integrations-menu-account = 
    .label = Compte
zen-integrations-menu-feedback = 
    .label = Envia comentaris…
zen-integrations-menu-meetings = 
    .label = Recorda'm les reunions
zen-integrations-menu-disable-events = 
    .label = Desactiva les previsualitzacions del calendari
zen-integrations-menu-disable-messages = 
    .label = Desactiva les previsualitzacions de la safata d'entrada
zen-integrations-menu-disable-pages = 
    .label = Desactiva les previsualitzacions de les pàgines
zen-integrations-menu-disable-files = 
    .label = Desactiva les previsualitzacions dels fitxers
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Consulteu els propers esdeveniments del { $provider } passant el cursor per sobre d'aquesta pestanya.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Consulteu els correus no llegits del { $provider } en passar el cursor per sobre d'aquesta pestanya.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Consulteu les pàgines recents del { $provider } en passar el cursor per sobre d'aquesta pestanya.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Consulteu els fitxers recents del { $provider } en passar el cursor per sobre d'aquesta pestanya.
zen-integrations-prompt-enable = 
    .label = Activa
zen-integrations-prompt-dismiss = 
    .label = No ho tornis a preguntar
zen-integrations-loading = Carregant...
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Inicieu sessió al { $provider } en aquesta pestanya per veure els esdeveniments.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Inicieu sessió al { $provider } en aquesta pestanya per veure el correu aquí.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Inicieu sessió al { $provider } en aquesta pestanya per veure les pàgines.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Inicieu sessió al { $provider } en aquesta pestanya per veure els fitxers aquí.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Obre el { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = No s'han pogut llegir els esdeveniments del { $provider }.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = No s'ha pogut llegir el correu del { $provider }.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = No s'han pogut llegir les pàgines del { $provider }.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = No s'han pogut llegir els fitxers del { $provider }.
zen-integrations-retry = 
    .label = Torna-ho a provar
zen-integrations-empty-messages = Cap correu sense llegir
zen-integrations-empty-pages = Cap pàgina recent
zen-integrations-empty-files = Cap fitxer recent

## A pull request's state and checks

zen-integrations-pull-draft = Esborrany
zen-integrations-pull-open = Obre
zen-integrations-pull-merged = Fusionat
zen-integrations-pull-closed = Tancat
zen-integrations-mail-no-subject = (Sense assumpte)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes } min
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours } h
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days } d
zen-integrations-age-just-now = Ara mateix
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] fa { $minutes } minut
       *[other] fa { $minutes } minuts 
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] fa { $hours } hora
       *[other] fa { $hours } hores
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] fa { $days } dia
       *[other] fa { $days } dies
    }
zen-integrations-context-pill = 
    .label = Mostra el temps fins a la propera reunió

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } en { $minutes } min
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } ara
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } a les { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } sense llegir
       *[other] { $count } sense llegir
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = in { $minutes } min
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = fa { $minutes } min
zen-integrations-pill-now = ara
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Uniu-vos a { $title }
    .aria-label = Uniu-vos a { $title }, la reunió per vídeo que està a punt de començar
zen-integrations-meeting-join = Uneix-te
    .title = Uniu-vos a la reunió per vídeo
zen-integrations-meeting-dismiss = 
    .title = Descarta
    .aria-label = Descarta aquesta reunió
