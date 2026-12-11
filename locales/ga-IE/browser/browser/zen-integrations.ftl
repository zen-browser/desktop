# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Imeacht nua
zen-integrations-compose-messages = 
    .title = Teachtaireacht nua
zen-integrations-compose-pages = 
    .title = New page
zen-integrations-compose-files = 
    .title = New file
zen-integrations-settings = 
    .title = Roghanna
zen-integrations-menu-refresh = 
    .label = Athnuaigh
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Oscail { $provider }
zen-integrations-menu-account = 
    .label = Cuntas
zen-integrations-menu-feedback = 
    .label = Seol aiseolas…
zen-integrations-menu-disable-events = 
    .label = Múch Réamhamhairc Féilire
zen-integrations-menu-disable-messages = 
    .label = Múch Réamhamhairc an Bhosca Isteach
zen-integrations-menu-disable-pages = 
    .label = Turn Off Page Previews
zen-integrations-menu-disable-files = 
    .label = Turn Off File Previews
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Féach ar na himeachtaí { $provider } atá le teacht agat nuair a bhogann tú an cúrsóir os cionn an chluaisín seo.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Féach ar do ríomhphoist neamhléite ó { $provider } nuair a bhogann tú an cúrsóir os cionn an chluaisín seo.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = See your recent { $provider } pages when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = See your recent { $provider } files when you hover this tab.
zen-integrations-prompt-enable = 
    .label = Cumasaigh
zen-integrations-prompt-dismiss = 
    .label = Ná fiafraigh arís
zen-integrations-loading = Á luchtú…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Sín isteach i { $provider } sa chluaisín seo chun d’imeachtaí a fheiceáil anseo.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Sín isteach i { $provider } sa chluaisín seo chun do phost a fheiceáil anseo.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Sign in to { $provider } in this tab to see your pages here.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Sign in to { $provider } in this tab to see your files here.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Oscail { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Níorbh fhéidir imeachtaí do { $provider } a léamh.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Níorbh fhéidir do ríomhphost ó { $provider } a léamh.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Couldn’t read your { $provider } pages.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Couldn’t read your { $provider } files.
zen-integrations-retry = 
    .label = Bain triail as arís

## A pull request's state and checks

zen-integrations-pull-draft = Draft
zen-integrations-pull-open = Open
zen-integrations-pull-merged = Merged
zen-integrations-pull-closed = Closed
zen-integrations-mail-no-subject = (Gan ábhar)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }nóim
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }uair
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }lá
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
    .label = Taispeáin an t-am go dtí an chéad chruinniú eile

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } i { $minutes }nóim
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } anois
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } ag { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } gan léamh
       *[other] { $count } gan léamh
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = i { $minutes }nóim
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes } nóim ó shin
zen-integrations-pill-now = anois
zen-integrations-join-meeting = 
    .label = Join meeting
    .aria-label = Join the video meeting that is on now
