# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = 新活动
zen-integrations-compose-messages = 
    .title = 新消息
zen-integrations-compose-pages = 
    .title = 新页面
zen-integrations-compose-files = 
    .title = 新文件
zen-integrations-settings = 
    .title = 选项
zen-integrations-menu-refresh = 
    .label = 刷新
zen-integrations-menu-updated-now = 
    .label = Updated just now
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Last updated { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = 打开 { $provider }
zen-integrations-menu-account = 
    .label = 账户
zen-integrations-menu-feedback = 
    .label = 发送反馈…
zen-integrations-menu-meetings = 
    .label = Remind Me of Meetings
zen-integrations-menu-disable-events = 
    .label = 关闭日历预览
zen-integrations-menu-disable-messages = 
    .label = 关闭收件箱预览
zen-integrations-menu-disable-pages = 
    .label = 关闭页面预览
zen-integrations-menu-disable-files = 
    .label = 关闭文件预览
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = 将指针悬停在此标签页上时，显示 { $provider } 中即将进行的活动。
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = 将指针悬停在此标签页上时，显示来自 { $provider } 的未读邮件。
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = 将指针悬停在此标签页上时，显示近期的 { $provider } 页面。
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = 将指针悬停在此标签页上时，显示近期的 { $provider } 文件。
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
zen-integrations-sign-in-pages = 在此标签页中登入 { $provider } 以在此显示您的页面。
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = 在此标签页中登入 { $provider } 以在此显示您的文件。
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
zen-integrations-failed-pages = 无法读取您的 { $provider } 页面。
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = 无法读取您的 { $provider } 文件。
zen-integrations-retry = 
    .label = 重试
zen-integrations-empty-messages = 没有未读邮件
zen-integrations-empty-pages = 没有近期页面
zen-integrations-empty-files = 没有近期文件

## A pull request's state and checks

zen-integrations-pull-draft = 草稿
zen-integrations-pull-open = 开放
zen-integrations-pull-merged = 已合并
zen-integrations-pull-closed = 已关闭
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
zen-integrations-age-just-now = 刚刚
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } 分钟前
       *[other] { $minutes } 分钟前
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } 小时前
       *[other] { $hours } 小时前
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } 天前
       *[other] { $days } 天前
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
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Join { $title }
    .aria-label = Join { $title }, the video meeting about to start
zen-integrations-meeting-join = Join
    .title = Join the video meeting
zen-integrations-meeting-dismiss = 
    .title = Dismiss
    .aria-label = Dismiss this meeting
