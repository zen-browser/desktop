# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = 右侧标签页
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = 简洁模式
zen-toolbar-context-compact-mode-enable = 
    .label = 启用简洁模式
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = 隐藏侧边栏
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = 隐藏工具栏
zen-toolbar-context-compact-mode-hide-both = 
    .label = 两者都隐藏
    .accesskey = H
zen-toolbar-context-move-to-folder = 
    .label = 移动到文件夹…
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = 新建文件夹
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = 粘贴并搜索
zen-scroll-to-selected-tab = 
    .tooltiptext = 滚动到选中的标签页
    .aria-label = 滚动到选中的标签页
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = 展开侧边栏
sidebar-zen-create-new = 
    .label = 新建
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] 卸载并切换到标签页
           *[other] 卸载 { $tabCount } 个标签页并切换到首个
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] 重置并固定标签页
           *[other] 重置并固定 { $tabCount } 个标签页
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] 返回标签页
        [zen-default-pinned-cmd] 从标签页分离
       *[other] { $tabSubtitle }
    }
