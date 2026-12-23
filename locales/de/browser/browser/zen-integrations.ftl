# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Neuer Termin
zen-integrations-compose-messages = 
    .title = Neue Nachricht
zen-integrations-compose-pages = 
    .title = Neue Seite
zen-integrations-compose-files = 
    .title = Neue Datei
zen-integrations-settings = 
    .title = Optionen
zen-integrations-menu-refresh = 
    .label = Aktualisieren
zen-integrations-menu-updated-now = 
    .label = Gerade eben aktualisiert
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Zuletzt aktualisiert { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = { $provider } öffnen
zen-integrations-menu-account = 
    .label = Konto
zen-integrations-menu-feedback = 
    .label = Feedback senden…
zen-integrations-menu-meetings = 
    .label = An Meetings erinnern
zen-integrations-menu-disable-events = 
    .label = Kalendervorschau ausschalten
zen-integrations-menu-disable-messages = 
    .label = Posteingangsvorschau ausschalten
zen-integrations-menu-disable-pages = 
    .label = Seitenvorschau ausschalten
zen-integrations-menu-disable-files = 
    .label = Dateivorschau ausschalten
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Sieh dir anstehende Termine aus { $provider } an, wenn du mit der Maus über diesen Tab fährst.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Sieh dir ungelesene E-Mails aus { $provider } an, wenn du mit der Maus über diesen Tab fährst.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Sieh dir zuletzt verwendete Seiten aus { $provider } an, wenn du mit der Maus über diesen Tab fährst.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Sieh dir zuletzt verwendete Dateien aus { $provider } an, wenn du mit der Maus über diesen Tab fährst.
zen-integrations-prompt-enable = 
    .label = Aktivieren
zen-integrations-prompt-dismiss = 
    .label = Nicht mehr fragen
zen-integrations-loading = Wird geladen…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Melde dich in diesem Tab bei { $provider } an, um deine Termine hier zu sehen.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Melde dich in diesem Tab bei { $provider } an, um deine E-Mails hier zu sehen.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Melde dich in diesem Tab bei { $provider } an, um deine Seiten hier zu sehen.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Melde dich in diesem Tab bei { $provider } an, um deine Dateien hier zu sehen.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = { $provider } öffnen
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Deine Termine aus { $provider } konnten nicht abgerufen werden.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Deine E-Mails aus { $provider } konnten nicht abgerufen werden.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Deine Seiten aus { $provider } konnten nicht abgerufen werden.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Deine Dateien aus { $provider } konnten nicht abgerufen werden.
zen-integrations-retry = 
    .label = Erneut versuchen
zen-integrations-empty-messages = Keine ungelesenen E-Mails
zen-integrations-empty-pages = Keine zuletzt verwendeten Seiten
zen-integrations-empty-files = Keine zuletzt verwendeten Dateien

## A pull request's state and checks

zen-integrations-pull-draft = Entwurf
zen-integrations-pull-open = Offen
zen-integrations-pull-merged = Gemergt
zen-integrations-pull-closed = Geschlossen
zen-integrations-mail-no-subject = (Kein Betreff)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes } min
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours } h
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days } T
zen-integrations-age-just-now = Gerade eben
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] vor { $minutes } Minute
       *[other] vor { $minutes } Minuten
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] vor { $hours } Stunde
       *[other] vor { $hours } Stunden
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] vor { $days } Tag
       *[other] vor { $days } Tagen
    }
zen-integrations-context-pill = 
    .label = Zeit bis zum nächsten Meeting anzeigen

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } in { $minutes } min
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } jetzt
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } um { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } ungelesen
       *[other] { $count } ungelesen
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = in { $minutes } min
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = vor { $minutes } min
zen-integrations-pill-now = jetzt
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = { $title } beitreten
    .aria-label = Dem gleich beginnenden Videomeeting „{ $title }“ beitreten
zen-integrations-meeting-join = Beitreten
    .title = Dem Videomeeting beitreten
zen-integrations-meeting-dismiss = 
    .title = Ausblenden
    .aria-label = Dieses Meeting ausblenden
