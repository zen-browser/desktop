# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = 현재 프로필
unified-extensions-description = 확장 프로그램은 { -brand-short-name }에 더 많은 추가 기능을 제공하는 데 사용됩니다.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] 에센셜 탭 초기화
           *[false] 고정된 탭 초기화
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = 에센셜
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }개 추가됨
tab-context-zen-remove-essential = 
    .label = 에센셜에서 제거하기
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] 에센셜 URL 편집
           *[false] 고정된 탭 URL 편집
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = 현재 URL로 변경
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = 편집…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] 에센셜을 초기화하면 이 페이지로 돌아옵니다.
           *[false] 탭을 초기화하면 이 페이지로 돌아옵니다.
        }
tab-context-zen-edit-title = 
    .label = 라벨 편집...
tab-context-zen-edit-icon = 
    .label = 아이콘 편집...
zen-themes-corrupted = { -brand-short-name } 모드 파일이 손상되었습니다. 기본 테마로 재설정되었습니다.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    새 탭 페이지가 필요 없는 새로운 주소 표시줄이 활성화 되었습니다.<br/><br/>
    새 탭을 열어서 새로운 URL 바를 만나보세요!
zen-disable = 비활성화
pictureinpicture-minimize-btn = 
    .aria-label = 최소화
    .tooltip = 최소화
zen-panel-ui-gradient-generator-custom-color = 커스텀 색상
zen-copy-urls-confirmation =
    { $count ->
        [1] 현재 URL을 복사했습니다!
       *[other] { $count }개 URL을 복사했습니다!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] 현재 URL을 마크다운으로 복사했습니다!
       *[other] { $count }개 URL을 마크다운으로 복사했습니다!
    }
zen-general-cancel-label = 
    .label = 취소
zen-general-confirm = 
    .label = 확인
zen-pinned-tab-replaced = 고정 URL이 현재 URL로 변경되었습니다!
zen-pinned-tab-url-edited = 고정된 탭 URL이 변경되었습니다!
zen-pinned-tab-url-invalid = 올바른 URL 형식이 아닙니다.
zen-pinned-tab-edit-url-title = 고정된 탭 URL 편집
zen-pinned-tab-edit-url-label = 이 고정된 탭이 고정할 URL을 입력하세요:
zen-tabs-renamed = 탭의 이름이 성공적으로 변경되었습니다!
zen-background-tab-opened-toast = 새 백그라운드 탭이 열렸습니다!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = 워크스페이스 이름이 변경되었습니다!
zen-split-view-limit-toast = 패널을 더 추가할 수 없습니다!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span>를 다시 입력해 { $action }
zen-shortcut-blocked-toast-default-action = { -brand-short-name }에서 쓰기
zen-sidebar-drag-collapsed-toast = 사이드바가 숨겨져 있습니다! <span>{ $shortcut }</span>으로 사이드바를 되돌릴 수 있습니다.
zen-toggle-compact-mode-button = 
    .label = 사이드바 축소 모드
    .tooltiptext = 사이드바 축소 토글

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = 더 알아보기
zen-close-label = 닫기
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = 검색...
zen-icons-picker-emoji = 
    .label = 이모티콘
zen-icons-picker-svg = 
    .label = 아이콘
zen-emojis-picker-search = 
    .placeholder = 이모지 검색
urlbar-search-mode-zen_actions = 액션
urlbar-search-mode-workspaces = 스페이스
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = { $name }에서 검색
zen-site-search-hint-key = 탭 키를 누르세요
zen-site-search-hint-key-or-space = 탭 또는 스페이스 키를 누르세요
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = { $name }에서 "{ $query }" 검색
zen-site-data-settings = 설정
zen-generic-manage = 관리
zen-generic-more = 더 보기
zen-generic-next = 다음
zen-essentials-promo-label = 에센셜에 추가
zen-essentials-promo-sublabel = 가장 좋아하는 탭을 바로 열 수 있게
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = 허용됨
zen-site-data-setting-block = 금지됨
zen-site-data-protections-enabled = 활성화됨
zen-site-data-protections-disabled = 비활성화됨
zen-site-data-security-info-extension = 
    .label = 확장
zen-site-data-security-info-secure = 
    .label = 안전함
zen-site-data-security-info-not-secure = 
    .label = 안전하지 않음
zen-site-data-manage-addons = 
    .label = 확장 프로그램 관리
zen-site-data-get-addons = 
    .label = 확장 프로그램 추가
zen-site-data-site-settings = 
    .label = 모든 사이트 설정
zen-site-data-header-share = 
    .tooltiptext = 이 페이지 공유
zen-site-data-header-boost = 
    .tooltiptext = 부스트 만들기
zen-site-data-header-reader-mode = 
    .tooltiptext = 읽기 모드 켜기
zen-site-data-header-screenshot = 
    .tooltiptext = 화면 캡쳐
zen-site-data-header-bookmark = 
    .tooltiptext = 이 페이지 북마크
zen-browser-toolbar = 
    .aria-label = 페이지 툴바
zen-browser-toolbar-url = 
    .tooltiptext = 주소 수정
zen-browser-toolbar-input = 
    .aria-label = 주소
    .placeholder = 주소 입력
zen-browser-toolbar-portrait = 
    .tooltiptext = 수직 모드로 캡쳐
zen-browser-toolbar-screenshot = 
    .tooltiptext = 스크린샷 찍기
zen-browser-toolbar-capture = 
    .aria-label = 수직 캡쳐
zen-browser-toolbar-capture-plain = 
    .tooltiptext = 기본 배경
zen-browser-toolbar-capture-hue = 
    .aria-label = 배경 색상
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = 바탕화면 배경
zen-browser-toolbar-capture-copy = 
    .label = 수직 모드로 캡쳐
zen-browser-toolbar-capture-copied-toast = 스크린샷이 클립보드로 복사되었습니다!
zen-browser-toolbar-menu-copy-url = 
    .label = URL 복사
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = 확장 프로그램 관리…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = 전체 URL 보기
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = 전체 URL 숨기기
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = 웹 콘솔 열기
zen-browser-toolbar-network = 
    .tooltiptext = 네트워크 패널 열기
zen-browser-toolbar-inspector = 
    .tooltiptext = 검사기 열기
zen-browser-toolbar-site-info = 
    .tooltiptext = 사이트 정보
zen-browser-toolbar-rearrange = 
    .tooltiptext = 드래그하여 재배치
zen-browser-toolbar-layout = 
    .tooltiptext = 분할 탭 레이아웃
zen-browser-toolbar-unsplit = 
    .tooltiptext = 탭 닫기
zen-urlbar-copy-url-button = 
    .tooltiptext = URL 복사
zen-site-data-setting-site-protection = 추적 보호
zen-site-data-setting-developer-mode = 개발자 모드

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = 애드온, 권한, 그리고 더 많은 것을 위한 새로운 곳
zen-site-data-panel-feature-callout-subtitle = 아이콘을 클릭해 사이트 설정, 보안 정보 조회, 확장 프로그램 접근, 기타 행동을 수행할 수 있습니다.
zen-developer-mode-callout-title = 이 사이트에서 개발자 모드
zen-developer-mode-callout-subtitle = 로컬 사이트는 이 툴바를 가집니다. 아무 사이트의 사이트 정보 패널에서 끌 수 있습니다.
zen-developer-mode-callout-disable = 이 사이트에 대해 끄기
zen-developer-mode-callout-keep = 계속 켜 놓기
zen-open-link-in-glance = 
    .label = 글랜스로 링크 열기
    .accesskey = G
zen-sidebar-notification-updated-heading = 업데이트 완료!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = { -brand-short-name }의 새로운 기능
zen-sidebar-notification-updated-tooltip = 
    .title = 업데이트 기록 보기
zen-sidebar-notification-donate-label = { -brand-short-name } 후원
zen-sidebar-notification-donate-tooltip = 
    .title = 프로젝트에 후원하기
zen-sidebar-notification-restart-safe-mode-label = 무언가 고장났나요?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = 안전 모드로 다시 시작
zen-window-sync-migration-dialog-title = 창을 동기화 상태로 유지
zen-window-sync-migration-dialog-message = Zen이 이제 같은 기기에서 창을 동기화합니다. 한 창에서의 변경이 다른 창에서도 즉시 적용됩니다.
zen-window-sync-migration-dialog-learn-more = 더 알아보기
zen-window-sync-migration-dialog-accept = 알겠습니다
zen-appmenu-new-blank-window = 
    .label = 새 빈 창
zen-appmenu-new-little-window = 
    .label = 새 작은 창
zen-little-window-open-in-space = <b data-l10n-name="space">{ $space }</b>에서 열기
zen-little-window-open-in-new-window = { -brand-short-name }에서 열기
zen-little-window-choose-space = 
    .tooltiptext = 스페이스 선택
zen-little-window-title = 작은 창
zen-little-window-intro-title = <i data-l10n-name="name">작은 창</i>으로 열림
zen-little-window-intro-description = “...에서 열기”를 클릭해 이 페이지를 큰 창으로 옮기거나, { $shortcut }으로 닫을 수 있습니다
zen-little-window-shortcut-notice-title = 
    .value = 이 단축키는 어떤 앱에서든 작은 { -brand-short-name }을 엽니다.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } 단축키는 어떤 앱에서든 작은 { -brand-short-name }을 엽니다.
zen-little-window-shortcut-notice-description = 
    .value = 지금 끌 수도 있고, 나중에 설정에서 끌 수도 있습니다.
zen-little-window-shortcut-notice-turn-off = 
    .label = 끄기
zen-little-window-shortcut-notice-dismiss = 
    .label = 무시
zen-little-window-download-source = 
    .value = { $host }에서 옴
