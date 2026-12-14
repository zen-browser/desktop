# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = New event
zen-integrations-compose-messages = 
    .title = New message
zen-integrations-compose-pages = 
    .title = New page
zen-integrations-compose-files = 
    .title = New file
zen-integrations-settings = 
    .title = Options
zen-integrations-menu-refresh = 
    .label = Refresh
zen-integrations-menu-updated-now = 
    .label = Updated just now
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Last updated { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Open { $provider }
zen-integrations-menu-account = 
    .label = Account
zen-integrations-menu-feedback = 
    .label = Send Feedback…
zen-integrations-menu-meetings = 
    .label = Remind Me of Meetings
zen-integrations-menu-disable-events = 
    .label = Turn Off Calendar Previews
zen-integrations-menu-disable-messages = 
    .label = Turn Off Inbox Previews
zen-integrations-menu-disable-pages = 
    .label = Turn Off Page Previews
zen-integrations-menu-disable-files = 
    .label = Turn Off File Previews
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = See your upcoming { $provider } events when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = See your unread { $provider } mail when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = See your recent { $provider } pages when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = See your recent { $provider } files when you hover this tab.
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
zen-integrations-sign-in-pages = Sign in to { $provider } in this tab to see your pages here.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Sign in to { $provider } in this tab to see your files here.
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
zen-integrations-failed-pages = Couldn’t read your { $provider } pages.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Couldn’t read your { $provider } files.
zen-integrations-retry = 
    .label = Try again
zen-integrations-empty-messages = No unread mail
zen-integrations-empty-pages = No recent pages
zen-integrations-empty-files = No recent files

## A pull request's state and checks

zen-integrations-pull-draft = Draft
zen-integrations-pull-open = Open
zen-integrations-pull-merged = Merged
zen-integrations-pull-closed = Closed
zen-integrations-mail-no-subject = (No subject)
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
    .label = Show Time to Next Meeting

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } in { $minutes }m
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } now
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } at { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } unread
       *[other] { $count } unread
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = in { $minutes }m
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes }m ago
zen-integrations-pill-now = now
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Join { $title }
    .aria-label = Join { $title }, the video meeting about to start
zen-integrations-meeting-join = Join
    .title = Join the video meeting
zen-integrations-meeting-dismiss = 
    .title = Dismiss
    .aria-label = Dismiss this meeting
