# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Nuevo evento
zen-integrations-compose-messages = 
    .title = Nuevo mensaje
zen-integrations-compose-pages = 
    .title = Nueva página
zen-integrations-compose-files = 
    .title = Nuevo archivo
zen-integrations-settings = 
    .title = Opciones
zen-integrations-menu-refresh = 
    .label = Recargar
zen-integrations-menu-updated-now = 
    .label = Actualizado hace un momento
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Última actualización { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Abrir { $provider }
zen-integrations-menu-account = 
    .label = Cuenta
zen-integrations-menu-feedback = 
    .label = Enviar comentarios…
zen-integrations-menu-meetings = 
    .label = Recordarme las reuniones
zen-integrations-menu-disable-events = 
    .label = Desactivar vistas previas del calendario
zen-integrations-menu-disable-messages = 
    .label = Desactivar vistas previas de la bandeja de entrada
zen-integrations-menu-disable-pages = 
    .label = Desactivar vistas previas de página
zen-integrations-menu-disable-files = 
    .label = Desactivar vistas previas de archivo
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Consulte sus próximos eventos de { $provider } al pasar el cursor sobre esta pestaña.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Consulte sus correos no leídos de { $provider } al pasar el cursor sobre esta pestaña.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Consulte sus páginas recientes de { $provider } al pasar el cursor sobre esta pestaña.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Consulte sus archivos recientes de { $provider } al pasar el cursor sobre esta pestaña.
zen-integrations-prompt-enable = 
    .label = Habilitar
zen-integrations-prompt-dismiss = 
    .label = No volver a preguntar
zen-integrations-loading = Cargando…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Inicie sesión en { $provider } en esta pestaña para ver aquí sus eventos.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Inicie sesión en { $provider } en esta pestaña para ver aquí su correo.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Inicie sesión en { $provider } en esta pestaña para ver aquí sus páginas.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Inicie sesión en { $provider } en esta pestaña para ver aquí sus archivos.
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
zen-integrations-failed-pages = No se pudieron leer sus páginas de { $provider }.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = No se pudieron leer sus archivos de { $provider }.
zen-integrations-retry = 
    .label = Volver a intentarlo
zen-integrations-empty-messages = Sin correo no leído
zen-integrations-empty-pages = Sin páginas recientes
zen-integrations-empty-files = Sin archivos recientes

## A pull request's state and checks

zen-integrations-pull-draft = Borrador
zen-integrations-pull-open = Abierto
zen-integrations-pull-merged = Combinado
zen-integrations-pull-closed = Cerrado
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
zen-integrations-age-just-now = Ahora mismo
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] hace { $minutes } minuto
       *[other] hace { $minutes } minutos
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] hace { $hours } hora
       *[other] hace { $hours } horas
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] hace { $days } día
       *[other] hace { $days } días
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
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Unirse a { $title }
    .aria-label = Unirse a { $title }, la videoconferencia está a punto de comenzar
zen-integrations-meeting-join = Unirse
    .title = Unirse a la videoconferencia
zen-integrations-meeting-dismiss = 
    .title = Descartar
    .aria-label = Descartar esta reunión
