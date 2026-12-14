# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = 새 이벤트
zen-integrations-compose-messages = 
    .title = 새 메시지
zen-integrations-compose-pages = 
    .title = 새 페이지
zen-integrations-compose-files = 
    .title = 새 파일
zen-integrations-settings = 
    .title = 설정
zen-integrations-menu-refresh = 
    .label = 새로고침
zen-integrations-menu-updated-now = 
    .label = 방급 업데이트됨
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = { $age }에 업데이트됨
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = { $provider } 열기
zen-integrations-menu-account = 
    .label = 계정
zen-integrations-menu-feedback = 
    .label = 피드백 보내기…
zen-integrations-menu-meetings = 
    .label = 회의 알림 받기
zen-integrations-menu-disable-events = 
    .label = 캘린더 미리보기 끄기
zen-integrations-menu-disable-messages = 
    .label = 메일함 미리보기 끄기
zen-integrations-menu-disable-pages = 
    .label = 페이지 미리보기 끄기
zen-integrations-menu-disable-files = 
    .label = 파일 미리보기 끄기
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = 이 탭에 마우스를 올리면 다가오는 { $provider } 일정을 볼 수 있습니다.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = 이 탭에 마우스를 올리면 읽지 않은 { $provider } 메일을 볼 수 있습니다.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = 이 탭에 마우스를 올려 최근에 쓴 { $provider } 페이지를 볼 수 있습니다.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = 이 탭에 마우스를 올려 최근에 쓴 { $provider } 파일들을 볼 수 있습니다.
zen-integrations-prompt-enable = 
    .label = 활성화
zen-integrations-prompt-dismiss = 
    .label = 다시 묻지 않기
zen-integrations-loading = 로딩중…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = 여기에서 일정을 보려면 이 탭에서 { $provider }에 로그인하세요.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = 여기에서 메일을 보려면 이 탭에서 { $provider }에 로그인하세요.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = 이 탭에서 { $provider }에 로그인하여 페이지를 보세요.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = 이 탭에서 { $provider }에 로그인하여 파일들을 보세요.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = { $provider } 열기
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = { $provider } 이벤트를 읽을 수 없습니다.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = { $provider } 메일을 읽을 수 없습니다.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = { $provider } 페이지를 읽을 수 없습니다.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = { $provider } 파일들을 읽을 수 없습니다.
zen-integrations-retry = 
    .label = 다시 시도
zen-integrations-empty-messages = 읽지 않은 메일 없음
zen-integrations-empty-pages = 최근 페이지 없음
zen-integrations-empty-files = 최근 파일 없음

## A pull request's state and checks

zen-integrations-pull-draft = 초안
zen-integrations-pull-open = 열림
zen-integrations-pull-merged = 병합됨
zen-integrations-pull-closed = 닫힘
zen-integrations-mail-no-subject = (제목 없음)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }분
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }시간
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }일
zen-integrations-age-just-now = 방금
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes }분 전
       *[other] { $minutes }분 전
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours }시간 전
       *[other] { $hours }시간 전
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days }일 전
       *[other] { $days }일 전
    }
zen-integrations-context-pill = 
    .label = 다음 미팅까지 시간 보기

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title }까지 { $minutes }분
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = 지금 { $title }
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $time }에 { $title }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count }개 읽지 않음
       *[other] { $count }개 읽지 않음
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = { $minutes }분 후
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes }분 전
zen-integrations-pill-now = 지금
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = { $title } 참가
    .aria-label = { $title }에 참가하세요, 화상 회의가 곧 시작합니다
zen-integrations-meeting-join = 참가
    .title = 화상 회의 참가
zen-integrations-meeting-dismiss = 
    .title = 무시
    .aria-label = 이 미팅 무시
