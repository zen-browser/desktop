# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = 當前設定檔
unified-extensions-description = 擴充功能可為 { -brand-short-name } 帶來更多額外功能。
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] 重置Essential分頁
           *[false] 重置釘選分頁
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essential分頁
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = 還原成一般分頁
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] 修改 Essential分頁的網址
           *[false] 修改釘選分頁的網址
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = 以當前網址取代
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = 修改為…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] 重置Essential分頁將使其回到此頁面
           *[false] 重置分頁將使其回到此頁面
        }
tab-context-zen-edit-title = 
    .label = 重新命名
tab-context-zen-edit-icon = 
    .label = 變更圖示
zen-themes-corrupted = 你的 { -brand-short-name } 模組文件已損壞，它們已重設為預設主題。
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification = 新網址欄已啟用，您不再需要特意新增新分頁。<br/><br/>馬上打開新分頁來看看新的網址欄！
zen-disable = 停用
pictureinpicture-minimize-btn = 
    .aria-label = 最小化
    .tooltip = 最小化
zen-panel-ui-gradient-generator-custom-color = 自訂顏色
zen-copy-urls-confirmation =
    { $count ->
        [1] 已複製當前網址！
       *[other] 已複製 { $count } 項網址！
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] 已依Markdown格式複製當前網址！
       *[other] 已依Markdown格式複製 { $count } 項網址！
    }
zen-general-cancel-label = 
    .label = 取消
zen-general-confirm = 
    .label = 確認
zen-pinned-tab-replaced = 釘選分頁網址已替換為當前網址！
zen-pinned-tab-url-edited = 已經更新釘選分頁的網址！
zen-pinned-tab-url-invalid = 這看起來不像是有效網址。
zen-pinned-tab-edit-url-title = 修改釘選分頁的網址
zen-pinned-tab-edit-url-label = 輸入要指定給此釘選分頁的網址：
zen-tabs-renamed = 成功重新命名分頁！
zen-background-tab-opened-toast = 新分頁已在背景開啟！
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = 成功重新命名工作區！
zen-split-view-limit-toast = 無法加入更多分頁至分割畫面！
zen-shortcut-blocked-toast = 再次使用 <span>{ $shortcut }</span> 以 { $action }
zen-shortcut-blocked-toast-default-action = 在 { -brand-short-name } 中生效
zen-sidebar-drag-collapsed-toast = 側邊欄已隱藏！可使用<span>{ $shortcut }</span>將它再次顯示。
zen-toggle-compact-mode-button = 
    .label = 緊湊模式
    .tooltiptext = 切換緊湊模式

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = 瞭解更多
zen-close-label = 關閉
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = 搜尋…
zen-icons-picker-emoji = 
    .label = 表情符號
zen-icons-picker-svg = 
    .label = 圖示
zen-emojis-picker-search = 
    .placeholder = 搜尋emoji
urlbar-search-mode-zen_actions = 操作
urlbar-search-mode-workspaces = 工作區
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = 搜尋{ $name }
zen-site-search-hint-key = 按下Tab鍵
zen-site-search-hint-key-or-space = 按下Tab鍵或空白鍵
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = 以 “{ $query }” 搜尋{ $name }
zen-site-data-settings = 設定
zen-generic-manage = 管理
zen-generic-more = 更多
zen-generic-next = 下一個
zen-essentials-promo-label = 新增至 Essentials
zen-essentials-promo-sublabel = 僅需點擊一下就能切換至您的心儀分頁
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = 允許
zen-site-data-setting-block = 已封鎖
zen-site-data-protections-enabled = 已啟用
zen-site-data-protections-disabled = 已停用
zen-site-data-security-info-extension = 
    .label = 擴充套件
zen-site-data-security-info-secure = 
    .label = 安全
zen-site-data-security-info-not-secure = 
    .label = 不安全
zen-site-data-manage-addons = 
    .label = 管理擴充套件
zen-site-data-get-addons = 
    .label = 新增擴充套件
zen-site-data-site-settings = 
    .label = 全部網站的設定
zen-site-data-header-share = 
    .tooltiptext = 分享此頁面
zen-site-data-header-boost = 
    .tooltiptext = 建立Boost樣式
zen-site-data-header-reader-mode = 
    .tooltiptext = 進入閱讀模式
zen-site-data-header-screenshot = 
    .tooltiptext = 擷取螢幕
zen-site-data-header-bookmark = 
    .tooltiptext = 將此頁加入書籤
zen-browser-toolbar = 
    .aria-label = 頁面工具列
zen-browser-toolbar-url = 
    .tooltiptext = 編輯位址
zen-browser-toolbar-input = 
    .aria-label = 位址
    .placeholder = 輸入位址
zen-browser-toolbar-portrait = 
    .tooltiptext = 擷取畫面為畫框風格
zen-browser-toolbar-screenshot = 
    .tooltiptext = 拍攝畫面擷圖
zen-browser-toolbar-capture = 
    .aria-label = 畫框風格擷取
zen-browser-toolbar-capture-plain = 
    .tooltiptext = 素色背景
zen-browser-toolbar-capture-hue = 
    .aria-label = 背景色彩
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = 系統桌面背景
zen-browser-toolbar-capture-copy = 
    .label = 擷取畫面為畫框風格
zen-browser-toolbar-capture-copied-toast = 已複製擷圖於剪貼簿！
zen-browser-toolbar-menu-copy-url = 
    .label = 複製網址
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = 管理擴充套件
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = 顯示完整網址
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = 隱藏網址
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = 開啟網頁主控台
zen-browser-toolbar-network = 
    .tooltiptext = 開啟網路監控器
zen-browser-toolbar-inspector = 
    .tooltiptext = 開啟檢查工具
zen-browser-toolbar-site-info = 
    .tooltiptext = 頁面資訊
zen-browser-toolbar-rearrange = 
    .tooltiptext = 拖曳以重新排列
zen-browser-toolbar-layout = 
    .tooltiptext = 分割畫面
zen-browser-toolbar-unsplit = 
    .tooltiptext = 關閉分頁
zen-urlbar-copy-url-button = 
    .tooltiptext = 複製網址
zen-site-data-setting-site-protection = 追蹤器保護
zen-site-data-setting-developer-mode = 開發者模式

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = 擴充套件、權限管理與其他功能的新家
zen-site-data-panel-feature-callout-subtitle = 按這個圖示來管理網站設定、查看安全性資訊、存取擴充套件與執行基本動作。
zen-developer-mode-callout-title = 已對此網站啟用開發者模式
zen-developer-mode-callout-subtitle = 此工作列會在出現於本地網站。您可以在頁面資訊面版決定是否要關閉此工作列。
zen-developer-mode-callout-disable = 在此網站關閉
zen-developer-mode-callout-keep = 保持開啟
zen-open-link-in-glance = 
    .label = 在 Glance 內開啟連結
    .accesskey = G
zen-sidebar-notification-updated-heading = 更新成功！

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = { -brand-short-name } 更新了什麼
zen-sidebar-notification-updated-tooltip = 
    .title = 查看版本資訊
zen-sidebar-notification-donate-label = 支持{ -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = 捐款給此專案
zen-sidebar-notification-restart-safe-mode-label = 有東西壞掉了嗎？
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = 在安全模式下重新啟動
zen-window-sync-migration-dialog-title = 讓您的視窗處於同步狀態
zen-window-sync-migration-dialog-message = Zen現在能同步同裝置上的各個視窗，在某一視窗上的變動將會立即在其它視窗上反映出來。
zen-window-sync-migration-dialog-learn-more = 了解更多
zen-window-sync-migration-dialog-accept = 明白了
zen-appmenu-new-blank-window = 
    .label = 開新簡白視窗
zen-appmenu-new-little-window = 
    .label = 開新Little Zen視窗
zen-little-window-open-in-space = 開啟至 <b data-l10n-name="space">{ $space }</b> 工作區
zen-little-window-open-in-new-window = 開啟至 { -brand-short-name } 
zen-little-window-choose-space = 
    .tooltiptext = 選擇工作區
zen-little-window-title = Little Zen
zen-little-window-intro-title = 正在使用 <i data-l10n-name="name">Little Zen</i> 中
zen-little-window-intro-description = 點擊"開啟至…"來將此頁面移到完整視窗，或使用 { $shortcut } 直接關閉
zen-little-window-shortcut-notice-title = 
    .value = 這組快捷鍵讓您能在任何程式都能開啟Little { -brand-short-name }
zen-little-window-shortcut-notice-title-key = 
    .value = 在任何程式中皆可使用 { $shortcut } 來開啟 Little { -brand-short-name } 
zen-little-window-shortcut-notice-description = 
    .value = 您可以現在就關閉這項功能，或是稍後在設定裡關閉
zen-little-window-shortcut-notice-turn-off = 
    .label = 關閉
zen-little-window-shortcut-notice-dismiss = 
    .label = 稍後再說
zen-little-window-download-source = 
    .value = 來自 { $host }
