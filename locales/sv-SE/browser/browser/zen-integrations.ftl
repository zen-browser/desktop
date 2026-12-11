# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Ny händelse
zen-integrations-compose-messages = 
    .title = Nytt meddelande
zen-integrations-compose-pages = 
    .title = New page
zen-integrations-compose-files = 
    .title = New file
zen-integrations-settings = 
    .title = Alternativ
zen-integrations-menu-refresh = 
    .label = Uppdatera
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Öppna { $provider}
zen-integrations-menu-account = 
    .label = Konto
zen-integrations-menu-feedback = 
    .label = Skicka Feedback…
zen-integrations-menu-disable-events = 
    .label = Slå av förhandstitt av kalender
zen-integrations-menu-disable-messages = 
    .label = Slå av förhandstitt på Inkorg
zen-integrations-menu-disable-pages = 
    .label = Turn Off Page Previews
zen-integrations-menu-disable-files = 
    .label = Turn Off File Previews
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Se dina kommande { $provider } händelser när du håller den här fliken.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Se din olästa { $provider } e-post när du håller den här fliken.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = See your recent { $provider } pages when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = See your recent { $provider } files when you hover this tab.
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
zen-integrations-sign-in-pages = Sign in to { $provider } in this tab to see your pages here.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Sign in to { $provider } in this tab to see your files here.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Öppna { $provider}
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Kunde inte läsa dina { $provider } händelser.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Kunde inte läsa din { $provider } mail.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Couldn’t read your { $provider } pages.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Couldn’t read your { $provider } files.
zen-integrations-retry = 
    .label = Försök igen

## A pull request's state and checks

zen-integrations-pull-draft = Draft
zen-integrations-pull-open = Open
zen-integrations-pull-merged = Merged
zen-integrations-pull-closed = Closed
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
zen-integrations-join-meeting = 
    .label = Join meeting
    .aria-label = Join the video meeting that is on now
