# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = 設定
zen-settings-window-restart-note = 此設定將於重開{ -brand-short-name }後生效

## Sidebar

zen-settings-window-pane-general = 一般設定
zen-settings-window-pane-appearance = 外觀
zen-settings-window-pane-tabs = 分頁
zen-settings-window-pane-integrations = 網站整合
zen-settings-window-pane-containers = 分頁容器
zen-settings-window-pane-links = 鏈結
zen-settings-window-pane-search = 搜尋
zen-settings-window-pane-language = 語言
zen-settings-window-pane-shortcuts = 快捷鍵
zen-settings-window-pane-advanced = 進階設定
zen-settings-window-filter = 
    .placeholder = 搜尋
zen-settings-window-filter-results = 搜尋結果
zen-settings-window-filter-no-results = 找不到符合您搜尋的選項
zen-settings-window-filter-more = 在更多設定中搜尋
zen-settings-window-link-privacy = 隱私權與安全性
zen-settings-window-link-passwords = 密碼與自動填寫
zen-settings-window-link-permissions = 權限
zen-settings-window-link-accessibility = 輔助功能
zen-settings-window-link-mods = Mod
zen-settings-window-link-more = 更多設定
zen-settings-window-link-donate = 捐款
zen-settings-window-link-about = 關於 { -brand-short-name }

## General

zen-settings-window-default-browser = 將 { -brand-short-name } 作為預設瀏覽器可獲得最佳發揮
zen-settings-window-default-browser-button = 把 { -brand-short-name } 設成預設
zen-settings-window-startup-header = 啟動
zen-settings-window-launch-on-login = 系統啟動時自動開啟 { -brand-short-name }
zen-settings-window-restore-session = 開啟先前的視窗與分頁
zen-settings-window-continue-where-left-off = 從上次關閉程式前最後瀏覽的分頁接續作業
zen-settings-window-check-default-browser = 總是檢查 { -brand-short-name } 是否為您的預設瀏覽器
zen-settings-window-downloads-header = 下載
zen-settings-window-download-location = 儲存檔案到
zen-settings-window-download-location-other = 
    .label = 其它位置
zen-settings-window-download-location-ask = 
    .label = 總是詢問
zen-settings-window-download-location-picker = 選擇下載資料夾
zen-settings-window-updates-header = 更新
zen-settings-window-update-version = 版本 { $version }
zen-settings-window-update-check = 檢查更新…
zen-settings-window-update-history = 更新歷史
zen-settings-window-update-history-button = 顯示…

## Appearance

zen-settings-window-layout-header = 版面配置
zen-settings-window-layout = 工作列版面
zen-settings-window-layout-single = 單一工作列
zen-settings-window-layout-multiple = 多重工作列
zen-settings-window-layout-collapsed = 壓縮側邊欄
zen-settings-window-tabs-right = 右側分頁列
zen-settings-window-newtab-button = 在分頁列中顯示新增分頁按鈕
zen-settings-window-newtab-button-top = 將新增分頁按鈕置於一般分頁頂端
zen-settings-window-toolbar-tint = 分割畫面時，依網頁顏色為分頁工具列上色
zen-settings-window-toolbar-tint-description = 在分割畫面內，各分頁工具列將隨網頁顏色而變化
zen-settings-window-backdrop-header = 程式視窗
zen-settings-window-backdrop = 視窗背景
zen-settings-window-backdrop-description = 用於{ -brand-short-name }視窗後層的視覺效果
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = Acrylic

## Tabs

zen-settings-window-tabs-header = 分頁行為
zen-settings-window-tabs-links-in-tabs = 以分頁開啟鏈結，而不使用新視窗
zen-settings-window-tabs-switch-to-new = 用新分頁開啟鏈結或媒體內容後，自動切換至該分頁
zen-settings-window-tabs-app-links-next-to-active = 將應用程式開啟的分頁，開啟於目前瀏覽分頁旁
zen-settings-window-tabs-recently-used-on-close = 關閉分頁後，切換至前一個瀏覽的分頁
zen-settings-window-tabs-close-on-back = 若沒有上一頁紀錄，以快捷鍵回到上一頁時轉為關閉當前分頁
zen-settings-window-tabs-warn-on-close = 關閉多個分頁前先問我
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] 以 ⌘Q 關閉程式前先警示我
        [windows] 以 Ctrl+Shift+Q 關閉程式前先警示我
       *[other] 以 Ctrl+Q 關閉程式前先警示我
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = 依最後瀏覽的順序切換分頁
zen-settings-window-tabs-ctrl-tab-ignore-pending = 忽略未載入的分頁
zen-settings-window-tabs-ctrl-tab-ignore-essentials = 忽略Essential分頁
zen-settings-window-pinned-header = 釘選分頁
zen-settings-window-pinned-restore = 程式開啟時將釘選分頁還原至原釘選網址
zen-settings-window-pinned-separate-essentials = 容器化的Essential分頁僅在已指定該容器的工作區出現
zen-settings-window-integrations-description = 將滑鼠懸停在釘選分頁或Essential分頁上，可顯示該頁面的狀態。這只會讀取該分頁的內容，而不會向外傳送資料。
zen-settings-window-integrations-enabled = 當滑鼠懸停在釘選分頁或Essential分頁上時，顯示即時預覽
zen-settings-window-integrations-services-header = 網站服務
zen-settings-window-integrations-calendar = Google日曆：今日行程
zen-settings-window-integrations-gmail = Gmail：未讀郵件
zen-settings-window-integrations-notion = Notion：近期頁面
zen-settings-window-integrations-figma = Figma：近期檔案
zen-settings-window-spaces-header = 工作區
zen-settings-window-spaces-sync-pinned-only = 只對釘選分頁進行視窗間同步
zen-settings-window-spaces-force-container = 將新容器分頁開啟於已指定該容器的工作區，並切換過去
zen-settings-window-spaces-hide-default-container = 若容器已被工作區指定，不顯示該容器分頁的指標

## Containers

zen-settings-window-containers-description = 容器可分隔cookies及登入狀態。您可以拖曳它們來重排順序
zen-settings-window-containers-add = 新增容器
zen-settings-window-containers-edit = 
    .title = 設定
zen-settings-window-containers-remove = 
    .title = 移除
zen-settings-window-containers-remove-title = 確定要移除此容器？
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] 移除此容器將關閉 { $count } 個容器分頁
       *[other] 移除此容器將關閉 { $count } 個容器分頁
    }
zen-settings-window-containers-remove-confirm = 移除
zen-settings-window-containers-remove-cancel = 取消

## Links

zen-settings-window-little-header = Little { -brand-short-name }
zen-settings-window-little-description = Little { -brand-short-name } 是一個小型並簡化的 { -brand-short-name } 視窗，最適合顯示其它程式傳來的鍵結或是您不想開啟在主視窗內的臨時頁面
zen-settings-window-little-global-shortcut = 以快捷鍵在任何程式中開啟Little { -brand-short-name }
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = 在任何程式都可以使用 { $shortcut } 來開啟Little { -brand-short-name }
zen-settings-window-little-external-links = 用Little { -brand-short-name }開啟其它程式傳來的鍵結
zen-settings-window-glance-header = Glance
zen-settings-window-glance-description = Glance功能可讓您在當前頁面先行預覽鏈結，最適合用來快速確認頁面內容
zen-settings-window-glance-trigger = 按住 { $shortcut } 的同時點擊鏈結以使用Glance功能
zen-settings-window-glance-external-links = 以Glance開啟連向其它網站的鏈結
zen-settings-window-glance-external-links-note = 此功能只在Essential分頁及釘選分頁上生效
zen-settings-window-space-routing = 選擇將鏈結開啟在 { -brand-short-name } 的哪個位置
zen-settings-window-space-routing-button = 網址導向設定

## Search

zen-settings-window-search-engine = 預設搜尋引擎
zen-settings-window-search-suggestions = 顯示搜尋建議
zen-settings-window-search-suggestions-private = 在隱私瀏覽視窗中顯示搜尋建議
zen-settings-window-site-search-key = Key that starts searching a site
zen-settings-window-site-search-key-description = Press it after typing a site or its keyword in the address bar.
zen-settings-window-site-search-key-tab = 
    .label = Tab
zen-settings-window-site-search-key-tab-or-space = 
    .label = Tab or Space
zen-settings-window-search-engines-header = 搜尋引擎
zen-settings-window-search-engines-description = 在網址欄中輸入搜尋引擎的關鍵字可直接使用該引擎來搜尋。也可以關掉搜尋引擎而不使用
zen-settings-window-search-keyword = 
    .placeholder = 關鍵字
    .aria-label = 關鍵字
zen-settings-window-search-engine-remove = 
    .title = 移除
zen-settings-window-search-add = 新增搜尋引擎
zen-settings-window-search-restore = 復原預設

## Language

zen-settings-window-language = { -brand-short-name } 介面語言
zen-settings-window-language-note = 這項改動可能會讓網站更容易追蹤你
zen-settings-window-language-more = 
    .label = 更多語言…
zen-settings-window-website-languages = 偏好的網站語言
zen-settings-window-website-languages-button = 選擇…
zen-settings-window-translations-header = 翻譯
zen-settings-window-translations-enabled = 翻譯網頁
zen-settings-window-translations-offer = 提供將網頁翻譯為其它語言
zen-settings-window-translations-languages = 總是翻譯或永不翻譯的語言
zen-settings-window-translations-button = 翻譯設定
zen-settings-window-spelling-header = 拼字檢查
zen-settings-window-spellcheck = 打字時即時檢查拼字
zen-settings-window-dictionaries = 字典
zen-settings-window-dictionaries-download = 下載字典套件

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = 輸入功能名稱或快捷鍵以搜尋
zen-settings-window-shortcuts-header = 鍵盤快捷鍵
zen-settings-window-shortcuts-description = 找一個功能並點擊快捷鍵欄位來錄製新快捷鍵。您可按下Delete鍵來移除它，或是使用Esc鍵來取消更動
zen-settings-window-shortcuts-customized = 您的快捷鍵設定
zen-settings-window-shortcuts-conflict = 
    .aria-label = 當網站也使用該快捷鍵時
zen-settings-window-shortcuts-conflict-both = 
    .label = 兩者兼顧
zen-settings-window-shortcuts-conflict-zen = 
    .label = { -brand-short-name } 優先
zen-settings-window-shortcuts-conflict-website = 
    .label = 網站優先
zen-settings-window-shortcuts-conflict-both-description = 使用快捷鍵一次將套用網站本身的功能，使用第二次時則套用 { -brand-short-name }的功能
zen-settings-window-shortcuts-conflict-zen-description = 當網站也使用該快捷鍵時，總是套用{ -brand-short-name }的功能
zen-settings-window-shortcuts-conflict-website-description = 當網站也使用該快捷鍵時，總是套用網站本身的功能
zen-settings-window-shortcuts-conflict-reserved-description = 該快捷鍵永遠保留給{ -brand-short-name }，網站無法使用
zen-settings-window-shortcuts-reset-one = 重置快捷鍵為預設值
zen-settings-window-shortcuts-more = •••
    .title = 更多
zen-settings-window-shortcuts-menu-remove = 
    .label = 移除快捷鍵
zen-settings-window-shortcuts-menu-reset-all = 
    .label = 重置所有快捷鍵
zen-settings-window-shortcuts-menu-extensions = 
    .label = 擴充功能快捷鍵
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = 按下按鍵…
zen-settings-window-shortcuts-no-window = 開啟 { -brand-short-name } 視窗來確認並改變其快捷鍵
zen-settings-window-shortcuts-no-results = 找不到符合您搜尋的快捷鍵

## Sync

zen-settings-window-sync-signed-out = 讓 { -brand-short-name } 與您伴隨
zen-settings-window-sync-signed-out-description = 請登入，好讓您的工作區、書籤、密碼以及其它習慣在各裝置間保持同步
zen-settings-window-sync-sign-in = 登入
zen-settings-window-sync-account-header = 帳號
zen-settings-window-sync-manage-account = 管理帳號
zen-settings-window-sync-not-verified = 此帳號需要驗證
zen-settings-window-sync-login-failed = 再次登入以保持同步狀態
zen-settings-window-sync-sign-in-again = 再次登入
zen-settings-window-sync-header = 同步
zen-settings-window-sync-settings = 同步設定
zen-settings-window-dialog-done = 完成
zen-settings-window-dialog-close = 
    .title = 關閉
    .aria-label = 關閉
zen-settings-window-sync-off = 已關閉同步
zen-settings-window-sync-turn-on = 開啟同步
zen-settings-window-sync-status = 同步狀態
zen-settings-window-sync-status-syncing = 同步中…
zen-settings-window-sync-status-never = 尚未完成同步
zen-settings-window-sync-status-just-now = 不久前已更新
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = 更新完成 { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = 開始同步
zen-settings-window-sync-engine-spaces = 工作區
zen-settings-window-sync-spaces-unpinned = 包括非釘選分頁
zen-settings-window-sync-spaces-unpinned-description = 除了釘選分頁及分頁夾外，也將各工作區的一般分頁進行同步
zen-settings-window-sync-engine-bookmarks = 書籤
zen-settings-window-sync-engine-history = 歷史
zen-settings-window-sync-engine-tabs = 開啟的分頁
zen-settings-window-sync-engine-passwords = 密碼
zen-settings-window-sync-engine-addons = 擴充套件
zen-settings-window-sync-engine-prefs = 設定
zen-settings-window-sync-note = 同步資料將以端到端加密方式傳送
zen-settings-window-sync-connect-device = 連結另一裝置
zen-settings-window-sync-sign-out = 登出
zen-settings-window-sync-more = 更多同步設定

## Advanced

zen-settings-window-browsing-header = 瀏覽
zen-settings-window-smooth-scroll = 使用平滑捲動
zen-settings-window-autoscroll = 使用自動捲動
zen-settings-window-caret-browsing = 總是使用鍵盤方向鍵瀏覽網頁（鍵盤瀏覽）
zen-settings-window-find-as-you-type = 打字時直接搜尋頁面文字（隨打即找）
zen-settings-window-media-header = 媒體
zen-settings-window-drm = 播放 DRM 內容
zen-settings-window-pip-toggle = 使用子母畫面
zen-settings-window-pip-auto = 切換分頁時，於子母畫面中繼續播放影片
zen-settings-window-window-header = 視窗
zen-settings-window-haptic-feedback = 重排分頁時給予觸覺回饋
zen-settings-window-drag-from-content = 按住網頁上端來拖曳視窗
zen-settings-window-compact-flash-popup = 在緊湊模式下切換分頁時，短暫顯示工具列
zen-settings-window-performance-header = 效能
zen-settings-window-more-settings = 更多設定
