# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = 탭을 우측으로 놓기
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = 사이드바 축소 모드
zen-toolbar-context-compact-mode-enable = 
    .label = 사이드바 축소 모드 활성화
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = 사이드바 숨기기
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = 툴바 숨기기
zen-toolbar-context-compact-mode-hide-both = 
    .label = 둘 다 숨기기
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = 폴더로 옮기기...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = 새 폴더
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = 붙여넣기 & 검색
zen-scroll-to-selected-tab = 
    .tooltiptext = 선택된 탭으로 스크롤
    .aria-label = 선택된 탭으로 스크롤
zen-scroll-to-selected-tab-label = 
    .value = 탭으로 스크롤
sidebar-zen-expand = 
    .label = 사이드바 확장
sidebar-zen-create-new = 
    .label = 새로 만들기...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] 언로드 후 탭 변경
           *[other] { $tabCount }개 탭 언로드 후 첫 번째 탭으로 변경
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] 탭 초기화 후 고정
           *[other] { $tabCount }개 탭 초기화 후 고정
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] 고정된 URL로 돌아가기
        [zen-default-pinned-cmd] 고정된 탭에서 분리
       *[other] { $tabSubtitle }
    }
