# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = 다른 워크스페이스
zen-panel-ui-spaces-label = 
    .label = 스페이스
zen-panel-ui-workspaces-create = 
    .label = 스페이스 만들기
zen-panel-ui-folder-create = 
    .label = 폴더 생성
zen-panel-ui-live-folder-create = 
    .label = 라이브 폴더
zen-panel-ui-new-empty-split = 
    .label = 새 분할
zen-workspaces-panel-context-delete = 
    .label = 워크스페이스 삭제
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = 이름 변경
zen-workspaces-panel-change-icon = 
    .label = 아이콘 변경
zen-workspaces-panel-context-default-profile = 
    .label = 프로필 설정
zen-workspaces-panel-unload = 
    .label = 스페이스 로드 해제
zen-workspaces-panel-unload-others = 
    .label = 다른 스페이스 언로드
zen-workspaces-change-theme = 
    .label = 테마 편집
zen-workspaces-panel-context-open = 
    .label = 워크스페이스 열기
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = 스페이스 편집
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = 스페이스
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = 보색
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = 분할보색
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = 유사색
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = 삼색
zen-panel-ui-gradient-generator-algo-floating = 
    .label = 플로팅
zen-panel-ui-gradient-click-to-add = 클릭으로 색을 추가하세요
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = 질감 스타일을 바꾸려면 클릭 또는 스와이프 하십시오
zen-workspace-creation-name = 
    .placeholder = 스페이스 이름
zen-move-tab-to-workspace-button = 
    .label = 탭 이동...
    .tooltiptext = 이 창의 모든 탭을 스페이스로 이동
zen-workspaces-panel-context-manage = 
    .label = 스페이스 관리…
zen-workspace-creation-profile = 프로필
    .tooltiptext = 프로필은 스페이스 간의 쿠키와 사이트 데이터를 분리하기 위해 사용됩니다.
zen-workspace-creation-header = 스페이스 생성
zen-workspace-creation-label = 스페이스는 탭과 세션을 정리하기 위해 사용됩니다.
zen-workspace-default-profile = 기본
zen-move-tab-profile = 
    .label = { $name } 프로필
zen-move-tab-default-profile = 
    .label = 기본 프로필
zen-move-tab-pinned = 
    .label = 고정됨
zen-move-tab-unpinned = 
    .label = 고정되지 않음
zen-workspaces-delete-workspace-title = 워크스페이스를 삭제하시겠습니까?
zen-workspaces-delete-workspace-body = 정말 { $name }을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
zen-workspaces-remote-delete-title = 동기화된 스페이스를 삭제할까요?
zen-workspaces-remote-delete-body = { $name }은 다른 기기에서 삭제되었습니다. 이 기기에서도 삭제하시겠습니까? 삭제하지 않을 경우 다른 기기에서도 복구됩니다.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = 탭을 닫았습니다! 되돌리려면 <span>{ $shortcut }</span>을 사용하세요.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = 탭 정리
    .tooltiptext = 고정되지 않은 모든 탭을 닫습니다
zen-panel-ui-workspaces-change-forward = 
    .label = 다음 스페이스
zen-panel-ui-workspaces-change-back = 
    .label = 이전 스페이스

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = 스페이스 잠금
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = 본인 확인이 될 때까지 스페이스가 숨겨짐
zen-space-lock-toggle = 
    .label = 이 스페이스 잠그기
zen-space-lock-now = 
    .label = 지금 잠그기
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = 잠긴 스페이스를 다시 열려면 윈도우 로그인 정보를 입력해 본인 확인을 완료하세요.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = 잠긴 스페이스 잠금 해제
