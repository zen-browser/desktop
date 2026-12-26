# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Nouvel événement
zen-integrations-compose-messages = 
    .title = Nouveau message
zen-integrations-compose-pages = 
    .title = Nouvelle page
zen-integrations-compose-files = 
    .title = Nouveau fichier
zen-integrations-settings = 
    .title = Options
zen-integrations-menu-refresh = 
    .label = Actualiser
zen-integrations-menu-updated-now = 
    .label = Mis à jour à l'instant
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Dernière mise à jour { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Ouvrir { $provider }
zen-integrations-menu-account = 
    .label = Compte
zen-integrations-menu-feedback = 
    .label = Envoyer des commentaires
zen-integrations-menu-meetings = 
    .label = Me rappeler les réunions
zen-integrations-menu-disable-events = 
    .label = Désactiver les aperçus du calendrier
zen-integrations-menu-disable-messages = 
    .label = Désactiver les aperçus de la boîte de réception
zen-integrations-menu-disable-pages = 
    .label = Désactiver les aperçus de la page
zen-integrations-menu-disable-files = 
    .label = Désactiver les aperçus des fichiers
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Voyez vos événements { $provider } à venir lorsque vous survolez cet onglet.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Voyez votre courrier { $provider } non lu lorsque vous survolez cet onglet.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Voyez vos pages récentes { $provider } lorsque vous survolez cet onglet.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Voyez vos fichiers récents { $provider } lorsque vous passez sur cet onglet.
zen-integrations-prompt-enable = 
    .label = Activer
zen-integrations-prompt-dismiss = 
    .label = Ne plus demander
zen-integrations-loading = Chargement…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Connectez-vous à { $provider } dans cet onglet pour voir vos événements ici.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Connectez-vous à { $provider } dans cet onglet pour voir votre courrier ici.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Connectez-vous à { $provider } dans cet onglet pour voir vos pages ici.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Connectez-vous à { $provider } dans cet onglet pour voir vos fichiers ici.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Ouvrir { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Impossible de lire vos événements { $provider}.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Impossible de lire votre courrier { $provider}.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Impossible de lire vos pages { $provider}.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Impossible de lire vos fichiers { $provider}.
zen-integrations-retry = 
    .label = Réessayer
zen-integrations-empty-messages = Aucun courrier à lire
zen-integrations-empty-pages = Aucune page récente
zen-integrations-empty-files = Aucun fichier récent

## A pull request's state and checks

zen-integrations-pull-draft = Brouillon
zen-integrations-pull-open = Ouvrir
zen-integrations-pull-merged = Fusionné
zen-integrations-pull-closed = Fermé
zen-integrations-mail-no-subject = (Aucun objet)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }min
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }h
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }j
zen-integrations-age-just-now = À l'instant
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [une] Il y a { $minutes } minute
       *[autre] Il y a { $minutes } minutes
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] Il y a { $hours } heure
       *[other] Il y a { $hours } heures
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] Il y a { $days } jour
       *[other] Il y a { $days } jours
    }
zen-integrations-context-pill = 
    .label = Afficher l'heure de la prochaine réunion

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } dans { $minutes }min
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } maintenant
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } à { $time}
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } non lu
       *[other] { $count } non lus
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = dans { $minutes }min
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = il y a { $minutes }min
zen-integrations-pill-now = maintenant
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Rejoindre { $title}
    .aria-label = Rejoindre { $title }, la réunion vidéo est sur le point de commencer
zen-integrations-meeting-join = Rejoindre
    .title = Rejoindre la réunion vidéo
zen-integrations-meeting-dismiss = 
    .title = Rejeter
    .aria-label = Rejeter cette réunion
