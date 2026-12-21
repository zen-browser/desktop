# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = 设置
zen-settings-window-restart-note = 在 { -brand-short-name } 重启后生效

## Sidebar

zen-settings-window-pane-general = 常规
zen-settings-window-pane-appearance = 外观
zen-settings-window-pane-tabs = 标签页
zen-settings-window-pane-integrations = 集成
zen-settings-window-pane-containers = 身份
zen-settings-window-pane-links = 链接
zen-settings-window-pane-search = 搜索
zen-settings-window-pane-language = 语言
zen-settings-window-pane-shortcuts = 快捷键
zen-settings-window-pane-advanced = 高级
zen-settings-window-filter = 
    .placeholder = 搜索
zen-settings-window-filter-results = 搜索结果
zen-settings-window-filter-no-results = 没有找到与搜索匹配的设置。
zen-settings-window-filter-more = 在更多设置中搜索
zen-settings-window-link-privacy = 隐私与安全
zen-settings-window-link-passwords = 密码与自动填写
zen-settings-window-link-permissions = 权限与数据
zen-settings-window-link-accessibility = 无障碍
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
zen-settings-window-continue-where-left-off = 从上次看到的地方继续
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
zen-settings-window-update-check = 检查更新…
zen-settings-window-update-history = 更新历史
zen-settings-window-update-history-button = 显示…

## Appearance

zen-settings-window-layout-header = 布局
zen-settings-window-layout = 工具栏布局
zen-settings-window-layout-single = 单工具栏
zen-settings-window-layout-multiple = 多工具栏
zen-settings-window-layout-collapsed = 折叠侧边栏
zen-settings-window-tabs-right = 右侧标签页
zen-settings-window-newtab-button = 在标签页列表中显示新建标签页按钮
zen-settings-window-newtab-button-top = 将新建标签页按钮移动到顶部
zen-settings-window-toolbar-tint = 为面板工具栏添加页面颜色
zen-settings-window-toolbar-tint-description = 在分屏视图中，每个窗格的工具栏都会显示其页面的颜色。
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
zen-settings-window-integrations-description = 将指针悬停在固定标签页或常驻标签页上，即可查看最新内容；浏览将在该标签页自身的会话中进行，不会向外发送数据。
zen-settings-window-integrations-enabled = 悬停在固定标签页和常驻标签页上时显示实时预览
zen-settings-window-integrations-services-header = 服务
zen-settings-window-integrations-calendar = Google 日历标签页上的今日日程
zen-settings-window-integrations-gmail = Gmail 标签页上的未读邮件
zen-settings-window-integrations-notion = Notion 标签页上的近期页面
zen-settings-window-integrations-figma = Figma 标签页上的近期文件
zen-settings-window-spaces-header = 工作区
zen-settings-window-spaces-sync-pinned-only = 仅在窗口之间同步固定标签页
zen-settings-window-spaces-force-container = 打开身份标签页时，切换到设置为默认身份的工作区
zen-settings-window-spaces-hide-default-container = 隐藏工作区默认身份的身份指示器

## Containers

zen-settings-window-containers-description = 按身份分隔 Cookie 和登录信息，拖动可调整顺序。
zen-settings-window-containers-add = 添加身份…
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

zen-settings-window-little-header = { -brand-short-name } 小窗
zen-settings-window-little-description = { -brand-short-name } 小窗是更小、更简洁的 { -brand-short-name } 窗口，非常适合从其他应用打开的链接，或是您暂时打开，不希望显示在 { -brand-short-name } 主窗口中的链接。
zen-settings-window-little-global-shortcut = 使用快捷键，从任意应用中打开 { -brand-short-name } 小窗
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = 在任意应用中按下 { $shortcut } 时，打开 { -brand-short-name } 小窗
zen-settings-window-little-external-links = 来自其他应用的链接将在 { -brand-short-name } 小窗中打开
zen-settings-window-glance-header = 浮窗预览
zen-settings-window-glance-description = 浮窗预览会在当前标签页上方以预览形式打开链接，非常适合快速查找信息。
zen-settings-window-glance-trigger = 若在按下 { $shortcut } 时点击链接，则在浮窗预览中打开
zen-settings-window-glance-external-links = 点击指向其他网站的链接时在浮窗预览中打开
zen-settings-window-glance-external-links-note = 只影响常驻标签页和固定标签页
zen-settings-window-space-routing = 选择链接在 { -brand-short-name } 中打开的位置。
zen-settings-window-space-routing-button = 工作区路由…

## Search

zen-settings-window-search-engine = 默认搜索引擎
zen-settings-window-search-suggestions = 显示搜索建议
zen-settings-window-search-suggestions-private = 在隐私窗口中显示搜索建议
zen-settings-window-site-search-key = 网站搜索键
zen-settings-window-site-search-key-description = 在地址栏输入网站或网站的关键词后按下此键，即可开始搜索。
zen-settings-window-site-search-key-tab = 
    .label = Tab
zen-settings-window-site-search-key-tab-or-space = 
    .label = Tab 或 Space
zen-settings-window-search-engines-header = 搜索引擎
zen-settings-window-search-engines-description = 在地址栏中输入搜索引擎的关键词以使用该引擎搜索。关闭某个搜索引擎可将其从搜索结果中隐藏。
zen-settings-window-search-keyword = 
    .placeholder = 关键词
    .aria-label = 关键词
zen-settings-window-search-engine-remove = 
    .title = 移除
zen-settings-window-search-add = 添加搜索引擎…
zen-settings-window-search-restore = 恢复默认设置

## Language

zen-settings-window-language = { -brand-short-name } 语言
zen-settings-window-language-note = 更改默认语言可能会让网站更容易追踪您。
zen-settings-window-language-more = 
    .label = 更多语言…
zen-settings-window-website-languages = 网站首选语言
zen-settings-window-website-languages-button = 选择…
zen-settings-window-translations-header = 翻译
zen-settings-window-translations-enabled = 翻译网页
zen-settings-window-translations-offer = 询问是否将页面翻译为其他语言
zen-settings-window-translations-languages = 自动翻译或永不翻译的语言
zen-settings-window-translations-button = 翻译设置…
zen-settings-window-spelling-header = 拼写检查
zen-settings-window-spellcheck = 在您输入时检查拼写
zen-settings-window-dictionaries = 字典
zen-settings-window-dictionaries-download = 下载字典…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = 输入功能名称或快捷键
zen-settings-window-shortcuts-header = 键盘快捷键
zen-settings-window-shortcuts-description = 选择一个快捷键，然后按下按键以录制新的快捷键。按下 Del 键以移除快捷键，或按下 Esc 键以取消操作。
zen-settings-window-shortcuts-customized = 您的快捷键
zen-settings-window-shortcuts-conflict = 
    .aria-label = 当网站使用相同的快捷键时
zen-settings-window-shortcuts-conflict-both = 
    .label = 同时使用
zen-settings-window-shortcuts-conflict-zen = 
    .label = 优先使用 { -brand-short-name } 快捷键
zen-settings-window-shortcuts-conflict-website = 
    .label = 优先使用网站快捷键
zen-settings-window-shortcuts-conflict-both-description = 按下一次快捷键时使用网站快捷键，按下两次时则使用 { -brand-short-name } 快捷键。
zen-settings-window-shortcuts-conflict-zen-description = 当网站使用相同的快捷键时，总是使用 { -brand-short-name } 的快捷键。
zen-settings-window-shortcuts-conflict-website-description = 当网站使用相同的快捷键时，总是使用网站的快捷键。
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } 始终使用此快捷键，因此网站无法接管此快捷键。
zen-settings-window-shortcuts-reset-one = 恢复默认快捷键
zen-settings-window-shortcuts-more = •••
    .title = 更多
zen-settings-window-shortcuts-menu-remove = 
    .label = 移除快捷键
zen-settings-window-shortcuts-menu-reset-all = 
    .label = 重置所有快捷键
zen-settings-window-shortcuts-menu-extensions = 
    .label = 扩展快捷键…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = 按下按键…
zen-settings-window-shortcuts-no-window = 打开 { -brand-short-name } 窗口以查看并更改其快捷键。
zen-settings-window-shortcuts-no-results = 没有找到与搜索匹配的快捷键。

## Sync

zen-settings-window-sync-signed-out = 让 { -brand-short-name } 随您而行
zen-settings-window-sync-signed-out-description = 登录以在您的设备间同步工作区、书签、保存的密码等信息。
zen-settings-window-sync-sign-in = 登录…
zen-settings-window-sync-account-header = 账户
zen-settings-window-sync-manage-account = 管理帐户
zen-settings-window-sync-not-verified = 此帐户需要验证
zen-settings-window-sync-login-failed = 重新登录以保持同步
zen-settings-window-sync-sign-in-again = 重新登录…
zen-settings-window-sync-header = 同步
zen-settings-window-sync-settings = 同步设置…
zen-settings-window-dialog-done = 已完成
zen-settings-window-dialog-close = 
    .title = 关闭
    .aria-label = 关闭
zen-settings-window-sync-off = 同步已关闭
zen-settings-window-sync-turn-on = 开启同步…
zen-settings-window-sync-status = 状态
zen-settings-window-sync-status-syncing = 正在同步…
zen-settings-window-sync-status-never = 尚未同步
zen-settings-window-sync-status-just-now = 刚刚更新
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = 更新于 { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = 立即同步
zen-settings-window-sync-engine-spaces = 工作区
zen-settings-window-sync-spaces-unpinned = 包含未固定的标签页
zen-settings-window-sync-spaces-unpinned-description = 同步时不仅同步每个工作区的固定标签页和文件夹，也同步普通标签页。
zen-settings-window-sync-engine-bookmarks = 书签
zen-settings-window-sync-engine-history = 历史记录
zen-settings-window-sync-engine-tabs = 已打开的标签页
zen-settings-window-sync-engine-passwords = 密码
zen-settings-window-sync-engine-addons = 附加组件
zen-settings-window-sync-engine-prefs = 设置
zen-settings-window-sync-note = 同步数据是端到端加密的。
zen-settings-window-sync-connect-device = 连接另一台设备…
zen-settings-window-sync-sign-out = 退出登录…
zen-settings-window-sync-more = 更多同步设置…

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
zen-settings-window-window-header = 窗口
zen-settings-window-haptic-feedback = 调整标签页顺序时增加触觉反馈
zen-settings-window-drag-from-content = 在页面顶部拖动窗口
zen-settings-window-compact-flash-popup = 在紧凑模式下切换标签页时，短暂显示工具栏
zen-settings-window-performance-header = 性能
zen-settings-window-more-settings = 更多设置…
