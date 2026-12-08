# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = 설정
zen-settings-window-restart-note = { -brand-short-name }을 재시작한 후 적용됩니다

## Sidebar

zen-settings-window-pane-general = 일반
zen-settings-window-pane-appearance = 모양
zen-settings-window-pane-tabs = 탭
zen-settings-window-pane-containers = 컨테이너
zen-settings-window-pane-links = 링크
zen-settings-window-pane-search = 검색
zen-settings-window-pane-language = 언어
zen-settings-window-pane-shortcuts = 단축키
zen-settings-window-pane-advanced = 고급
zen-settings-window-filter = 
    .placeholder = 검색
zen-settings-window-filter-results = 검색 결과
zen-settings-window-filter-no-results = 검색에 맞는 설정이 없습니다.
zen-settings-window-filter-more = 더 많은 설정에서 검색
zen-settings-window-link-privacy = 개인정보 & 보안
zen-settings-window-link-passwords = 비밀번호 & 자동 채우기
zen-settings-window-link-permissions = 권한
zen-settings-window-link-accessibility = 접근성
zen-settings-window-link-mods = 모드
zen-settings-window-link-more = 더 많은 설정
zen-settings-window-link-donate = 후원
zen-settings-window-link-about = { -brand-short-name }에 대하여

## General

zen-settings-window-default-browser = { -brand-short-name }은 기본 브라우저로 가장 잘 작동합니다
zen-settings-window-default-browser-button = { -brand-short-name }를 기본 브라우저로 설정
zen-settings-window-startup-header = 시작
zen-settings-window-launch-on-login = { -brand-short-name }이 컴퓨터 시작 시 자동으로 켜지게 하기
zen-settings-window-restore-session = 이전 창과 탭 열기
zen-settings-window-continue-where-left-off = 끈 상태 그대로 다시 열기
zen-settings-window-check-default-browser = { -brand-short-name }이 기본 브라우저인지 항상 체크
zen-settings-window-downloads-header = 다운로드
zen-settings-window-download-location = 다운로드 위치
zen-settings-window-download-location-other = 
    .label = 기타…
zen-settings-window-download-location-ask = 
    .label = 항상 묻기
zen-settings-window-download-location-picker = 다운로드 폴더 선택
zen-settings-window-updates-header = 업데이트
zen-settings-window-update-version = 버전 { $version }
zen-settings-window-update-check = 업데이트 확인…
zen-settings-window-update-history = 업데이트 기록
zen-settings-window-update-history-button = 보기…

## Appearance

zen-settings-window-layout-header = 배치
zen-settings-window-layout = 도구막대 배치
zen-settings-window-layout-single = 하나의 도구막대
zen-settings-window-layout-multiple = 여러 개의 도구막대
zen-settings-window-layout-collapsed = 사이드바 축소
zen-settings-window-tabs-right = 탭을 오른쪽에 표시
zen-settings-window-newtab-button = 새 탭 버튼을 탭 목록에 표시
zen-settings-window-newtab-button-top = 새 탭 버튼을 탭 목록 맨 위에 표시
zen-settings-window-toolbar-tint = Tint pane toolbars with the page color
zen-settings-window-toolbar-tint-description = In split view, each pane’s toolbar takes the color of its page.
zen-settings-window-backdrop-header = 창
zen-settings-window-backdrop = 창 재질
zen-settings-window-backdrop-description = { -brand-short-name } 창 뒤에 그릴 재질
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = 아크릴

## Tabs

zen-settings-window-tabs-header = Behavior
zen-settings-window-tabs-links-in-tabs = Open links in tabs instead of new windows
zen-settings-window-tabs-switch-to-new = When opening links or media in a new tab, switch to it immediately
zen-settings-window-tabs-app-links-next-to-active = Open links from apps next to your active tab
zen-settings-window-tabs-recently-used-on-close = Go to the most recently used tab when closing a tab
zen-settings-window-tabs-close-on-back = Close a tab when going back with no history
zen-settings-window-tabs-warn-on-close = Ask before closing multiple tabs
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Warn before quitting with ⌘Q
        [windows] Warn before quitting with Ctrl+Shift+Q
       *[other] Warn before quitting with Ctrl+Q
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = Cycle through tabs in recently used order
zen-settings-window-tabs-ctrl-tab-ignore-pending = Skip tabs that aren’t loaded
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Skip Essentials
zen-settings-window-pinned-header = Pinned Tabs
zen-settings-window-pinned-restore = Restore pinned tabs to their pinned page on startup
zen-settings-window-pinned-separate-essentials = Keep separate Essentials for each container
zen-settings-window-spaces-header = Spaces
zen-settings-window-spaces-sync-pinned-only = Only sync pinned tabs between windows
zen-settings-window-spaces-force-container = Switch to the space where a container is set as default when opening container tabs
zen-settings-window-spaces-hide-default-container = Hide the container indicator for a space’s default container

## Containers

zen-settings-window-containers-description = Containers keep cookies and logins separate. Drag to reorder them.
zen-settings-window-containers-add = Add Container…
zen-settings-window-containers-edit = 
    .title = Edit
zen-settings-window-containers-remove = 
    .title = Remove
zen-settings-window-containers-remove-title = Remove this container?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] Removing this container closes { $count } container tab.
       *[other] Removing this container closes { $count } container tabs.
    }
zen-settings-window-containers-remove-confirm = Remove
zen-settings-window-containers-remove-cancel = Cancel

## Links

zen-settings-window-little-header = Little { -brand-short-name }
zen-settings-window-little-description = Little { -brand-short-name } is a smaller, simpler { -brand-short-name } window, perfect for links from other apps or temporary links you don’t want in the main { -brand-short-name } window.
zen-settings-window-little-global-shortcut = Open Little { -brand-short-name } with its shortcut from any app
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Open Little { -brand-short-name } when I press { $shortcut } in any app
zen-settings-window-little-external-links = Links from other apps open in Little { -brand-short-name }
zen-settings-window-glance-header = Glance
zen-settings-window-glance-description = Glance opens a link in a preview on top of the current tab. It’s perfect for quick lookups.
zen-settings-window-glance-trigger = Open Glance when clicking on links with { $shortcut } held
zen-settings-window-glance-external-links = Open Glance when clicking on links to other sites
zen-settings-window-glance-external-links-note = This only affects Essentials and pinned tabs
zen-settings-window-space-routing = Choose where links open inside { -brand-short-name }.
zen-settings-window-space-routing-button = Space Routing…

## Search

zen-settings-window-search-engine = Default search engine
zen-settings-window-search-suggestions = Show search suggestions
zen-settings-window-search-suggestions-private = Show search suggestions in private windows
zen-settings-window-search-engines-header = Search Engines
zen-settings-window-search-engines-description = Type an engine’s keyword in the address bar to search with it. Turn an engine off to hide it from search.
zen-settings-window-search-keyword = 
    .placeholder = Keyword
    .aria-label = Keyword
zen-settings-window-search-engine-remove = 
    .title = 삭제
zen-settings-window-search-add = 검색 엔진 추가…
zen-settings-window-search-restore = 기본값으로 재설정

## Language

zen-settings-window-language = { -brand-short-name } 언어
zen-settings-window-language-note = 이 설정을 변경하면 웹사이트가 사용자를 추적하기 더 쉬워집니다.
zen-settings-window-language-more = 
    .label = 더 많은 언어…
zen-settings-window-website-languages = 웹사이트에 선호되는 언어
zen-settings-window-website-languages-button = 선택…
zen-settings-window-translations-header = 번역
zen-settings-window-translations-enabled = 웹 페이지 번역
zen-settings-window-translations-offer = 다른 언어인 페이지를 번역할지 묻기
zen-settings-window-translations-languages = 항상 번역하거나 번역하지 않을 언어
zen-settings-window-translations-button = 번역 설정…
zen-settings-window-spelling-header = 맞춤법 검사
zen-settings-window-spellcheck = 입력할 때 맞춤법을 검사
zen-settings-window-dictionaries = 사전
zen-settings-window-dictionaries-download = 사전 다운로드…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = 기능 이름 또는 단축키 입력
zen-settings-window-shortcuts-header = 키보드 단축키
zen-settings-window-shortcuts-description = 단축키를 선택하고 키를 클릭해 새 단축키를 기록합니다. Delete를 누르면 제거되고, Escape로 취소할 수 있습니다.
zen-settings-window-shortcuts-customized = 사용자 단축키
zen-settings-window-shortcuts-conflict = 
    .aria-label = 웹사이트가 같은 단축키를 사용할 경우
zen-settings-window-shortcuts-conflict-both = 
    .label = 둘 다 사용
zen-settings-window-shortcuts-conflict-zen = 
    .label = { -brand-short-name } 우선
zen-settings-window-shortcuts-conflict-website = 
    .label = 웹사이트 우선
zen-settings-window-shortcuts-conflict-both-description = 단축키를 한 번 눌러 웹사이트의 단축키를 사용합니다. 두번 누르면 { -brand-short-name }의 단축키가 사용됩니다.
zen-settings-window-shortcuts-conflict-zen-description = 웹사이트가 같은 단축키를 사용하면, { -brand-short-name }의 단축키가 항상 실행됩니다.
zen-settings-window-shortcuts-conflict-website-description = 웹사이트가 같은 단출키를 사용하면, 웹사이트의 단축키가 항상 실행됩니다.
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name }이 항상 이 단축키를 실행해, 웹사이트의 단축키가 실행될 수 없습니다.
zen-settings-window-shortcuts-reset-one = 단축키를 기본값으로 재설정
zen-settings-window-shortcuts-more = •••
    .title = 추가
zen-settings-window-shortcuts-menu-remove = 
    .label = 단축키 제거
zen-settings-window-shortcuts-menu-reset-all = 
    .label = 모든 단축키 재설정
zen-settings-window-shortcuts-menu-extensions = 
    .label = 확장 프로그램 단축키…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Press keys…
zen-settings-window-shortcuts-no-window = Open a { -brand-short-name } window to see and change its shortcuts.
zen-settings-window-shortcuts-no-results = No shortcuts match your search.

## Sync

zen-settings-window-sync-signed-out = Take { -brand-short-name } with you
zen-settings-window-sync-signed-out-description = Sign in to sync your spaces, bookmarks, passwords and more across devices.
zen-settings-window-sync-sign-in = Sign In…
zen-settings-window-sync-account-header = Account
zen-settings-window-sync-manage-account = Manage Account
zen-settings-window-sync-not-verified = This account needs to be verified
zen-settings-window-sync-login-failed = Sign in again to keep syncing
zen-settings-window-sync-sign-in-again = Sign In Again…
zen-settings-window-sync-header = Sync
zen-settings-window-sync-settings = Sync Settings…
zen-settings-window-dialog-done = Done
zen-settings-window-dialog-close = 
    .title = Close
    .aria-label = Close
zen-settings-window-sync-off = Sync is turned off
zen-settings-window-sync-turn-on = Turn On Sync…
zen-settings-window-sync-status = Status
zen-settings-window-sync-status-syncing = Syncing…
zen-settings-window-sync-status-never = Not synced yet
zen-settings-window-sync-status-just-now = Updated just now
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Updated { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Sync Now
zen-settings-window-sync-engine-spaces = Spaces
zen-settings-window-sync-spaces-unpinned = Include unpinned tabs
zen-settings-window-sync-spaces-unpinned-description = Also sync the regular tabs of each space, not just your pinned tabs and folders.
zen-settings-window-sync-engine-bookmarks = Bookmarks
zen-settings-window-sync-engine-history = History
zen-settings-window-sync-engine-tabs = Open tabs
zen-settings-window-sync-engine-passwords = Passwords
zen-settings-window-sync-engine-addons = Add-ons
zen-settings-window-sync-engine-prefs = Settings
zen-settings-window-sync-note = Synced data is end-to-end encrypted.
zen-settings-window-sync-connect-device = Connect Another Device…
zen-settings-window-sync-sign-out = Sign Out…
zen-settings-window-sync-more = More Sync Settings…

## Advanced

zen-settings-window-browsing-header = Browsing
zen-settings-window-smooth-scroll = Use smooth scrolling
zen-settings-window-autoscroll = Use autoscrolling
zen-settings-window-caret-browsing = Always use the cursor keys to navigate within pages
zen-settings-window-find-as-you-type = Search for text when you start typing
zen-settings-window-media-header = Media
zen-settings-window-drm = Play DRM-controlled content
zen-settings-window-pip-toggle = Show picture-in-picture video controls
zen-settings-window-pip-auto = Enable picture-in-picture when you leave a video tab
zen-settings-window-window-header = Window
zen-settings-window-haptic-feedback = Haptic feedback when reordering tabs
zen-settings-window-drag-from-content = Drag the window from the top of the page
zen-settings-window-compact-flash-popup = Briefly show the toolbar when switching tabs in compact mode
zen-settings-window-performance-header = Performance
zen-settings-window-more-settings = More Settings…
zen-settings-window-local-developer-mode = Local Developer Mode
zen-settings-window-local-developer-mode-description = Show a developer toolbar above pages served from localhost.
