# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Digwyddiad newydd
zen-integrations-compose-messages = 
    .title = Neges newydd
zen-integrations-compose-pages = 
    .title = Tudalen newydd
zen-integrations-compose-files = 
    .title = Ffeil newydd
zen-integrations-settings = 
    .title = Dewisiadau
zen-integrations-menu-refresh = 
    .label = Adnewyddu
zen-integrations-menu-updated-now = 
    .label = Wedi'i ddiweddaru nawr
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Diweddarwyd ddiwethaf { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Open { $provider }
zen-integrations-menu-account = 
    .label = Cyfrif
zen-integrations-menu-feedback = 
    .label = Anfonwch adborth...
zen-integrations-menu-meetings = 
    .label = Atgoffa Fi o Gyfarfodydd
zen-integrations-menu-disable-events = 
    .label = Diffodd Rhagolygon Calendr
zen-integrations-menu-disable-messages = 
    .label = Diffodd Rhagolygon y Blwch Derbyn
zen-integrations-menu-disable-pages = 
    .label = Diffodd Rhagolygon Tudalen
zen-integrations-menu-disable-files = 
    .label = Diffodd Rhagolygon Ffeiliau
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Gweld eich digwyddiadau { $provider } sydd ar ddod pan fyddwch chi'n hofran dros y tab hwn.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Gweld eich post heb ei ddarllen { $provider } pan fyddwch chi'n hofran dros y tab hwn.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Gweler eich tudalennau { $provider } diweddar pan fyddwch chi'n hofran dros y tab hwn.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Gweld eich ffeiliau { $provider } diweddar pan fyddwch chi'n hofran dros y tab hwn.
zen-integrations-prompt-enable = 
    .label = Galluogi
zen-integrations-prompt-dismiss = 
    .label = Peidio gofyn eto
zen-integrations-loading = Yn llwytho…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Mewngofnodwch i { $provider } yn y tab hwn i weld eich digwyddiadau yma.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Mewngofnodwch i { $provider } yn y tab hwn i weld eich post yma.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Mewngofnodwch i { $provider } yn y tab hwn i weld eich tudalennau yma.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Mewngofnodwch i { $provider } yn y tab hwn i weld eich ffeiliau yma.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Open { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Methwyd darllen eich digwyddiadau { $provider }.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Methwyd darllen eich e-bost { $provider }.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Methwyd darllen eich tudalennau { $provider }.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Methwyd darllen eich ffeiliau { $provider }.
zen-integrations-retry = 
    .label = Ceisio eto
zen-integrations-empty-messages = Dim post heb ei ddarllen
zen-integrations-empty-pages = Dim tudalennau diweddar
zen-integrations-empty-files = Dim ffeiliau diweddar

## A pull request's state and checks

zen-integrations-pull-draft = Drafft
zen-integrations-pull-open = Agor
zen-integrations-pull-merged = Cyfunwyd
zen-integrations-pull-closed = Wedi cau
zen-integrations-mail-no-subject = (Dim pwnc)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }m
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }a
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }d
zen-integrations-age-just-now = Nawr
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
    [one] { $minutes } funud yn ôl
    *[other] { $minutes } funud yn ôl
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } awr yn ôl
       *[other] { $hours } awr yn ôl
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } diwrnod yn ôl
       *[other] { $days } diwrnod yn ôl
    }
zen-integrations-context-pill = 
    .label = Dangos Amser i'r Cyfarfod Nesaf

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } ymhen { $minutes }m
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } nawr
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } am { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } heb ei ddarllen
       *[other] { $count } heb eu darllen
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = ymhen { $minutes }m
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes }m yn ôl
zen-integrations-pill-now = nawr
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Ymunwch â { $title }
    .aria-label = Ymunwch â { $title }, y cyfarfod fideo sydd ar fin dechrau
zen-integrations-meeting-join = Ymuno
    .title = Ymunwch â'r cyfarfod fideo
zen-integrations-meeting-dismiss = 
    .title = Cau
    .aria-label = Cau'r cyfarfod hwn
