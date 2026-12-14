# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = מרחבים
zen-panel-ui-spaces-label = 
    .label = מרחבים
zen-panel-ui-workspaces-create = 
    .label = יצירת מרחב
zen-panel-ui-folder-create = 
    .label = יצירת תיקייה
zen-panel-ui-live-folder-create = 
    .label = תיקייה חיה
zen-panel-ui-new-empty-split = 
    .label = פיצול חדש
zen-workspaces-panel-context-delete = 
    .label = מחיקת מרחב
    .accesskey = ג
zen-workspaces-panel-change-name = 
    .label = שינוי שם
zen-workspaces-panel-change-icon = 
    .label = שינוי סמל
zen-workspaces-panel-context-default-profile = 
    .label = הגדרת פרופיל
zen-workspaces-panel-unload = 
    .label = כיבוי מרחב
zen-workspaces-panel-unload-others = 
    .label = Unload All Other Spaces
zen-workspaces-change-theme = 
    .label = עריכת ערכת נושא
zen-workspaces-panel-context-open = 
    .label = פתיחת מרחב עבודה
    .accesskey = ם
zen-workspaces-panel-context-edit = 
    .label = עריכת מרחב עבודה
    .accesskey = ק
zen-bookmark-edit-panel-workspace-selector = 
    .value = מרחבים
    .accesskey = '
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = משלים
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = חצוי
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = אנלוגי
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = טריאדי
zen-panel-ui-gradient-generator-algo-floating = 
    .label = מרחף
zen-panel-ui-gradient-click-to-add = יש ללחוץ כדי להוסיף צבע
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = שם מרחב
zen-move-tab-to-workspace-button = 
    .label = העברה אל...
    .tooltiptext = העברת כל הלשוניות בחלון זה למרחב
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = פרופיל
    .tooltiptext = פרופילים משמשים להפרדת קובצי Cookie ונתוני אתר בין מרחבים שונים.
zen-workspace-creation-header = יצירת מרחב
zen-workspace-creation-label = המרחבים משמשים לסידור לשוניות והפעלות.
zen-workspace-default-profile = Default
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = למחוק את המרחב?
zen-workspaces-delete-workspace-body = למחוק את { $name }? לא ניתן לבטל פעולה זו.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = הלשוניות נסגרו! לחיצה על <span>{ $shortcut }</span> תבטל את הסגירה.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = ניקוי
    .tooltiptext = סגירת כל הלשוניות שאינן מוצמדות
zen-panel-ui-workspaces-change-forward = 
    .label = מרחב הבא
zen-panel-ui-workspaces-change-back = 
    .label = מרחב קודם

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
