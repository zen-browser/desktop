# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Naujas įvykis
zen-integrations-compose-messages = 
    .title = Naujas laiškas
zen-integrations-compose-pages = 
    .title = Naujas puslapis
zen-integrations-compose-files = 
    .title = Naujas failas
zen-integrations-settings = 
    .title = Parinktys
zen-integrations-menu-refresh = 
    .label = Atnaujinti
zen-integrations-menu-updated-now = 
    .label = Updated just now
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Last updated { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Atverti „{ $provider }“
zen-integrations-menu-account = 
    .label = Paskyra
zen-integrations-menu-feedback = 
    .label = Siųsti atsiliepimą…
zen-integrations-menu-meetings = 
    .label = Remind Me of Meetings
zen-integrations-menu-disable-events = 
    .label = Turn Off Calendar Previews
zen-integrations-menu-disable-messages = 
    .label = Turn Off Inbox Previews
zen-integrations-menu-disable-pages = 
    .label = Išjungti puslapių peržiūrą
zen-integrations-menu-disable-files = 
    .label = Išjungti failų peržiūrą
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = See your upcoming { $provider } events when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = See your unread { $provider } mail when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Matykite savo naujausius „{ $provider }“ puslapius, kai užvesite pelės žymeklį ant šios kortelės.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Matykite savo naujausius „{ $provider }“ failus, kai užvesite pelės žymeklį ant šios kortelės.
zen-integrations-prompt-enable = 
    .label = Enable
zen-integrations-prompt-dismiss = 
    .label = Don’t ask again
zen-integrations-loading = Loading…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Sign in to { $provider } in this tab to see your events here.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Sign in to { $provider } in this tab to see your mail here.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Prisijunkite prie „{ $provider }“ šioje kortelėje, kad čia pamatytumėte savo puslapius.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Prisijunkite prie „{ $provider }“ šioje kortelėje, kad čia pamatytumėte savo failus.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Open { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Couldn’t read your { $provider } events.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Couldn’t read your { $provider } mail.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Nepavyko perskaityti jūsų „{ $provider }“ puslapių.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Nepavyko perskaityti jūsų „{ $provider }“ failus.
zen-integrations-retry = 
    .label = Bandyti dar kartą
zen-integrations-empty-messages = Nėra neskaitytų laiškų.
zen-integrations-empty-pages = Nėra naujausių puslapių.
zen-integrations-empty-files = Nėra naujausių failų.

## A pull request's state and checks

zen-integrations-pull-draft = Juodraštis
zen-integrations-pull-open = Atidaryti
zen-integrations-pull-merged = Sujungti
zen-integrations-pull-closed = Uždaryti
zen-integrations-mail-no-subject = (Be temos)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes } min.
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours } val.
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days } d.
zen-integrations-age-just-now = Ką tik
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] prieš { $minutes } minutę
        [few] prieš { $minutes } minutes
        [many] prieš { $minutes } minutės
       *[other] prieš { $minutes } minučių
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] prieš { $hours } valandą
        [few] prieš { $hours } valandas
        [many] prieš { $hours } valandos
       *[other] prieš { $hours } valandų
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] prieš { $days } dieną
        [few] prieš { $days } dienas
        [many] prieš { $days } dienos
       *[other] prieš { $days } dienų
    }
zen-integrations-context-pill = 
    .label = Rodyti laiką iki sekančio susitikimo

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = „{ $title }“ už { $minutes } min.
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = „{ $title }“ dabar
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = „{ $title }“, { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } neskaitytas
        [few] { $count } neskaityti
        [many] { $count } neskaityto
       *[other] { $count } neskaitytų
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = už { $minutes } min.
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = prieš { $minutes } min.
zen-integrations-pill-now = dabar
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Join { $title }
    .aria-label = Join { $title }, the video meeting about to start
zen-integrations-meeting-join = Join
    .title = Join the video meeting
zen-integrations-meeting-dismiss = 
    .title = Dismiss
    .aria-label = Dismiss this meeting
