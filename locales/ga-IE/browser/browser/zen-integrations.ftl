# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Imeacht nua
zen-integrations-compose-messages = 
    .title = Teachtaireacht nua
zen-integrations-compose-pages = 
    .title = Leathanach nua
zen-integrations-compose-files = 
    .title = Comhad nua
zen-integrations-settings = 
    .title = Roghanna
zen-integrations-menu-refresh = 
    .label = Athnuaigh
zen-integrations-menu-updated-now = 
    .label = Nuashonraithe díreach anois
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Nuashonraithe go deireanach { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Oscail { $provider }
zen-integrations-menu-account = 
    .label = Cuntas
zen-integrations-menu-feedback = 
    .label = Seol aiseolas…
zen-integrations-menu-meetings = 
    .label = Cuir i gcuimhne dom faoi chruinnithe
zen-integrations-menu-disable-events = 
    .label = Múch Réamhamhairc Féilire
zen-integrations-menu-disable-messages = 
    .label = Múch Réamhamhairc an Bhosca Isteach
zen-integrations-menu-disable-pages = 
    .label = Múch Réamhamhairc Leathanach
zen-integrations-menu-disable-files = 
    .label = Múch Réamhamhairc ar Chomhaid
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Féach ar na himeachtaí { $provider } atá le teacht agat nuair a bhogann tú an cúrsóir os cionn an chluaisín seo.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Féach ar do ríomhphoist neamhléite ó { $provider } nuair a bhogann tú an cúrsóir os cionn an chluaisín seo.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Féach ar do leathanaigh { $provider } le déanaí nuair a bhogann tú an cúrsóir os cionn an chluaisín seo.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Féach ar do chomhaid { $provider } le déanaí nuair a bhogann tú an cúrsóir os cionn an chluaisín seo.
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
zen-integrations-sign-in-pages = Sín isteach le { $provider } sa chluaisín seo chun do leathanaigh a fheiceáil anseo.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Sín isteach i { $provider } sa chluaisín seo chun do chomhaid a fheiceáil anseo.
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
zen-integrations-failed-pages = Níorbh fhéidir do leathanaigh { $provider } a léamh.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Níorbh fhéidir do chuid comhad { $provider } a léamh.
zen-integrations-retry = 
    .label = Bain triail as arís
zen-integrations-empty-messages = Gan ríomhphoist neamhléite
zen-integrations-empty-pages = Gan leathanaigh le déanaí
zen-integrations-empty-files = Gan comhaid le déanaí

## A pull request's state and checks

zen-integrations-pull-draft = Dréacht
zen-integrations-pull-open = Oscailte
zen-integrations-pull-merged = Cumaiscthe
zen-integrations-pull-closed = Dúnta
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
zen-integrations-age-just-now = Díreach anois
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } nóiméad ó shin
       *[other] { $minutes } nóiméad ó shin
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } uair an chloig ó shin
       *[other] { $hours } uair an chloig ó shin
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } lá ó shin
       *[other] { $days } lá ó shin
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
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Glac páirt i { $title }
    .aria-label = Glac páirt i { $title }, an cruinniú físe atá ar tí tosú
zen-integrations-meeting-join = Glac páirt
    .title = Glac páirt sa chruinniú físe
zen-integrations-meeting-dismiss = 
    .title = Diúltaigh
    .aria-label = Cuir deireadh leis an gcruinniú seo
