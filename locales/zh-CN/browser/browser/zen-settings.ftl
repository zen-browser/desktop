# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = 设置
zen-settings-window-restart-note = 在 { -brand-short-name } 重启后生效

## Sidebar

zen-settings-window-pane-general = 通用
zen-settings-window-pane-appearance = 外观
zen-settings-window-pane-tabs = 标签页
zen-settings-window-pane-containers = 容器
zen-settings-window-pane-links = 链接
zen-settings-window-pane-search = 搜索
zen-settings-window-pane-language = 语言
zen-settings-window-pane-shortcuts = 快捷键
zen-settings-window-pane-advanced = 高级
zen-settings-window-filter = 
    .placeholder = 搜索
zen-settings-window-filter-results = 搜索结果
zen-settings-window-filter-no-results = 没有匹配搜索的设置。
zen-settings-window-filter-more = 在更多设置中搜索
zen-settings-window-link-privacy = 隐私与安全
zen-settings-window-link-passwords = 密码和自动填充
zen-settings-window-link-permissions = 权限
zen-settings-window-link-accessibility = 无障碍功能
zen-settings-window-link-mods = 模组
zen-settings-window-link-more = 更多设置
zen-settings-window-link-donate = 捐赠
zen-settings-window-link-about = 关于 { -brand-short-name }

## General

zen-settings-window-default-browser = { -brand-short-name } 最适合作为您的默认浏览器
zen-settings-window-default-browser-button = 将 { -brand-short-name } 设为默认浏览器
zen-settings-window-startup-header = 启动
zen-settings-window-launch-on-login = 启动电脑时自动打开 { -brand-short-name }
zen-settings-window-restore-session = 打开先前的窗口和标签页
zen-settings-window-continue-where-left-off = 从之前离开的页面继续
zen-settings-window-check-default-browser = 总是检查 { -brand-short-name } 是否是您的默认浏览器
zen-settings-window-downloads-header = 下载
zen-settings-window-download-location = 下载位置
zen-settings-window-download-location-other = 
    .label = 其他…
zen-settings-window-download-location-ask = 
    .label = 每次都询问
zen-settings-window-download-location-picker = 选择下载文件夹
zen-settings-window-updates-header = 更新
zen-settings-window-update-version = 版本 { $version }
zen-settings-window-update-check = 检查更新……
zen-settings-window-update-history = 更新历史记录
zen-settings-window-update-history-button = 显示……

## Appearance

zen-settings-window-layout-header = 布局
zen-settings-window-layout = 工具栏布局
zen-settings-window-layout-single = 单工具栏
zen-settings-window-layout-multiple = 多工具栏
zen-settings-window-layout-collapsed = 折叠侧边栏
zen-settings-window-tabs-right = 右侧标签页
zen-settings-window-newtab-button = 在标签页列表中显示新建标签页按钮
zen-settings-window-newtab-button-top = 将新建标签页按钮移动到顶部
zen-settings-window-backdrop-header = 窗口
zen-settings-window-backdrop = 窗口背景材质
zen-settings-window-backdrop-description = Windows 系统在 { -brand-short-name } 窗口下方绘制的背景材质
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = Acrylic

## Tabs

zen-settings-window-tabs-header = 行为
zen-settings-window-tabs-links-in-tabs = 在标签页中打开链接而非新窗口
zen-settings-window-tabs-switch-to-new = 在新标签页中打开链接或媒体时，立即切换过去
zen-settings-window-tabs-app-links-next-to-active = 从应用打开链接时，将其置于当前使用的标签页旁
zen-settings-window-tabs-recently-used-on-close = 关闭标签页时切换到最近使用的标签页
zen-settings-window-tabs-close-on-back = 转到上一页时，如果没有历史页面则关闭标签页
zen-settings-window-tabs-warn-on-close = 关闭多个标签页前先询问
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] 按下 ⌘Q 关闭前先询问
        [windows] 按下 Ctrl+Shift+Q 关闭前先询问
       *[other] 按下 with Ctrl+Q 关闭前先询问
    }
    
    关闭多个标签页前先询问
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = 依照最近使用顺序循环切换标签页
zen-settings-window-tabs-ctrl-tab-ignore-pending = 跳过未加载的标签页
zen-settings-window-tabs-ctrl-tab-ignore-essentials = 跳过常驻标签页
zen-settings-window-pinned-header = 固定标签页
zen-settings-window-pinned-restore = 启动时恢复固定标签页至固定的初始页面
zen-settings-window-pinned-separate-essentials = 为每个身份保留单独的常驻标签页
zen-settings-window-spaces-header = 工作区
zen-settings-window-spaces-sync-pinned-only = 仅在窗口之间同步固定标签页
zen-settings-window-spaces-force-container = 打开身份标签页时，切换到设置为默认身份的工作区
zen-settings-window-spaces-hide-default-container = 隐藏工作区默认身份的身份指示器

## Containers

zen-settings-window-containers-description = 按身份分隔 Cookie 和登录。拖动以重新排序。
zen-settings-window-containers-add = 添加身份……
zen-settings-window-containers-edit = 
    .title = 编辑
zen-settings-window-containers-remove = 
    .title = 移除
zen-settings-window-containers-remove-title = 移除此身份吗？
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] 移除此身份将关闭 { $count } 个标签页。
       *[other] 移除此身份将关闭 { $count } 个标签页。
    }
zen-settings-window-containers-remove-confirm = 移除
zen-settings-window-containers-remove-cancel = 取消

## Links

zen-settings-window-little-header = Little { -brand-short-name }
zen-settings-window-little-description = Little { -brand-short-name } is a smaller, simpler { -brand-short-name } window, perfect for links from other apps or temporary links you don’t want in the main { -brand-short-name } window.
zen-settings-window-little-global-shortcut = Open Little { -brand-short-name } with its shortcut from any app
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Open Little { -brand-short-name } when I press { $shortcut } in any app
zen-settings-window-little-external-links = Links from other apps open in Little { -brand-short-name }
zen-settings-window-glance-header = Glance
zen-settings-window-glance-description = Glance opens a link in a preview on top of the current tab. It’s perfect for quick lookups.
zen-settings-window-glance-trigger = Open Glance when clicking on links with { $shortcut } held
zen-settings-window-glance-external-links = Open Glance when clicking on links to other sites
zen-settings-window-glance-external-links-note = This only affects Essentials and pinned tabs
zen-settings-window-space-routing = Choose where links open inside { -brand-short-name }.
zen-settings-window-space-routing-button = 工作区路由……

## Search

zen-settings-window-search-engine = 默认搜索引擎
zen-settings-window-search-suggestions = 显示搜索建议
zen-settings-window-search-suggestions-private = 在隐私窗口中显示搜索建议
zen-settings-window-search-engines-header = 搜索引擎
zen-settings-window-search-engines-description = 在地址栏中输入搜索引擎的关键词以使用该引擎搜索。关闭某个搜索引擎可将其从搜索结果中隐藏。
zen-settings-window-search-keyword = 
    .placeholder = 关键词
    .aria-label = 关键词
zen-settings-window-search-engine-remove = 
    .title = 移除
zen-settings-window-search-add = 添加搜索引擎……
zen-settings-window-search-restore = 恢复默认设置

## Language

zen-settings-window-language = { -brand-short-name } 语言
zen-settings-window-language-note = Changing it could make it easier for websites to track you.
zen-settings-window-language-more = 
    .label = More Languages…
zen-settings-window-website-languages = Preferred languages for websites
zen-settings-window-website-languages-button = Choose…
zen-settings-window-translations-header = Translations
zen-settings-window-translations-enabled = Translate web pages
zen-settings-window-translations-offer = Offer to translate pages in other languages
zen-settings-window-translations-languages = Languages to always or never translate
zen-settings-window-translations-button = Translation Settings…
zen-settings-window-spelling-header = Spell check
zen-settings-window-spellcheck = Check your spelling as you type
zen-settings-window-dictionaries = 字典
zen-settings-window-dictionaries-download = 下载字典……

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = 输入功能名称或快捷键
zen-settings-window-shortcuts-header = 键盘快捷键
zen-settings-window-shortcuts-description = 选择一个快捷键，然后点击按键以录制新的快捷键。按 Delete 键移除快捷键，或按 Escape 键取消操作。
zen-settings-window-shortcuts-customized = 您的快捷键
zen-settings-window-shortcuts-conflict = 
    .aria-label = 当网站使用相同的快捷键时
zen-settings-window-shortcuts-conflict-both = 
    .label = 同时使用
zen-settings-window-shortcuts-conflict-zen = 
    .label = 优先使用 { -brand-short-name } 快捷键
zen-settings-window-shortcuts-conflict-website = 
    .label = 优先使用网站快捷键
zen-settings-window-shortcuts-conflict-both-description = 按一次快捷键，使用网站的快捷键。按两次，使用 { -brand-short-name } 的快捷键。
zen-settings-window-shortcuts-conflict-zen-description = 当网站使用相同的快捷键时，始终执行 { -brand-short-name } 的快捷键。
zen-settings-window-shortcuts-conflict-website-description = 当网站使用相同的快捷键时，始终执行网站的快捷键。
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } 始终执行此快捷键，因此网站无法接管该快捷键。
zen-settings-window-shortcuts-reset-one = 将快捷键重置为默认值
zen-settings-window-shortcuts-more = •••
    .title = 更多
zen-settings-window-shortcuts-menu-remove = 
    .label = 移除快捷键
zen-settings-window-shortcuts-menu-reset-all = 
    .label = 重置所有快捷键
zen-settings-window-shortcuts-menu-extensions = 
    .label = Extension 快捷键……
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = 按下按键…
zen-settings-window-shortcuts-no-window = 打开一个 { -brand-short-name } 窗口以查看并更改其快捷键
zen-settings-window-shortcuts-no-results = 没有匹配搜索的快捷键。

## Sync

zen-settings-window-sync-signed-out = 让 { -brand-short-name } 于你同行
zen-settings-window-sync-signed-out-description = 登录后，即可在所有设备间同步空间、书签、密码等内容。
zen-settings-window-sync-sign-in = 登录……
zen-settings-window-sync-account-header = Account
zen-settings-window-sync-manage-account = Manage Account
zen-settings-window-sync-not-verified = This account needs to be verified
zen-settings-window-sync-login-failed = Sign in again to keep syncing
zen-settings-window-sync-sign-in-again = Sign In Again…
zen-settings-window-sync-header = Sync
zen-settings-window-sync-settings = Sync Settings…
zen-settings-window-dialog-done = Done
zen-settings-window-dialog-close = 
    .title = Close
    .aria-label = Close
zen-settings-window-sync-off = Sync is turned off
zen-settings-window-sync-turn-on = Turn On Sync…
zen-settings-window-sync-status = Status
zen-settings-window-sync-status-syncing = Syncing…
zen-settings-window-sync-status-never = Not synced yet
zen-settings-window-sync-status-just-now = Updated just now
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Updated { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Sync Now
zen-settings-window-sync-engine-spaces = Spaces
zen-settings-window-sync-spaces-unpinned = Include unpinned tabs
zen-settings-window-sync-spaces-unpinned-description = Also sync the regular tabs of each space, not just your pinned tabs and folders.
zen-settings-window-sync-engine-bookmarks = Bookmarks
zen-settings-window-sync-engine-history = History
zen-settings-window-sync-engine-tabs = Open tabs
zen-settings-window-sync-engine-passwords = 密码
zen-settings-window-sync-engine-addons = Add-ons
zen-settings-window-sync-engine-prefs = Settings
zen-settings-window-sync-note = Synced data is end-to-end encrypted.
zen-settings-window-sync-connect-device = Connect Another Device…
zen-settings-window-sync-sign-out = Sign Out…
zen-settings-window-sync-more = More Sync Settings…

## Advanced

zen-settings-window-browsing-header = 浏览
zen-settings-window-smooth-scroll = 使用平滑滚动
zen-settings-window-autoscroll = 使用自动滚屏
zen-settings-window-caret-browsing = 一律使用键盘方向键浏览网页（键盘浏览模式）
zen-settings-window-find-as-you-type = 若在文本框外输入，则在页面中查找文本
zen-settings-window-media-header = 媒体
zen-settings-window-drm = 播放采用 DRM 的内容
zen-settings-window-pip-toggle = 使用画中画
zen-settings-window-pip-auto = 切换标签页后继续播放画中画视频
zen-settings-window-window-header = Window
zen-settings-window-haptic-feedback = Haptic feedback when reordering tabs
zen-settings-window-drag-from-content = Drag the window from the top of the page
zen-settings-window-compact-flash-popup = Briefly show the toolbar when switching tabs in compact mode
zen-settings-window-performance-header = Performance
zen-settings-window-more-settings = More Settings…
