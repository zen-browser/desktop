# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = 使用中のプロファイル
unified-extensions-description = 拡張機能は{ -brand-short-name }に多く追加機能をもたらすために使用されます。
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Essentialタブの遷移をリセット
           *[false] ピン留めされたタブの遷移をリセット
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } スロットを使用中
tab-context-zen-remove-essential = 
    .label = Essentialsから削除
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] EssentialのURLを編集
           *[false] ピン留めされたURLを編集
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = 現在のURLに置き換える
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = 編集…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = ラベルを変更する…
tab-context-zen-edit-icon = 
    .label = アイコンを変更する…
zen-themes-corrupted = { -brand-short-name }モッドファイルが文字化けしています。デフォルトのテーマにリセットされました。
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    新しいURLバーが有効になり、新しいタブページの必要性がなくなりました。<br/><br/>
    新しいタブを開いて、新しいURLバーを表示してみてください！
zen-disable = 無効
pictureinpicture-minimize-btn = 
    .aria-label = 最小化
    .tooltip = 最小化
zen-panel-ui-gradient-generator-custom-color = カスタムカラー
zen-copy-urls-confirmation =
    { $count ->
        [1] 現在のURLをコピーしました！
       *[other] { $count }個のURLをコピーしました！
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] 現在のURLをMarkdownとしてコピーしました！
       *[other] { $count }個のURLをMarkdownとしてコピーしました！
    }
zen-general-cancel-label = 
    .label = キャンセル
zen-general-confirm = 
    .label = 確定
zen-pinned-tab-replaced = 固定したタブのURLが現在のURLに置き換えられました！
zen-pinned-tab-url-edited = ピン留めされたタブのURLを更新しました！
zen-pinned-tab-url-invalid = 無効なURLです。
zen-pinned-tab-edit-url-title = ピン留めされたタブのURLを編集
zen-pinned-tab-edit-url-label = このピン留めされたタブのURLを入力してください：
zen-tabs-renamed = タブの名前は無事に変更されました！
zen-background-tab-opened-toast = 新しい背景タブが開きました！
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = ワークスペースの名前が変更されました！
zen-split-view-limit-toast = 分割ビューにこれ以上パネルを追加できません！
zen-shortcut-blocked-toast = <span>再度 { $shortcut }</span> で { $action }
zen-shortcut-blocked-toast-default-action = { -brand-short-name } で使う
zen-sidebar-drag-collapsed-toast = サイドバーを非表示にしました！ <span>{ $shortcut }</span> で元に戻せます。
zen-toggle-compact-mode-button = 
    .label = コンパクトモード
    .tooltiptext = コンパクトモードの切り替え

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = もっと詳しく知る
zen-close-label = 閉じる
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = 検索…
zen-icons-picker-emoji = 
    .label = 絵文字
zen-icons-picker-svg = 
    .label = アイコン
zen-emojis-picker-search = 
    .placeholder = 絵文字を検索
urlbar-search-mode-zen_actions = アクション
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Search { $name }
zen-site-search-hint-key = Press Tab
zen-site-search-hint-key-or-space = Press Tab or Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Search { $name } for “{ $query }”
zen-site-data-settings = 設定
zen-generic-manage = 管理
zen-generic-more = その他
zen-generic-next = 次へ
zen-essentials-promo-label = Essentialsに追加
zen-essentials-promo-sublabel = お気に入りのタブをワンクリックで表示
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = 許可済み
zen-site-data-setting-block = ブロック済み
zen-site-data-protections-enabled = 有効
zen-site-data-protections-disabled = 無効
zen-site-data-security-info-extension = 
    .label = 拡張機能
zen-site-data-security-info-secure = 
    .label = 保護されています
zen-site-data-security-info-not-secure = 
    .label = 保護されていません
zen-site-data-manage-addons = 
    .label = 拡張機能を管理
zen-site-data-get-addons = 
    .label = 拡張機能を追加
zen-site-data-site-settings = 
    .label = すべてのサイト設定
zen-site-data-header-share = 
    .tooltiptext = このページをシェアする
zen-site-data-header-boost = 
    .tooltiptext = Boostを作成
zen-site-data-header-reader-mode = 
    .tooltiptext = リーダーモードにする
zen-site-data-header-screenshot = 
    .tooltiptext = スクリーンショットを撮る
zen-site-data-header-bookmark = 
    .tooltiptext = このページをブックマークに登録する
zen-browser-toolbar = 
    .aria-label = Page toolbar
zen-browser-toolbar-url = 
    .tooltiptext = Edit address
zen-browser-toolbar-input = 
    .aria-label = Address
    .placeholder = Enter an address
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Take a screenshot
zen-browser-toolbar-capture = 
    .aria-label = Portrait capture
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Plain background
zen-browser-toolbar-capture-hue = 
    .aria-label = Background color
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Desktop background
zen-browser-toolbar-capture-copy = 
    .label = Capture in Portrait Mode
zen-browser-toolbar-capture-copied-toast = Screenshot copied to the clipboard!
zen-browser-toolbar-menu-copy-url = 
    .label = Copy URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Manage Extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Show Full URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Hide Full URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Open Web Console
zen-browser-toolbar-network = 
    .tooltiptext = Open Network panel
zen-browser-toolbar-inspector = 
    .tooltiptext = Open Inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Site information
zen-browser-toolbar-rearrange = 
    .tooltiptext = Drag to rearrange
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Close Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = URLをコピーする
zen-site-data-setting-site-protection = トラッキング保護
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = アドオン、権限などの新しいホーム
zen-site-data-panel-feature-callout-subtitle = アイコンをクリックすると、サイト設定の管理、セキュリティ情報の表示、拡張機能へのアクセス、一般的なアクションが行えます。
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Glanceでリンクを開く
    .accesskey = G
zen-sidebar-notification-updated-heading = アップデートが完了しました！

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = { -brand-short-name }の新機能
zen-sidebar-notification-updated-tooltip = 
    .title = リリースノートを表示する
zen-sidebar-notification-donate-label = { -brand-short-name }に寄付
zen-sidebar-notification-donate-tooltip = 
    .title = プロジェクトに寄付
zen-sidebar-notification-restart-safe-mode-label = 何か壊れましたか？
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = セーフモードで再起動する
zen-window-sync-migration-dialog-title = Windowsとの同期を維持
zen-window-sync-migration-dialog-message = Zenは同一デバイス内のウィンドウを同期するようになり、１つのウィンドウでの操作が、他のウィンドウに、即座に反映されます。
zen-window-sync-migration-dialog-learn-more = もっと詳しく
zen-window-sync-migration-dialog-accept = わかりました
zen-appmenu-new-blank-window = 
    .label = 新しい空のウィンドウ
zen-appmenu-new-little-window = 
    .label = 新しい小さなウィンドウ
zen-little-window-open-in-space = <b data-l10n-name="space">{ $space }</b> で開く
zen-little-window-open-in-new-window = { -brand-short-name } で開く
zen-little-window-choose-space = 
    .tooltiptext = スペースを選択
zen-little-window-title = Little Zen
zen-little-window-intro-title = <i data-l10n-name="name">小さな Zen</i> で開きました
zen-little-window-intro-description = 開くボタンからこのページをフルウィンドウへ移動するか、{ $shortcut } で閉じることができます
zen-little-window-shortcut-notice-title = 
    .value = This shortcut opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-description = 
    .value = You can turn it off here, or later in Settings.
zen-little-window-shortcut-notice-turn-off = 
    .label = Turn Off
zen-little-window-shortcut-notice-dismiss = 
    .label = Dismiss
zen-little-window-download-source = 
    .value = From { $host }
