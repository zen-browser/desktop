# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = nykyinen profiili
unified-extensions-description = Laajennuksia käytetään tuomaan enemmän ylimääräisiä toimintoja { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Reset Essential Tab
           *[false] Reset Pinned Tab
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } täytetty paikka
tab-context-zen-remove-essential = 
    .label = Poista olennaisista
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Edit Essential URL
           *[false] Edit Pinned URL
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Replace with Current URL
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Edit…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Change Label...
tab-context-zen-edit-icon = 
    .label = Change Icon...
zen-themes-corrupted = { -brand-short-name } modejasi tiedosto on vioittunut. Ne on palautettu oletusteemaan.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Uusi URL-palkki on otettu käyttöön, uusia välilehtisivuja ei enää tarvita.<br/><br/>
    Kokeile avata uusi välilehti nähdäksesi uuden URL-palkin toiminnassa!
zen-disable = Poista käytöstä
pictureinpicture-minimize-btn = 
    .aria-label = Minimoi
    .tooltip = Minimoi
zen-panel-ui-gradient-generator-custom-color = Muokattu Väri
zen-copy-urls-confirmation =
    { $count ->
        [1] Copied current URL!
       *[other] Copied { $count } URLs!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Copied current URL as Markdown!
       *[other] Copied { $count } URLs as Markdown!
    }
zen-general-cancel-label = 
    .label = Peruuta
zen-general-confirm = 
    .label = Vahvista
zen-pinned-tab-replaced = Pinned tab URL has been replaced with the current URL.
zen-pinned-tab-url-edited = Pinned tab URL has been updated!
zen-pinned-tab-url-invalid = That doesn't look like a valid URL.
zen-pinned-tab-edit-url-title = Edit Pinned URL
zen-pinned-tab-edit-url-label = Enter the URL this pinned tab should point to:
zen-tabs-renamed = Välilehti on nimetty uudelleen!
zen-background-tab-opened-toast = Uusi taustavälilehti avattu!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Työtila on nimetty uudelleen!
zen-split-view-limit-toast = Can't add more panels to the split view!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Kompakti Tila
    .tooltiptext = Ota käyttöön Kompakti tila

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Lue Lisää
zen-close-label = Sulje
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Hae...
zen-icons-picker-emoji = 
    .label = Emojit
zen-icons-picker-svg = 
    .label = Kuvakkeet
zen-emojis-picker-search = 
    .placeholder = Search emojis
urlbar-search-mode-zen_actions = Toiminnot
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
zen-site-data-settings = Asetukset
zen-generic-manage = Hallitse
zen-generic-more = Lisää
zen-generic-next = Seuraava
zen-essentials-promo-label = Add to Essentials
zen-essentials-promo-sublabel = Keep your favorite tabs just a click away
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Sallittu
zen-site-data-setting-block = Estetty
zen-site-data-protections-enabled = Käytössä
zen-site-data-protections-disabled = Pois käytöstä
zen-site-data-security-info-extension = 
    .label = Laajennus
zen-site-data-security-info-secure = 
    .label = Turvallinen
zen-site-data-security-info-not-secure = 
    .label = Ei turvallinen
zen-site-data-manage-addons = 
    .label = Hallita Laajennuksia
zen-site-data-get-addons = 
    .label = Lisää Laajennuksia
zen-site-data-site-settings = 
    .label = Kaikki Sivuston Asetukset
zen-site-data-header-share = 
    .tooltiptext = Jaa Tämä Sivu
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Siirry lukutilaan
zen-site-data-header-screenshot = 
    .tooltiptext = Ota kuvakaappaus
zen-site-data-header-bookmark = 
    .tooltiptext = Lisää Tämä Sivu Kirjanmerkkeihin
zen-browser-toolbar = 
    .aria-label = Page toolbar
zen-browser-toolbar-url = 
    .tooltiptext = Edit address
zen-browser-toolbar-input = 
    .aria-label = Address
    .placeholder = Enter an address
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Take a screenshot
zen-browser-toolbar-capture = 
    .aria-label = Portrait capture
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Plain background
zen-browser-toolbar-capture-hue = 
    .aria-label = Background color
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Desktop background
zen-browser-toolbar-capture-copy = 
    .label = Capture in Portrait Mode
zen-browser-toolbar-capture-copied-toast = Screenshot copied to the clipboard!
zen-browser-toolbar-menu-copy-url = 
    .label = Copy URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Manage Extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Show Full URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Hide Full URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Open Web Console
zen-browser-toolbar-network = 
    .tooltiptext = Open Network panel
zen-browser-toolbar-inspector = 
    .tooltiptext = Open Inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Site information
zen-browser-toolbar-rearrange = 
    .tooltiptext = Drag to rearrange
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Close Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = Kopioi URL
zen-site-data-setting-site-protection = Seuranta Suojaus
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Uusi koti lisäosille, käyttöoikeuksille ja paljon muuta
zen-site-data-panel-feature-callout-subtitle = Klikkaa kuvaketta hallitaksesi sivuston asetuksia, tarkastella tietoturvatietoja, käyttää laajennuksia ja suorittaa yhteisiä toimintoja.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Avaa linkki vilkaisussa
    .accesskey = G
zen-sidebar-notification-updated-heading = Päivitys valmis!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Mitä uutta { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Katso Julkaisutiedot
zen-sidebar-notification-donate-label = Support { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Donate to the project
zen-sidebar-notification-restart-safe-mode-label = Jotain rikki?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Käynnistä uudelleen vianmääritystilassa
zen-window-sync-migration-dialog-title = Keep Your Windows in Sync
zen-window-sync-migration-dialog-message = Zen now syncs windows on the same device, so changes in one window are reflected across the others instantly.
zen-window-sync-migration-dialog-learn-more = Learn More
zen-window-sync-migration-dialog-accept = Got It
zen-appmenu-new-blank-window = 
    .label = New blank window
zen-appmenu-new-little-window = 
    .label = New Little Window
zen-little-window-open-in-space = Open in <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Open in { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Choose a Space
zen-little-window-title = Little Zen
zen-little-window-intro-title = Opened in <i data-l10n-name="name">Little Zen</i>
zen-little-window-intro-description = Click “Open in” to move this page to a full window, or { $shortcut } to close
zen-little-window-shortcut-notice-title = 
    .value = This shortcut opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-description = 
    .value = You can turn it off here, or later in Settings.
zen-little-window-shortcut-notice-turn-off = 
    .label = Turn Off
zen-little-window-shortcut-notice-dismiss = 
    .label = Dismiss
zen-little-window-download-source = 
    .value = From { $host }
