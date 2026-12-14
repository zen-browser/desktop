# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = ワークスペース
zen-panel-ui-spaces-label = 
    .label = スペース
zen-panel-ui-workspaces-create = 
    .label = スペースを作成
zen-panel-ui-folder-create = 
    .label = フォルダーを作成
zen-panel-ui-live-folder-create = 
    .label = ライブフォルダー
zen-panel-ui-new-empty-split = 
    .label = 新しい分割表示
zen-workspaces-panel-context-delete = 
    .label = スペースを削除する
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = 名前を変更する…
zen-workspaces-panel-change-icon = 
    .label = アイコンを変更する…
zen-workspaces-panel-context-default-profile = 
    .label = プロファイルを設定する
zen-workspaces-panel-unload = 
    .label = スペースをアンロードする
zen-workspaces-panel-unload-others = 
    .label = 他のスペースをアンロードする
zen-workspaces-change-theme = 
    .label = テーマを編集する
zen-workspaces-panel-context-open = 
    .label = ワークスペースを開く
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = ワークスペースを編集する
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = スペース
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = 補色
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = 分裂補色
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = 類似色
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = 3色
zen-panel-ui-gradient-generator-algo-floating = 
    .label = フローティング
zen-panel-ui-gradient-click-to-add = クリックして色を追加する
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = テクスチャのスタイルを変更するには、クリックまたはスワイプしてください
zen-workspace-creation-name = 
    .placeholder = スペース名
zen-move-tab-to-workspace-button = 
    .label = 移動先…
    .tooltiptext = このウィンドウ内のすべてのタブをスペースに移動する
zen-workspaces-panel-context-manage = 
    .label = スペースを管理…
zen-workspace-creation-profile = プロファイル
    .tooltiptext = プロファイルはスペース間でクッキーとサイトデータを分離するために使用されます。
zen-workspace-creation-header = スペースを作成する
zen-workspace-creation-label = スペースはタブやセッションを整理するために使用されます。
zen-workspace-default-profile = デフォルト
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = スペースを削除しますか？
zen-workspaces-delete-workspace-body = { $name }を削除してもよろしいですか？この操作は元に戻せません。
zen-workspaces-remote-delete-title = 同期しているスペースを削除しますか？
zen-workspaces-remote-delete-body = { $name } は別のデバイスで削除されました。ここにでも削除しますか？他のデバイスでも復元されます。
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = タブを閉じました！元に戻すには、 <span>{ $shortcut }</span>を使用してください。
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = 閉じる
    .tooltiptext = すべてのピン留めされていないタブを閉じる
zen-panel-ui-workspaces-change-forward = 
    .label = 次のスペースに移動
zen-panel-ui-workspaces-change-back = 
    .label = 前のスペースに移動

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Lock Space
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Hides this space until you confirm it’s you
zen-space-lock-toggle = 
    .label = Lock This Space
zen-space-lock-now = 
    .label = Lock Now
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = To unlock your locked spaces, enter your Windows sign-in details to confirm it’s you.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = unlock your locked spaces
