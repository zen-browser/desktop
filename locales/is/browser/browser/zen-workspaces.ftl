# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Svæði
zen-panel-ui-spaces-label = 
    .label = Svæði
zen-panel-ui-workspaces-create = 
    .label = Búa til vinnusvæði
zen-panel-ui-folder-create = 
    .label = Búa til möppu
zen-panel-ui-live-folder-create = 
    .label = Beintengd mappa
zen-panel-ui-new-empty-split = 
    .label = Ný klofning
zen-workspaces-panel-context-delete = 
    .label = Eyða vinnusvæði
    .accesskey = E
zen-workspaces-panel-change-name = 
    .label = Breyta nafni
zen-workspaces-panel-change-icon = 
    .label = Skipta um táknmynd
zen-workspaces-panel-context-default-profile = 
    .label = Setja notkunarsnið
zen-workspaces-panel-unload = 
    .label = Afhlaða svæði
zen-workspaces-panel-unload-others = 
    .label = Afhlaða öll önnur vinnusvæði
zen-workspaces-change-theme = 
    .label = Breyta þema
zen-workspaces-panel-context-open = 
    .label = Opna vinnusvæði
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Breyta svæði
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Vinnusvæði
    .accesskey = V
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Gagnstætt
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Kljúfa
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Hliðrænt
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Þrípunkta
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Fljótandi
zen-panel-ui-gradient-click-to-add = Smelltu til að bæta við lit
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Smelltu eða strjúktu til að breyta stíl áferðar
zen-workspace-creation-name = 
    .placeholder = Nafn vinnusvæðis
zen-move-tab-to-workspace-button = 
    .label = Flytja í...
    .tooltiptext = Flytja alla flipa í þessum glugga yfir í vinnusvæði
zen-workspaces-panel-context-manage = 
    .label = Sýsla með svæði…
zen-workspace-creation-profile = Notkunarsnið
    .tooltiptext = Notkunarsnið eru til þess að aðskilja vefkökur og gögn vefsvæða á milli vinnusvæða.
zen-workspace-creation-header = Búa til vinnusvæði
zen-workspace-creation-label = Vinnusvæði eru notuð til að skipuleggja flipana þína og vafurlotur.
zen-workspace-default-profile = Sjálfgefið
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Eyða svæði?
zen-workspaces-delete-workspace-body = Ertu viss um að þú viljir eyða { $name }? Þessi aðgerð er ekki afturkallanleg.
zen-workspaces-remote-delete-title = Eyða samstilltu vinnusvæði?
zen-workspaces-remote-delete-body = { $name } var eytt á öðru tæki. Á að eyða því hérna líka? Sé því haldið mun það endurheimtast á hinum tækjunum þínum.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Flipum lokað! Notaðu <span>{ $shortcut }</span> til að afturkalla.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Hreinsa
    .tooltiptext = Loka öllum ófestum flipum
zen-panel-ui-workspaces-change-forward = 
    .label = Næsta svæði
zen-panel-ui-workspaces-change-back = 
    .label = Fyrra svæði

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Lock Space
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Hides this space until you confirm it’s you
zen-space-lock-toggle = 
    .label = Læsa þessu svæði
zen-space-lock-now = 
    .label = Læsa núna
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = To unlock your locked spaces, enter your Windows sign-in details to confirm it’s you.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = unlock your locked spaces
