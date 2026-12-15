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
zen-settings-window-pane-integrations = 통합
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
zen-settings-window-toolbar-tint = 페이지 색상으로 패널 툴바 색칠
zen-settings-window-toolbar-tint-description = 분할 탭에서는 각각의 패널의 툴바가 그 페이지의 색을 가집니다.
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

zen-settings-window-tabs-header = 행동
zen-settings-window-tabs-links-in-tabs = 새 창 대신 탭에서 링크 열기
zen-settings-window-tabs-switch-to-new = 링크나 미디어를 새 탭에서 열 때 바로 열기
zen-settings-window-tabs-app-links-next-to-active = 앱의 링크를 활성 탭 바로 다음에 열기
zen-settings-window-tabs-recently-used-on-close = 탭을 닫을 때 가장 최근에 쓴 탭으로 가기
zen-settings-window-tabs-close-on-back = 이전 페이지 없이 뒤로 가면 탭 닫기
zen-settings-window-tabs-warn-on-close = 여러 탭 닫을 때 묻기
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] ⌘Q로 닫을 때 경고
        [windows] Ctrl+Shift+Q로 닫을 때 경고
       *[other] Ctrl+Q로 닫을 때 경고
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = 최근에 사용된 순으로 탭 돌기
zen-settings-window-tabs-ctrl-tab-ignore-pending = 불러와지지 않은 탭 건너뛰기
zen-settings-window-tabs-ctrl-tab-ignore-essentials = 에센셜 건너뛰기
zen-settings-window-pinned-header = 고정된 탭
zen-settings-window-pinned-restore = 시작 시 고정된 탭을 초기 페이지로 되돌리기
zen-settings-window-pinned-separate-essentials = 각 컨테이너의 에센셜 분리
zen-settings-window-integrations-description = 고정된 탭이나 에센셜에 마우스를 올려, 그 탭의 고유 세션을 읽어 새로운 것이 있는지를 볼 수 있습니다. 아무 것도 밖으로 나가지 않습니다.
zen-settings-window-integrations-enabled = 고정된 탭이나 에센셜 위에 마우스를 올려 실시간 미리보기 활성화
zen-settings-window-integrations-services-header = 서비스
zen-settings-window-integrations-calendar = 구글 캘린더 탭의 오늘의 이벤트
zen-settings-window-integrations-gmail = Gmail 탭의 읽지 않은 메일
zen-settings-window-integrations-notion = Notion 탭의 최근 페이지
zen-settings-window-integrations-figma = Figma 탭의 최근 파일
zen-settings-window-spaces-header = 스페이스
zen-settings-window-spaces-sync-pinned-only = 각 창에서 고정된 탭만 동기화
zen-settings-window-spaces-force-container = 컨테이너 탭을 열 때 컨테이너가 기본으로 설정된 스페이스로 이동
zen-settings-window-spaces-hide-default-container = 스페이스 기본 컨테이너의 표시 숨기기

## Containers

zen-settings-window-containers-description = 컨테이너는 쿠키와 로그인 상태를 따로 가집니다. 드래그해 재정렬하세요.
zen-settings-window-containers-add = 컨테이너 추가…
zen-settings-window-containers-edit = 
    .title = 수정
zen-settings-window-containers-remove = 
    .title = 제거
zen-settings-window-containers-remove-title = 이 컨테이너를 제거할까요?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] 이 컨테이너를 삭제하면 { $count }개의 컨테이너 탭이 닫힙니다.
       *[other] 이 컨테이너를 삭제하면 { $count }개의 컨테이너 탭이 닫힙니다.
    }
zen-settings-window-containers-remove-confirm = 삭제
zen-settings-window-containers-remove-cancel = 취소

## Links

zen-settings-window-little-header = 작은 { -brand-short-name }
zen-settings-window-little-description = 작은 { -brand-short-name }은 작고 간단한 { -brand-short-name } 창으로, 주 { -brand-short-name } 창에서 열고 싶지 않은 임시 링크나 다른 앱의 링크를 열기에 적합합니다.
zen-settings-window-little-global-shortcut = 단축키로 작은 { -brand-short-name }을 다른 앱에서 열기
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = 다른 앱에서 { $shortcut }을 눌러 작은 { -brand-short-name } 열기
zen-settings-window-little-external-links = 다른 앱의 링크를 작은 { -brand-short-name }에서 열기
zen-settings-window-glance-header = 글랜스
zen-settings-window-glance-description = 글랜스는 현재 탭을 떠나지 않고 링크를 미리보기로 엽니다. 링크의 빠른 확인에 유용합니다.
zen-settings-window-glance-trigger = { $shortcut }를 누른 상태로 링크를 클릭해 글랜스 열기
zen-settings-window-glance-external-links = 다른 사이트의 링크를 열 때 글랜스 열기
zen-settings-window-glance-external-links-note = 이 설정은 에센셜과 고정된 탭에서만 적용됩니다
zen-settings-window-space-routing = { -brand-short-name }에서 링크가 열릴 공간을 선택하세요.
zen-settings-window-space-routing-button = 스페이스 경로…

## Search

zen-settings-window-search-engine = 기본 검색 엔진
zen-settings-window-search-suggestions = 검색 제안 보기
zen-settings-window-search-suggestions-private = 사생활 보호 창에서도 검색 제안 보기
zen-settings-window-site-search-key = 사이트 검색을 시작하는 키
zen-settings-window-site-search-key-description = 사이트 또는 키워드를 주소막대에 입력한 후 누르세요.
zen-settings-window-site-search-key-tab = 
    .label = 탭
zen-settings-window-site-search-key-tab-or-space = 
    .label = 탭 또는 스페이스
zen-settings-window-search-engines-header = 검색 엔진
zen-settings-window-search-engines-description = 주소 막대에서 엔진 키워드를 입력해 그 엔진으로 검색랄 수 있습니다. 검색에서 제외하려면 엔진을 끄세요.
zen-settings-window-search-keyword = 
    .placeholder = 키워드
    .aria-label = 키워드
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
zen-settings-window-shortcuts-recording = 키 입력…
zen-settings-window-shortcuts-no-window = 단축키를 확인하고 변경하려면 { -brand-short-name } 창을 여세요.
zen-settings-window-shortcuts-no-results = 검색에 맞는 단축키가 없습니다.

## Sync

zen-settings-window-sync-signed-out = 어디서나 { -brand-short-name } 사용하기
zen-settings-window-sync-signed-out-description = 로그인해 스페이스, 북마크, 비밀번호 등을 기기 간 동기화할 수 있습니다.
zen-settings-window-sync-sign-in = 로그인…
zen-settings-window-sync-account-header = 계정
zen-settings-window-sync-manage-account = 계정 관리
zen-settings-window-sync-not-verified = 이 계정은 인증되어야 합니다
zen-settings-window-sync-login-failed = 로그인하여 계속 동기화 할 수 있습니다
zen-settings-window-sync-sign-in-again = 다시 로그인…
zen-settings-window-sync-header = 동기화
zen-settings-window-sync-settings = 동기화 설정…
zen-settings-window-dialog-done = 완료
zen-settings-window-dialog-close = 
    .title = 닫기
    .aria-label = 닫기
zen-settings-window-sync-off = 동기화가 꺼져 있습니다
zen-settings-window-sync-turn-on = 동기화 켜기…
zen-settings-window-sync-status = 상태
zen-settings-window-sync-status-syncing = 동기화중…
zen-settings-window-sync-status-never = 동기화되지 않음
zen-settings-window-sync-status-just-now = 방금 업데이트됨
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = { DATETIME($date, dateStyle: "medium", timeStyle: "short") }에 업데이트됨
zen-settings-window-sync-now = 지금 동기화
zen-settings-window-sync-engine-spaces = 스페이스
zen-settings-window-sync-spaces-unpinned = 고정되지 않은 탭 포함
zen-settings-window-sync-spaces-unpinned-description = 고정된 탭과 폴더 뿐만 아니라, 각 스페이스의 일반 탭까지 동기화합니다.
zen-settings-window-sync-engine-bookmarks = 북마크
zen-settings-window-sync-engine-history = 기록
zen-settings-window-sync-engine-tabs = 열린 탭
zen-settings-window-sync-engine-passwords = 비밀번호
zen-settings-window-sync-engine-addons = 애드온
zen-settings-window-sync-engine-prefs = 설정
zen-settings-window-sync-note = 동기화된 데이터는 종단 간 암호화됩니다.
zen-settings-window-sync-connect-device = 다른 기기 연결…
zen-settings-window-sync-sign-out = 로그아웃…
zen-settings-window-sync-more = 더 많은 동기화 설정…

## Advanced

zen-settings-window-browsing-header = 탐색
zen-settings-window-smooth-scroll = 부드러운 스크롤 사용
zen-settings-window-autoscroll = 자동 스크롤 사용
zen-settings-window-caret-browsing = 페이지 안에서 이동할 때 항상 커서 키 사용
zen-settings-window-find-as-you-type = 타이핑하여 텍스트 검색
zen-settings-window-media-header = 미디어
zen-settings-window-drm = DRM 제어 컨텐츠 재생
zen-settings-window-pip-toggle = Picture-In-Picture 영상 조작 보기
zen-settings-window-pip-auto = 영상 탭을 떠날 때 Picture-In-Picture를 자동으로 활성화하기
zen-settings-window-window-header = 창
zen-settings-window-haptic-feedback = 탭을 재정렬할 때 햅틱 피드백 받기
zen-settings-window-drag-from-content = 페이지 최상단에서 창 드래그
zen-settings-window-compact-flash-popup = 사이드바 축소 모드에서 탭을 변경할 때 간단하게 툴바 보여주기
zen-settings-window-performance-header = 성능
zen-settings-window-more-settings = 더 많은 설정…
