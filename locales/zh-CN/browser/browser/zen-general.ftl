# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = 当前配置文件
unified-extensions-description = 扩展为 { -brand-short-name } 提供额外功能。
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] 重置常驻标签页
           *[false] 重置固定标签页
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = 常驻标签页
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = 从常驻标签页中移除
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] 编辑常驻标签页
           *[false] 编辑固定标签页
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = 替换为当前网址
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = 编辑…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] 常驻标签页被重置时返回此页面。
           *[false] 标签页被重置时返回此页面。
        }
tab-context-zen-edit-title = 
    .label = 更改标签…
tab-context-zen-edit-icon = 
    .label = 更改图标…
zen-themes-corrupted = 您的 { -brand-short-name } 模组文件已损坏。它们已重置为默认主题。
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification = 新的地址栏已启用，不再需要新标签页。<br/><br/>打开一个新标签页来试试看新地址栏！
zen-disable = 禁用
pictureinpicture-minimize-btn = 
    .aria-label = 最小化
    .tooltip = 最小化
zen-panel-ui-gradient-generator-custom-color = 自定义颜色
zen-copy-urls-confirmation =
    { $count ->
        [1] 已复制当前网址！
       *[other] 已复制 { $count } 个网址！
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] 已将当前网址以 Markdown 格式复制 ！
       *[other] 已将 { $count } 个网址以 Markdown 格式复制 ！
    }
zen-general-cancel-label = 
    .label = 取消
zen-general-confirm = 
    .label = 确认
zen-pinned-tab-replaced = 固定标签页的网址已更新为当前页面网址！
zen-pinned-tab-url-edited = 固定标签页的网址已更新！
zen-pinned-tab-url-invalid = 网址无效。
zen-pinned-tab-edit-url-title = 编辑固定标签页
zen-pinned-tab-edit-url-label = 请输入此固定标签页应指向的网址：
zen-tabs-renamed = 标签页重命名成功！
zen-background-tab-opened-toast = 新的后台标签页已打开 ！
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = 工作区重命名成功！
zen-split-view-limit-toast = 无法在分屏视图中添加更多面板！
zen-shortcut-blocked-toast = 再按一次 <span>{ $shortcut }</span> 以{ $action }
zen-shortcut-blocked-toast-default-action = 在 { -brand-short-name } 中使用该快捷键
zen-sidebar-drag-collapsed-toast = 侧边栏已隐藏！按 <span>{ $shortcut }</span> 即可重新显示侧边栏。
zen-toggle-compact-mode-button = 
    .label = 紧凑模式
    .tooltiptext = 切换紧凑模式

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = 了解更多
zen-close-label = 关闭
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = 搜索…
zen-icons-picker-emoji = 
    .label = 表情符号
zen-icons-picker-svg = 
    .label = 图标集
zen-emojis-picker-search = 
    .placeholder = 搜索表情符号
urlbar-search-mode-zen_actions = 操作
urlbar-search-mode-workspaces = 工作区
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = 在 { $name } 上搜索
zen-site-search-hint-key = 按下 Tab 键
zen-site-search-hint-key-or-space = 按下 Tab 键或 Space 键
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = 在 { $name } 上搜索 “{ $query }”
zen-site-data-settings = 设置
zen-generic-manage = 管理
zen-generic-more = 更多
zen-generic-next = 下一步
zen-essentials-promo-label = 添加到常驻标签页
zen-essentials-promo-sublabel = 让您常用的标签页触手可及
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = 允许
zen-site-data-setting-block = 阻止
zen-site-data-protections-enabled = 开启
zen-site-data-protections-disabled = 关闭
zen-site-data-security-info-extension = 
    .label = 扩展
zen-site-data-security-info-secure = 
    .label = 安全
zen-site-data-security-info-not-secure = 
    .label = 不安全
zen-site-data-manage-addons = 
    .label = 管理扩展
zen-site-data-get-addons = 
    .label = 添加扩展
zen-site-data-site-settings = 
    .label = 所有站点设置
zen-site-data-header-share = 
    .tooltiptext = 分享此页面
zen-site-data-header-boost = 
    .tooltiptext = 新建 Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = 进入阅读模式
zen-site-data-header-screenshot = 
    .tooltiptext = 截图
zen-site-data-header-bookmark = 
    .tooltiptext = 为此页面添加书签
zen-browser-toolbar = 
    .aria-label = 页面工具栏
zen-browser-toolbar-url = 
    .tooltiptext = 编辑地址
zen-browser-toolbar-input = 
    .aria-label = 地址
    .placeholder = 输入地址
zen-browser-toolbar-portrait = 
    .tooltiptext = 以画框模式截图
zen-browser-toolbar-screenshot = 
    .tooltiptext = 截图
zen-browser-toolbar-capture = 
    .aria-label = 画框截图
zen-browser-toolbar-capture-plain = 
    .tooltiptext = 纯色背景
zen-browser-toolbar-capture-hue = 
    .aria-label = 背景颜色
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = 桌面背景
zen-browser-toolbar-capture-copy = 
    .label = 以画框模式截图
zen-browser-toolbar-capture-copied-toast = 屏幕截图已复制到剪贴板！
zen-browser-toolbar-menu-copy-url = 
    .label = 复制网址
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = 管理扩展…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = 显示完整网址
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = 隐藏完整网址
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = 打开 Web 控制台
zen-browser-toolbar-network = 
    .tooltiptext = 打开网络面板
zen-browser-toolbar-inspector = 
    .tooltiptext = 打开查看器
zen-browser-toolbar-site-info = 
    .tooltiptext = 网站信息
zen-browser-toolbar-rearrange = 
    .tooltiptext = 拖动可调整顺序
zen-browser-toolbar-layout = 
    .tooltiptext = 分屏视图布局
zen-browser-toolbar-unsplit = 
    .tooltiptext = 关闭标签页
zen-urlbar-copy-url-button = 
    .tooltiptext = 复制网址
zen-site-data-setting-site-protection = 跟踪保护
zen-site-data-setting-developer-mode = 开发者模式

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = 附加组件、权限和各种功能的一站式界面
zen-site-data-panel-feature-callout-subtitle = 点击图标以管理站点设置、查看安全信息、访问扩展，还可执行各种操作。
zen-developer-mode-callout-title = 已为此网站开启开发者模式
zen-developer-mode-callout-subtitle = 本地网站会显示此工具栏，您可以在网站信息面板中将其关闭。
zen-developer-mode-callout-disable = 为此网站关闭
zen-developer-mode-callout-keep = 保持开启
zen-open-link-in-glance = 
    .label = 在浮窗预览中打开链接
    .accesskey = G
zen-sidebar-notification-updated-heading = 更新完成！

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = 了解 { -brand-short-name } 的新变化
zen-sidebar-notification-updated-tooltip = 
    .title = 查看更新日志
zen-sidebar-notification-donate-label = 支持 { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = 为此项目捐赠
zen-sidebar-notification-restart-safe-mode-label = 出了什么问题吗？
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = 在排障模式下重启
zen-window-sync-migration-dialog-title = 保持您的窗口同步
zen-window-sync-migration-dialog-message = Zen 现已支持同一设备上的窗口同步，一个窗口的更改将即时同步到其他窗口。
zen-window-sync-migration-dialog-learn-more = 了解更多
zen-window-sync-migration-dialog-accept = 知道了
zen-appmenu-new-blank-window = 
    .label = 新建空白窗口
zen-appmenu-new-little-window = 
    .label = 新建小窗
zen-little-window-open-in-space = 在 <b data-l10n-name="space">{ $space }</b> 中打开
zen-little-window-open-in-new-window = 在 { -brand-short-name } 中打开
zen-little-window-choose-space = 
    .tooltiptext = 选择工作区
zen-little-window-title = Zen 小窗
zen-little-window-intro-title = 已在 <i data-l10n-name="name">Zen 小窗</i> 中打开
zen-little-window-intro-description = 点击“在……中打开”可将此页面移至完整窗口，或按 { $shortcut } 关闭
zen-little-window-shortcut-notice-title = 
    .value = 此快捷键可从任何应用打开 { -brand-short-name } 小窗。
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } 可从任何应用打开 { -brand-short-name } 小窗。
zen-little-window-shortcut-notice-description = 
    .value = 您可以在此处关闭，或者稍后在设置中关闭。
zen-little-window-shortcut-notice-turn-off = 
    .label = 关闭
zen-little-window-shortcut-notice-dismiss = 
    .label = 忽略
zen-little-window-download-source = 
    .value = 来自 { $host }
