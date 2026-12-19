# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = nuværende profil
unified-extensions-description = Udvidelser bruges til at bringe ekstra funktionalitet ind i { -brand-short-name }.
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
tab-context-zen-add-essential-badge = { $num } / { $max } slots filled
tab-context-zen-remove-essential = 
    .label = Fjern fra Essentielle
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Edit Essential URL
           *[false] Edit Pinned URL
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Udskift med Nuværende URL
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Rediger...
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
zen-themes-corrupted = Din { -brand-short-name } mods-fil er beskadiget. De er blevet nulstillet til standardtemaet.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Den nye URL-linje er aktiveret og fjerner dermed behovet for nye fanesider.<br/><br/>
    Prøv at åbne en ny fane for at se den i aktion!
zen-disable = Deaktiver
pictureinpicture-minimize-btn = 
    .aria-label = Minimer
    .tooltip = Minimer
zen-panel-ui-gradient-generator-custom-color = Brugerdefineret Farve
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
    .label = Annuller
zen-general-confirm = 
    .label = Bekræft
zen-pinned-tab-replaced = Den fastgjorte fane-URL blev erstattet med den aktuelle.
zen-pinned-tab-url-edited = Pinned tab URL has been updated!
zen-pinned-tab-url-invalid = That doesn't look like a valid URL.
zen-pinned-tab-edit-url-title = Rediger Fastgjorte URL
zen-pinned-tab-edit-url-label = Enter the URL this pinned tab should point to:
zen-tabs-renamed = Fanen blev omdøbt!
zen-background-tab-opened-toast = Ny baggrundsfane åbnet!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Arbejdsområde blev omdøbt!
zen-split-view-limit-toast = Kan ikke tilføje flere paneler til denne delte visning!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Kompakt tilstand
    .tooltiptext = Kompakt tilstand til/fra

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Lær mere
zen-close-label = Luk
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Søg...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Ikoner
zen-emojis-picker-search = 
    .placeholder = Søg emojis
urlbar-search-mode-zen_actions = Handlinger
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Søg { $name }
zen-site-search-hint-key = Press Tab
zen-site-search-hint-key-or-space = Press Tab or Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Søg { $name } for { $query }
zen-site-data-settings = Indstillinger
zen-generic-manage = Administrer
zen-generic-more = Mere
zen-generic-next = Næste
zen-essentials-promo-label = Gem i Essentielle
zen-essentials-promo-sublabel = Hold dine yndlings faner et klik væk
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Tilladt
zen-site-data-setting-block = Blokeret
zen-site-data-protections-enabled = Aktiveret
zen-site-data-protections-disabled = Deaktiveret
zen-site-data-security-info-extension = 
    .label = Udvidelse
zen-site-data-security-info-secure = 
    .label = Sikker
zen-site-data-security-info-not-secure = 
    .label = Ikke sikker
zen-site-data-manage-addons = 
    .label = Administrer udvidelser
zen-site-data-get-addons = 
    .label = Tilføj udvidelser
zen-site-data-site-settings = 
    .label = Alle Side Indstillinger
zen-site-data-header-share = 
    .tooltiptext = Del Denne Side
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Åben Læsertilstand
zen-site-data-header-screenshot = 
    .tooltiptext = Tag et Skærmbillede
zen-site-data-header-bookmark = 
    .tooltiptext = Tilføj Side til Bogmærker
zen-browser-toolbar = 
    .aria-label = Page toolbar
zen-browser-toolbar-url = 
    .tooltiptext = Rediger Adresse
zen-browser-toolbar-input = 
    .aria-label = Adresse
    .placeholder = Enter an address
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Tag et skærmbillede
zen-browser-toolbar-capture = 
    .aria-label = Portrait capture
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Plain background
zen-browser-toolbar-capture-hue = 
    .aria-label = Baggrunds farve
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Skrivebords Baggrund
zen-browser-toolbar-capture-copy = 
    .label = Capture in Portrait Mode
zen-browser-toolbar-capture-copied-toast = Skærmbillede kopieret til udklipsholder!
zen-browser-toolbar-menu-copy-url = 
    .label = Kopier URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Håndter Udvidelser...
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Vis det Fulde URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Skjul det Fulde URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Åben Web Konsol
zen-browser-toolbar-network = 
    .tooltiptext = Open Network panel
zen-browser-toolbar-inspector = 
    .tooltiptext = Åben Inspektor
zen-browser-toolbar-site-info = 
    .tooltiptext = Site information
zen-browser-toolbar-rearrange = 
    .tooltiptext = Drag to rearrange
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Close Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = Kopiér URL
zen-site-data-setting-site-protection = Sporingsbeskyttelse
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Et nyt hjem for tilføjelser, tilladelser og mere
zen-site-data-panel-feature-callout-subtitle = Klik ikonet for at administrere side indstillinger, se sikkerhedsoplysninger, tilgå udvidelser, og udføre almindelige handlinger.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Open Link in Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Opdatering Fuldført!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Hvad er nyt i { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Se Udgivelsesnoter
zen-sidebar-notification-donate-label = Support { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Donate to the project
zen-sidebar-notification-restart-safe-mode-label = Noget der ikke virker?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Genstart i Beskyttet Tilstand
zen-window-sync-migration-dialog-title = Hold Dine Vinduer Synkroniseret
zen-window-sync-migration-dialog-message = Zen synkroniserer nu vinduer på samme enhed, så ændringer i et vindue afspejles øjeblikkeligt på tværs af de andre.
zen-window-sync-migration-dialog-learn-more = Lær Mere
zen-window-sync-migration-dialog-accept = Forstået
zen-appmenu-new-blank-window = 
    .label = Nyt tomt vindue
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
    .value = Du kan slå det fra her, eller senere i Indstillinger.
zen-little-window-shortcut-notice-turn-off = 
    .label = Slå Fra
zen-little-window-shortcut-notice-dismiss = 
    .label = Dismiss
zen-little-window-download-source = 
    .value = Fra { $host }
