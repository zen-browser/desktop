# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Nuevo evento
zen-integrations-compose-messages = 
    .title = Nuevo mensaje
zen-integrations-compose-pages = 
    .title = New page
zen-integrations-compose-files = 
    .title = New file
zen-integrations-settings = 
    .title = Opciones
zen-integrations-menu-refresh = 
    .label = Recargar
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Abrir { $provider }
zen-integrations-menu-account = 
    .label = Cuenta
zen-integrations-menu-feedback = 
    .label = Enviar comentarios…
zen-integrations-menu-disable-events = 
    .label = Desactivar vistas previas del calendario
zen-integrations-menu-disable-messages = 
    .label = Desactivar vistas previas de la bandeja de entrada
zen-integrations-menu-disable-pages = 
    .label = Turn Off Page Previews
zen-integrations-menu-disable-files = 
    .label = Turn Off File Previews
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Consulte sus próximos eventos de { $provider } al pasar el cursor sobre esta pestaña.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Consulte sus correos no leídos de { $provider } al pasar el cursor sobre esta pestaña.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = See your recent { $provider } pages when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = See your recent { $provider } files when you hover this tab.
zen-integrations-prompt-enable = 
    .label = Habilitar
zen-integrations-prompt-dismiss = 
    .label = No volver a preguntar
zen-integrations-loading = Cargando…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Inicie sesión en { $provider } en esta pestaña para ver sus eventos aquí.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Inicie sesión en { $provider } en esta pestaña para ver su correo aquí.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Sign in to { $provider } in this tab to see your pages here.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Sign in to { $provider } in this tab to see your files here.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Abrir { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = No se pudieron leer sus eventos de { $provider }.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = No se pudo leer su correo de { $provider }.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Couldn’t read your { $provider } pages.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Couldn’t read your { $provider } files.
zen-integrations-retry = 
    .label = Volver a intentarlo
zen-integrations-empty-messages = No unread mail
zen-integrations-empty-pages = No recent pages
zen-integrations-empty-files = No recent files

## A pull request's state and checks

zen-integrations-pull-draft = Draft
zen-integrations-pull-open = Open
zen-integrations-pull-merged = Merged
zen-integrations-pull-closed = Closed
zen-integrations-mail-no-subject = (Sin asunto)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }m
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }h
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }d
zen-integrations-age-just-now = Just now
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } minute ago
       *[other] { $minutes } minutes ago
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } hour ago
       *[other] { $hours } hours ago
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } day ago
       *[other] { $days } days ago
    }
zen-integrations-context-pill = 
    .label = Mostrar tiempo hasta la próxima reunión

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } en { $minutes }m
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } ahora
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } a las { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } no leído
       *[other] { $count } no leídos
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = en { $minutes }m
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = hace { $minutes }m
zen-integrations-pill-now = ahora
zen-integrations-join-meeting = 
    .label = Join meeting
    .aria-label = Join the video meeting that is on now
