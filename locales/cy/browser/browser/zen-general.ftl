# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = y proffil cyfredol
unified-extensions-description = Mae estyniadau'n cael ei defnyddio er mwyn ychwanegu fwy o swyddogaeth i { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Ailosod y Tab Hanfodol
           *[false] Ailosod y Tab wedi'i Binio
        }
    .accesskey = A
tab-context-zen-move-to-essentials = 
    .label = Hanfodion
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } slotiau wedi'u llenwi
tab-context-zen-remove-essential = 
    .label = Dileu o'r Hanfodion
    .accesskey = D
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Golygu URL Hanfodol
           *[false] Golygu URL wedi'i Binio
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Amnewid gyda'r URL Cyfredol
    .accesskey = P
tab-context-zen-edit-pinned-url = 
    .label = Golygu…
    .accesskey = G
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
        [true] Mae ailosod yr Hanfodol yn ei ddychwelyd i'r dudalen hon.
        *[false] Mae ailosod y tab yn ei ddychwelyd i'r dudalen hon.
        }
tab-context-zen-edit-title = 
    .label = Newid Label…
tab-context-zen-edit-icon = 
    .label = Newid Eicon…
zen-themes-corrupted = Mae eich ffeil addasiadau { -brand-short-name } wedi'i llygru. Maen nhw wedi cael eu hailosod i'r thema rhagosodedig.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Mae'r bar URL newydd wedi'i alluogi, sydd yn dileu'r angen am dudalennau tab newydd.<br/><br/>
    Ceisiwch agor tab newydd i weld y bar URL newydd ar waith!
zen-disable = Analluogi
pictureinpicture-minimize-btn = 
    .aria-label = Lleihau
    .tooltip = Lleihau
zen-panel-ui-gradient-generator-custom-color = Lliw Cyfaddas
zen-copy-urls-confirmation =
    { $count ->
        [1] Copïwyd yr URL cyfredol!
       *[other] Copïwyd { $count } URL!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Copïwyd yr URL cyfredol fel Markdown!
       *[other] Copïwyd { $count } URL fel Markdown!
    }
zen-general-cancel-label = 
    .label = Na
zen-general-confirm = 
    .label = Cadarnhau
zen-pinned-tab-replaced = Mae URL y tab wedi'i binio wedi'i newid i'r URL gyfredol!
zen-pinned-tab-url-edited = Mae URL tab wedi'i binio wedi'i ddiweddaru!
zen-pinned-tab-url-invalid = Dyw hwn ddim yn edrych fel URL dilys.
zen-pinned-tab-edit-url-title = Golygu URL wedi'u Pinio
zen-pinned-tab-edit-url-label = Rhowch y URL dylai'r tab pinio hwn bwyntio at:
zen-tabs-renamed = Mae'r tab wedi cael ei ailenwi'n llwyddiannus!
zen-background-tab-opened-toast = Tab cefndir newydd wedi'i agor!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Mae'r Man Gwaith wedi cael ei ailenwi'n llwyddiannus!
zen-split-view-limit-toast = Methu ychwanegu mwy o baneli at y golwg hollt!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> eto i { $action }
zen-shortcut-blocked-toast-default-action = defnyddiwch ef yn { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Bar ochr wedi'i guddio! Defnyddiwch <span>{ $shortcut }</span> i ddychwelyd y bar.
zen-toggle-compact-mode-button = 
    .label = Modd Cryno
    .tooltiptext = Togglo Modd Cryno

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Dysgu Rhagor
zen-close-label = Cau
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Chwilio...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Eiconau
zen-emojis-picker-search = 
    .placeholder = Chwilio emojis
urlbar-search-mode-zen_actions = Gweithredoedd
urlbar-search-mode-workspaces = Gofodau
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Chwiliwch { $name }
zen-site-search-hint-key = Pwyswch Tab
zen-site-search-hint-key-or-space = Pwyswch Tab neu Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Chwiliwch { $name } am “{ $query }”
zen-site-data-settings = Gosodiadau
zen-generic-manage = Rheoli
zen-generic-more = Rhagor
zen-generic-next = Nesaf
zen-essentials-promo-label = Ychwanegu at Hanfodion
zen-essentials-promo-sublabel = Cadwch eich hoff dabiau dim ond un clic i ffwrdd
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Caniatawyd
zen-site-data-setting-block = Rhwystrwyd
zen-site-data-protections-enabled = Galluogwyd
zen-site-data-protections-disabled = Analluogwyd
zen-site-data-security-info-extension = 
    .label = Estyniad
zen-site-data-security-info-secure = 
    .label = Diogel
zen-site-data-security-info-not-secure = 
    .label = Ddim yn Ddiogel
zen-site-data-manage-addons = 
    .label = Rheoli Estyniadau
zen-site-data-get-addons = 
    .label = Ychwanegu Estyniadau
zen-site-data-site-settings = 
    .label = Pob Gosodiad Gwefan
zen-site-data-header-share = 
    .tooltiptext = Rhannu'r Dudalen Hon
zen-site-data-header-boost = 
    .tooltiptext = Creu Hwb
zen-site-data-header-reader-mode = 
    .tooltiptext = Mynd i'r Modd Darllenydd
zen-site-data-header-screenshot = 
    .tooltiptext = Cymryd Llun Sgrin
zen-site-data-header-bookmark = 
    .tooltiptext = Nodi'r Dudalen Hon
zen-browser-toolbar = 
    .aria-label = Bar offer tudalen
zen-browser-toolbar-url = 
    .tooltiptext = Golygu cyfeiriad
zen-browser-toolbar-input = 
    .aria-label = Cyfeiriad
    .placeholder = Gosod dy gyfeiriad cartref
zen-browser-toolbar-portrait = 
    .tooltiptext = Cipio yn y Modd Portread
zen-browser-toolbar-screenshot = 
    .tooltiptext = Cymerwch lun sgrin
zen-browser-toolbar-capture = 
    .aria-label = Ciplun portread
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Cefndir plaen
zen-browser-toolbar-capture-hue = 
    .aria-label = Lliw cefndir
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Cefndir bwrdd gwaith
zen-browser-toolbar-capture-copy = 
    .label = Cipio yn y Modd Portread
zen-browser-toolbar-capture-copied-toast = Copïwyd y sgrinlun i'r clipfwrdd!
zen-browser-toolbar-menu-copy-url = 
    .label = Copïo URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Rheoli Estyniadau…
    .accesskey = R
zen-browser-toolbar-menu-show-full-url = 
    .label = Dangos URL Llawn
    .accesskey = D
zen-browser-toolbar-menu-hide-full-url = 
    .label = Cuddio'r URL Llawn
    .accesskey = u
zen-browser-toolbar-console = 
    .tooltiptext = Agor Consol y We
zen-browser-toolbar-network = 
    .tooltiptext = Agor Panel Rhwydwaith
zen-browser-toolbar-inspector = 
    .tooltiptext = Agor Arolygydd
zen-browser-toolbar-site-info = 
    .tooltiptext = Manylion y wefan
zen-browser-toolbar-rearrange = 
    .tooltiptext = Llusgwch i aildrefnu
zen-browser-toolbar-layout = 
    .tooltiptext = Cynllun golygfa hollt
zen-browser-toolbar-unsplit = 
    .tooltiptext = Cau Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = Copïo URL
zen-site-data-setting-site-protection = Diogelu Rhag Tracio
zen-site-data-setting-developer-mode = Modd Datblygwr

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Cartref newydd ar gyfer ychwanegiadau, caniatâd, a mwy
zen-site-data-panel-feature-callout-subtitle = Cliciwch yr eicon i reoli gosodiadau'r wefan, gweld manylion diogelwch, cael mynediad at estyniadau, a chyflawni gweithredoedd cyffredin.
zen-developer-mode-callout-title = Mae Modd Datblygwr ymlaen ar gyfer y wefan hon
zen-developer-mode-callout-subtitle = Mae gwefannau lleol yn cael y bar offer hwn. Gallwch ei ddiffodd ar gyfer unrhyw safle o'i banel gwybodaeth safle.
zen-developer-mode-callout-disable = Diffodd ar gyfer y Wefan Hon
zen-developer-mode-callout-keep = Cadw ef Ymlaen
zen-open-link-in-glance = 
    .label = Agor y Ddolen yn Cipolwg
    .accesskey = C
zen-sidebar-notification-updated-heading = Diweddariad Wedi'i Gwblhau!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Beth sy'n newydd yn { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Gweld Nodiadau Rhyddhau
zen-sidebar-notification-donate-label = Cymorth { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Cyfrannu at y prosiect
zen-sidebar-notification-restart-safe-mode-label = Rhywbeth wedi torri?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Ailgychwyn yn y Modd Diogel
zen-window-sync-migration-dialog-title = Cadw Eich Ffenestr Wedi'u Cydweddu
zen-window-sync-migration-dialog-message = Mae Zen bellach yn cydweddu ffenestri ar yr un ddyfais, felly mae newidiadau mewn un ffenestr yn cael eu dangos ar y lleill yn syth.
zen-window-sync-migration-dialog-learn-more = Dysgu Rhagor
zen-window-sync-migration-dialog-accept = Iawn
zen-appmenu-new-blank-window = 
    .label = Ffenestr wag newydd
zen-appmenu-new-little-window = 
    .label = Ffenestr Fach Newydd
zen-little-window-open-in-space = Agor yn <b data-l10n-name="space">{ $space}</b>
zen-little-window-open-in-new-window = Agor yn { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Dewis Gofod
zen-little-window-title = Zen bach
zen-little-window-intro-title = Wedi agor yn <i data-l10n-name="name">Little Zen</i>
zen-little-window-intro-description = Cliciwch “Agor yn” i symud y dudalen hon i ffenestr lawn, neu { $shortcut } i gau
zen-little-window-shortcut-notice-title = 
    .value = Mae'r llwybr byr hwn yn agor Bach { -brand-short-name } o unrhyw ap.
zen-little-window-shortcut-notice-title-key = 
    .value = Mae { $shortcut } hwn yn agor Bach { -brand-short-name } o unrhyw ap.
zen-little-window-shortcut-notice-description = 
    .value = Gallwch ei ddiffodd yma, neu'n ddiweddarach yn y Gosodiadau.
zen-little-window-shortcut-notice-turn-off = 
    .label = Troi i Ffwrdd
zen-little-window-shortcut-notice-dismiss = 
    .label = Cau
zen-little-window-download-source = 
    .value = O { $host }
