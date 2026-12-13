# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = 工作区
zen-panel-ui-spaces-label = 
    .label = 工作区
zen-panel-ui-workspaces-create = 
    .label = 创建工作区
zen-panel-ui-folder-create = 
    .label = 新建文件夹
zen-panel-ui-live-folder-create = 
    .label = 实时文件夹
zen-panel-ui-new-empty-split = 
    .label = 新建分屏
zen-workspaces-panel-context-delete = 
    .label = 删除工作区
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = 重命名…
zen-workspaces-panel-change-icon = 
    .label = 更改图标…
zen-workspaces-panel-context-default-profile = 
    .label = 设置身份
zen-workspaces-panel-unload = 
    .label = 卸载工作区
zen-workspaces-panel-unload-others = 
    .label = 卸载所有其他工作区
zen-workspaces-change-theme = 
    .label = 编辑主题
zen-workspaces-panel-context-open = 
    .label = 打开工作区
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = 编辑工作区
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = 工作区
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = 互补色
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = 分裂补色
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = 邻近色
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = 三角色
zen-panel-ui-gradient-generator-algo-floating = 
    .label = 浮动
zen-panel-ui-gradient-click-to-add = 点击添加颜色
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = 点击或滑动切换纹理样式
zen-workspace-creation-name = 
    .placeholder = 工作区名称
zen-move-tab-to-workspace-button = 
    .label = 移动到
    .tooltiptext = 将当前窗口的所有标签页移动到一个工作区
zen-workspaces-panel-context-manage = 
    .label = 管理工作区…
zen-workspace-creation-profile = 身份
    .tooltiptext = 身份用于在工作区之间分隔 Cookie 和站点数据。
zen-workspace-creation-header = 创建工作区
zen-workspace-creation-label = 工作区用于组织标签页和会话。
zen-workspace-default-profile = 默认
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-today = 
    .label = Today
zen-workspaces-delete-workspace-title = 删除工作区？
zen-workspaces-delete-workspace-body = 确定要删除 { $name } 吗？这个操作无法撤销。
zen-workspaces-remote-delete-title = 删除同步的工作区吗？
zen-workspaces-remote-delete-body = { $name } 已在另一台设备上删除。是否也从此设备删除该工作区？如果选择保留，它将在您的其他设备上恢复。
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = 标签页已关闭！按下 <span>{ $shortcut }</span> 以恢复关闭的标签页。
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = 清除
    .tooltiptext = 关闭所有未固定的标签页
zen-panel-ui-workspaces-change-forward = 
    .label = 下一个工作区
zen-panel-ui-workspaces-change-back = 
    .label = 上一个工作区

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = 锁定工作区
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = 在确认您的身份之前，隐藏此工作区
zen-space-lock-toggle = 
    .label = 锁定此工作区
zen-space-lock-now = 
    .label = 立即锁定
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = 请输入 Windows 登录信息来确认您的身份，以解锁工作区。
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = 解锁工作区
