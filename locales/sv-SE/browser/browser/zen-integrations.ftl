# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Ny händelse
zen-integrations-compose-messages = 
    .title = Nytt meddelande
zen-integrations-compose-pages = 
    .title = Ny sida
zen-integrations-compose-files = 
    .title = Ny fil
zen-integrations-settings = 
    .title = Alternativ
zen-integrations-menu-refresh = 
    .label = Uppdatera
zen-integrations-menu-updated-now = 
    .label = Uppdaterad precis
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Senast uppdaterad { $age}
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Öppna { $provider}
zen-integrations-menu-account = 
    .label = Konto
zen-integrations-menu-feedback = 
    .label = Skicka feedback…
zen-integrations-menu-meetings = 
    .label = Påminn mig om möten
zen-integrations-menu-disable-events = 
    .label = Slå av förhandstitt av kalender
zen-integrations-menu-disable-messages = 
    .label = Slå av förhandstitt på Inkorg
zen-integrations-menu-disable-pages = 
    .label = Slå av förhandstitt av sidor
zen-integrations-menu-disable-files = 
    .label = Slå av förhandstitt av filer
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Se dina kommande { $provider } händelser när du håller den här fliken.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Se din olästa { $provider } e-post när du håller den här fliken.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Se dina senaste { $provider } sidor när du håller den här fliken.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Se dina senaste { $provider } filer när du håller den här fliken.
zen-integrations-prompt-enable = 
    .label = Aktivera
zen-integrations-prompt-dismiss = 
    .label = Fråga inte igen
zen-integrations-loading = Laddar…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Logga in på { $provider } i denna flik för att se dina händelser här.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Logga in på { $provider } i denna flik för att se din e-post här.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Logga in på { $provider } i denna flik för att se dina sidor här.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Logga in på { $provider } i denna flik för att se dina filer här.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Öppna { $provider}
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Kunde inte läsa dina { $provider } händelser.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Kunde inte läsa din { $provider } e-post.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Kan inte läsa dina { $provider } sidor.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Kunde inte läsa dina {$provider } filer.
zen-integrations-retry = 
    .label = Försök igen
zen-integrations-empty-messages = Ingen oläst e-post
zen-integrations-empty-pages = Inga senaste sidor
zen-integrations-empty-files = Inga senaste filer

## A pull request's state and checks

zen-integrations-pull-draft = Utkast
zen-integrations-pull-open = Öppen
zen-integrations-pull-merged = Sammanfogad
zen-integrations-pull-closed = Stängd
zen-integrations-mail-no-subject = (Inget ämne)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }m
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }t
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }d
zen-integrations-age-just-now = Just nu
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } minut sedan
       *[other] { $minutes } minuter sedan
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } timme sedan
       *[other] { $hours } timmar sedan
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } dag sedan
       *[other] { $days } dagar sedan
    }
zen-integrations-context-pill = 
    .label = Visa tid till nästa möte

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } om { $minutes }m
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } nu
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } vid { $time}
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } oläst
       *[other] { $count } olästa
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = om { $minutes }m
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes }m sedan
zen-integrations-pill-now = nu
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Gå med { $title}
    .aria-label = Gå med i { $title }, videomötet på väg att starta
zen-integrations-meeting-join = Gå med
    .title = Gå med i videomötet
zen-integrations-meeting-dismiss = 
    .title = Avvisa
    .aria-label = Avvisa detta möte
