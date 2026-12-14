# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = مساحات العمل
zen-panel-ui-spaces-label = 
    .label = المساحات
zen-panel-ui-workspaces-create = 
    .label = إنشاء مساحة عمل
zen-panel-ui-folder-create = 
    .label = إنشاء مِلف
zen-panel-ui-live-folder-create = 
    .label = مجلد ديناميكي
zen-panel-ui-new-empty-split = 
    .label = تقسيم جديد
zen-workspaces-panel-context-delete = 
    .label = حذف مساحة العمل
    .accesskey = د
zen-workspaces-panel-change-name = 
    .label = تغيير الاسم
zen-workspaces-panel-change-icon = 
    .label = تغيير الأيقونة
zen-workspaces-panel-context-default-profile = 
    .label = تعيين المِلَفّ الشخصي
zen-workspaces-panel-unload = 
    .label = إلغاء تحميل المساحة
zen-workspaces-panel-unload-others = 
    .label = إلغاء تحميل جميع المساحات الأخرى
zen-workspaces-change-theme = 
    .label = تعديل السمة
zen-workspaces-panel-context-open = 
    .label = فتح فضاء العمل
    .accesskey = ع
zen-workspaces-panel-context-edit = 
    .label = تعديل فضاء العمل
    .accesskey = ه
zen-bookmark-edit-panel-workspace-selector = 
    .value = المساحات
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = تكميلي
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = تقسيم
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = متشابهة
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = ثلاثي
zen-panel-ui-gradient-generator-algo-floating = 
    .label = عائم
zen-panel-ui-gradient-click-to-add = انقر لإضافة لون
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = اسم المساحة
zen-move-tab-to-workspace-button = 
    .label = نقل إلى...
    .tooltiptext = نقل جميع علامات التبويب في هذه النافذة إلى مساحة
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = الملف الشخصي
    .tooltiptext = تستخدم الملفات الشخصية لفصل ملفات تعريف الارتباط وبيانات الموقع بين المساحات.
zen-workspace-creation-header = إنشاء مساحة
zen-workspace-creation-label = يتم استخدام المساحات لتنظيم علامات التبويب والجلسات الخاصة بك.
zen-workspace-default-profile = Default
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = حذف المساحة؟
zen-workspaces-delete-workspace-body = هل أنت متأكد من رغبتك في حذف { $name }؟ لا يمكن التراجع عن هذا الإجراء.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = تم إغلاق علامات التبويب! استخدم <span>{ $shortcut }</span> للتراجع.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = إمسح
    .tooltiptext = إغلاق جميع علامات التبويب الغير مثبتة
zen-panel-ui-workspaces-change-forward = 
    .label = المساحة التالية
zen-panel-ui-workspaces-change-back = 
    .label = المساحة السابقة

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
