# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = 工作區
zen-panel-ui-spaces-label = 
    .label = 工作區
zen-panel-ui-workspaces-create = 
    .label = 新增工作區
zen-panel-ui-folder-create = 
    .label = 新增分頁夾
zen-panel-ui-live-folder-create = 
    .label = 新增動態分頁夾
zen-panel-ui-new-empty-split = 
    .label = 新增分割畫面
zen-workspaces-panel-context-delete = 
    .label = 刪除工作區
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = 重新命名
zen-workspaces-panel-change-icon = 
    .label = 變更圖示
zen-workspaces-panel-context-default-profile = 
    .label = 指定預設容器
zen-workspaces-panel-unload = 
    .label = 卸載工作區
zen-workspaces-panel-unload-others = 
    .label = 缷載全部其它工作區
zen-workspaces-change-theme = 
    .label = 編輯主題
zen-workspaces-panel-context-open = 
    .label = 打開工作區
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = 編輯工作區
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = 工作區
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = 互補色
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = 補色分割
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = 相似色
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = 三等分色
zen-panel-ui-gradient-generator-algo-floating = 
    .label = 懸浮
zen-panel-ui-gradient-click-to-add = 點擊新增顏色
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = 點擊或使用滑動手勢來改變質感風格
zen-workspace-creation-name = 
    .placeholder = 工作區名稱
zen-move-tab-to-workspace-button = 
    .label = 移動至…
    .tooltiptext = 將此視窗所有分頁移至單一工作區
zen-workspaces-panel-context-manage = 
    .label = 管理工作區…
zen-workspace-creation-profile = 設定檔
    .tooltiptext = 設定檔用於隔離不同工作區的 Cookie 和網站資料。
zen-workspace-creation-header = 建立工作區
zen-workspace-creation-label = 工作區用於組織您的分頁與工作階段。
zen-workspace-default-profile = 預設
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-today = 
    .label = Today
zen-workspaces-delete-workspace-title = 刪除工作區？
zen-workspaces-delete-workspace-body = 您確定要刪除 { $name } 嗎？此操作無法復原。
zen-workspaces-remote-delete-title = 刪除已同步的工作區？
zen-workspaces-remote-delete-body = { $name } 工作區已於另一個裝置上被刪除。是否也在此裝置上刪除？若選擇保留，它將在另一裝置上恢復。
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = 分頁已關閉！使用 <span>{ $shortcut }</span> 來回復此動作。
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = 清除
    .tooltiptext = 關閉所有未釘選的分頁
zen-panel-ui-workspaces-change-forward = 
    .label = 下一工作區
zen-panel-ui-workspaces-change-back = 
    .label = 上一工作區

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = 鎖定工作區
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = 在確認操作者身分確實為您之前，隱藏此工作區
zen-space-lock-toggle = 
    .label = 鎖定此工作區
zen-space-lock-now = 
    .label = 開始鎖定
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = 要解鎖工作區，請輸入您的Windows登入資料
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = 解鎖工作區
