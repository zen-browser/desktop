# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = 新活动
zen-integrations-compose-messages = 
    .title = 新消息
zen-integrations-compose-pages = 
    .title = New page
zen-integrations-compose-files = 
    .title = New file
zen-integrations-settings = 
    .title = 选项
zen-integrations-menu-refresh = 
    .label = 刷新
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = 打开 { $provider }
zen-integrations-menu-account = 
    .label = 账户
zen-integrations-menu-feedback = 
    .label = 发送反馈…
zen-integrations-menu-disable-events = 
    .label = 关闭日历预览
zen-integrations-menu-disable-messages = 
    .label = 关闭收件箱预览
zen-integrations-menu-disable-pages = 
    .label = Turn Off Page Previews
zen-integrations-menu-disable-files = 
    .label = Turn Off File Previews
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = 将指针悬停在此标签页上时，显示 { $provider } 中即将进行的活动。
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = 将指针悬停在此标签页上时，显示来自 { $provider } 的未读邮件。
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = See your recent { $provider } pages when you hover this tab.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = See your recent { $provider } files when you hover this tab.
zen-integrations-prompt-enable = 
    .label = 启用
zen-integrations-prompt-dismiss = 
    .label = 不再询问
zen-integrations-loading = 正在加载…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = 在此标签页中登入 { $provider } 以在此显示您的活动。
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = 在此标签页中登入 { $provider } 以在此显示您的邮件。
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Sign in to { $provider } in this tab to see your pages here.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Sign in to { $provider } in this tab to see your files here.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = 打开 { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = 无法读取您的 { $provider } 活动。
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = 无法读取您的 { $provider } 邮件。
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Couldn’t read your { $provider } pages.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Couldn’t read your { $provider } files.
zen-integrations-retry = 
    .label = 重试

## A pull request's state and checks

zen-integrations-pull-draft = Draft
zen-integrations-pull-open = Open
zen-integrations-pull-merged = Merged
zen-integrations-pull-closed = Closed
zen-integrations-mail-no-subject = （无主题）
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes } 分钟
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours } 小时
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days } 天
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
    .label = 显示至下一次活动的时间

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } 于 { $minutes } 分钟后
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } 正在进行
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } 于 { $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } 件未读
       *[other] { $count } 件未读
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = 于 { $minutes } 分钟后
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes } 分钟前
zen-integrations-pill-now = 正在进行
zen-integrations-join-meeting = 
    .label = Join meeting
    .aria-label = Join the video meeting that is on now
