# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = 新行程
zen-integrations-compose-messages = 
    .title = 新訊息
zen-integrations-compose-pages = 
    .title = 新頁面
zen-integrations-compose-files = 
    .title = 新檔案
zen-integrations-settings = 
    .title = 選項
zen-integrations-menu-refresh = 
    .label = 重整
zen-integrations-menu-updated-now = 
    .label = Updated just now
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Last updated { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = 開啟 { $provider }
zen-integrations-menu-account = 
    .label = 帳號
zen-integrations-menu-feedback = 
    .label = 回報意見
zen-integrations-menu-meetings = 
    .label = Remind Me of Meetings
zen-integrations-menu-disable-events = 
    .label = 關閉日曆預覽
zen-integrations-menu-disable-messages = 
    .label = 關閉收件匣預覽
zen-integrations-menu-disable-pages = 
    .label = 關閉頁面預覽
zen-integrations-menu-disable-files = 
    .label = 關閉檔案預覽
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = 滑鼠懸停於分頁時，顯示接下來的{ $provider }行程
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = 滑鼠懸停於分頁時，顯示未讀的{ $provider }郵件
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = 滑鼠懸停於分頁時，顯示近期的{ $provider }頁面
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = 滑鼠懸停於分頁時，顯示近期的{ $provider }檔案
zen-integrations-prompt-enable = 
    .label = 啟用
zen-integrations-prompt-dismiss = 
    .label = 不再問我
zen-integrations-loading = 載入中…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = 在分頁中登入至 { $provider } 可在此處顯示您的行程
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = 在分頁中登入至 { $provider } 可在此處顯示您的郵件
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = 在分頁中登入至{ $provider }可在此處顯示您的頁面
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = 在分頁中登入至{ $provider }可在此處顯示您的檔案
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = 開啟 { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = 無法載入您的{ $provider }行程
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = 無法載入您的{ $provider }郵件
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = 無法載入您的{ $provider }頁面
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = 無法載入您的{ $provider }檔案
zen-integrations-retry = 
    .label = 再試一次
zen-integrations-empty-messages = 沒有未讀信件
zen-integrations-empty-pages = 沒有近期頁面
zen-integrations-empty-files = 沒有近期檔案

## A pull request's state and checks

zen-integrations-pull-draft = 草稿
zen-integrations-pull-open = 開放審閱
zen-integrations-pull-merged = 已合併
zen-integrations-pull-closed = 已關閉
zen-integrations-mail-no-subject = (無主旨)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }分
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }小時
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }天
zen-integrations-age-just-now = 不久前
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes }分鐘
       *[other] { $minutes }分鐘前
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours }小時前
       *[other] { $hours }小時前
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days }天前
       *[other] { $days }天前
    }
zen-integrations-context-pill = 
    .label = 顯示至下一行程的時間

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title }：{ $minutes }分鐘後
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title }：現在
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title }：{ $time }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } 件未讀
       *[other] { $count } 件未讀
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = { $minutes }分鐘後
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes }分鐘前
zen-integrations-pill-now = 現在
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Join { $title }
    .aria-label = Join { $title }, the video meeting about to start
zen-integrations-meeting-join = Join
    .title = Join the video meeting
zen-integrations-meeting-dismiss = 
    .title = Dismiss
    .aria-label = Dismiss this meeting
