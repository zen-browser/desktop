# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = fyrirliggjandi notkunarsnið
unified-extensions-description = Forritsaukar eru notaðir til að auðga notagildi í { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Endurlesa Mikilvægt-flipa
           *[false] Endurlesa festan flipa
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Fjarlægja úr Mikilvægt-flipum
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Breyta vefslóð á Mikilvægt
           *[false] Breyta vefslóð fests flipa
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Skipta út fyrir fyrirliggjandi vefslóð
    .accesskey = P
tab-context-zen-edit-pinned-url = 
    .label = Breyta…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Skipta um merkingu...
tab-context-zen-edit-icon = 
    .label = Skipta um táknmynd...
zen-themes-corrupted = Viðbrigðaskráin þín fyrir { -brand-short-name } er skemmd. Þau notast í staðinn við sjálfgefið þema.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification = Nýja vefslóðastikan hefur verið virkjuð sem fjarlægir þörfina á nýjum flipasíðum.<br/><br/>Prófaðu að opna nýjan flipa til að sjá nýju vefslóðastikuna í notkun!
zen-disable = Gera óvirkt
pictureinpicture-minimize-btn = 
    .aria-label = Lágmarka
    .tooltip = Fela
zen-panel-ui-gradient-generator-custom-color = Sérsniðinn litur
zen-copy-urls-confirmation =
    { $count ->
        [1] Afritaði fyrirliggjandi slóð!
       *[other] Afritaði { $count } slóðir!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Afritaði fyrirliggjandi slóð sem Markdown!
       *[other] Afritaði { $count } slóðir sem Markdown!
    }
zen-general-cancel-label = 
    .label = Hætta við
zen-general-confirm = 
    .label = Staðfesta
zen-pinned-tab-replaced = URL-slóð festa flipans hefur verið skipt út með fyrirliggjandi slóð!
zen-pinned-tab-url-edited = Vefslóð festa flipans hefur verið breytt!
zen-pinned-tab-url-invalid = Þetta virðist ekki vera gild vefslóð.
zen-pinned-tab-edit-url-title = Breyta festri vefslóð
zen-pinned-tab-edit-url-label = Sláðu inn slóðina sem þessi festi flipi ætti að vísa á:
zen-tabs-renamed = Tókst að endurnefna flipann!
zen-background-tab-opened-toast = Nýr bakgrunnsflipi opnaður!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Tókst að endurnefna vinnusvæðið!
zen-split-view-limit-toast = Get ekki bætt fleiri spjöldum á klofið yfirlit!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> aftur í { $action }
zen-shortcut-blocked-toast-default-action = nota það í { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Hliðarstika falin! Notaðu <span>{ $shortcut }</span> til að birta hana aftur.
zen-toggle-compact-mode-button = 
    .label = Þjappað viðmót
    .tooltiptext = Víxla þjöppuðu viðmóti

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Frekari upplýsingar
zen-close-label = Loka
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Leita...
zen-icons-picker-emoji = 
    .label = Emoji-tákn
zen-icons-picker-svg = 
    .label = Táknmyndir
zen-emojis-picker-search = 
    .placeholder = Leita að emoji-táknum
urlbar-search-mode-zen_actions = Aðgerðir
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
zen-site-data-settings = Stillingar
zen-generic-manage = Sýsla
zen-generic-more = Meira
zen-generic-next = Næsta
zen-essentials-promo-label = Bæta við Mikilvægt
zen-essentials-promo-sublabel = Hafðu eftirlætisflipana þína við hendina
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Leyft
zen-site-data-setting-block = Lokað á
zen-site-data-protections-enabled = Virkt
zen-site-data-protections-disabled = Óvirkt
zen-site-data-security-info-extension = 
    .label = Forritsauki
zen-site-data-security-info-secure = 
    .label = Öruggt
zen-site-data-security-info-not-secure = 
    .label = Ekki öruggt
zen-site-data-manage-addons = 
    .label = Sýsla með forritsauka
zen-site-data-get-addons = 
    .label = Bæta við forritsaukum
zen-site-data-site-settings = 
    .label = Allar vefsvæðastillingar
zen-site-data-header-share = 
    .tooltiptext = Deila þessari síðu
zen-site-data-header-boost = 
    .tooltiptext = Búa til endurhönnun
zen-site-data-header-reader-mode = 
    .tooltiptext = Fara í lesham
zen-site-data-header-screenshot = 
    .tooltiptext = Taka skjámynd
zen-site-data-header-bookmark = 
    .tooltiptext = Bókamerkja þessa síðu
zen-browser-toolbar = 
    .aria-label = Verkfærastika síðu
zen-browser-toolbar-url = 
    .tooltiptext = Breyta vistfangi
zen-browser-toolbar-input = 
    .aria-label = Vistfang
    .placeholder = Settu inn vistfang
zen-browser-toolbar-portrait = 
    .tooltiptext = Taka mynd í lóðréttum ham
zen-browser-toolbar-screenshot = 
    .tooltiptext = Taka skjámynd
zen-browser-toolbar-capture = 
    .aria-label = Lóðrétt myndataka
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Hreinn bakgrunnur
zen-browser-toolbar-capture-hue = 
    .aria-label = Bakgrunnslitur
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Bakgrunnur skjáborðs
zen-browser-toolbar-capture-copy = 
    .label = Taka mynd í lóðréttum ham
zen-browser-toolbar-capture-copied-toast = Skjámynd afrituð á klippispjaldið!
zen-browser-toolbar-menu-copy-url = 
    .label = Afrita slóð
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Sýsla með forritsauka…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Birta fulla slóð
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Fela fulla slóð
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Opna vefstjórnborð
zen-browser-toolbar-network = 
    .tooltiptext = Open Network panel
zen-browser-toolbar-inspector = 
    .tooltiptext = Open Inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Upplýsingar vefsvæðis
zen-browser-toolbar-rearrange = 
    .tooltiptext = Dragðu til að endurraða
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Loka flipa
zen-urlbar-copy-url-button = 
    .tooltiptext = Afrita slóð
zen-site-data-setting-site-protection = Vörn gegn rakningu
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Ný miðstöð fyrir forritsauka, aðgangsheimildir og fleira
zen-site-data-panel-feature-callout-subtitle = Smelltu á táknmyndina til að sýsla með stillingar vefsvæða, skoða öryggisupplýsingar, hafa aðgang að forritsaukum og framkvæma ýmsar algengar aðgerðir.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Opna tengil í Skyndisýn
    .accesskey = G
zen-sidebar-notification-updated-heading = Uppfærslu lokið!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Nýtt á döfinni í { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Skoða útgáfuupplýsingar
zen-sidebar-notification-donate-label = Styrkja { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Styrkja verkefnið með framlagi
zen-sidebar-notification-restart-safe-mode-label = Bilaði eitthvað?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Endurræsa í öruggum ham
zen-window-sync-migration-dialog-title = Samstilltu gluggana þína
zen-window-sync-migration-dialog-message = Zen samstillir núna glugga á sama tæki, þannig að breytingar í einum glugga endurspeglast samstundis í hinum.
zen-window-sync-migration-dialog-learn-more = Frekari upplýsingar
zen-window-sync-migration-dialog-accept = Skilið
zen-appmenu-new-blank-window = 
    .label = Nýr auður gluggi
zen-appmenu-new-little-window = 
    .label = Nýr smágluggi
zen-little-window-open-in-space = Opna í <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Opna í { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Veldu svæði
zen-little-window-title = Litli Zen
zen-little-window-intro-title = Opnað í <i data-l10n-name="name">Litla Zen</i>
zen-little-window-intro-description = Smelltu á “Opna í” til að flytja þessa síðu yfir í fullan glugga, eða á { $shortcut } til að loka
zen-little-window-shortcut-notice-title = 
    .value = This shortcut opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-description = 
    .value = Þú getur slökkt á þessu hér, eða síðar í stillingunum.
zen-little-window-shortcut-notice-turn-off = 
    .label = Slökkva
zen-little-window-shortcut-notice-dismiss = 
    .label = Hafna
zen-little-window-download-source = 
    .value = Frá { $host }
