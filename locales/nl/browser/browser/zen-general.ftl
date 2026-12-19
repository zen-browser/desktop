# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = huidig profiel
unified-extensions-description = Extensies worden gebruikt om extra functionaliteit toe te voegen aan { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Essential-tabblad herstellen
           *[false] Vastgezet tabblad herstellen
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } plekken bezet
tab-context-zen-remove-essential = 
    .label = Verwijderen uit Essentials
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] URL van Essential aanpassen
           *[false] URL van vastgezette tab aanpassen
        }
    .accesskey = V
tab-context-zen-replace-pinned-url-with-current = 
    .label = Vervang door huidige URL
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Bewerken…
    .accesskey = B
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Naam veranderen...
tab-context-zen-edit-icon = 
    .label = Icoon veranderen...
zen-themes-corrupted = Je { -brand-short-name } mods bestand is beschadigd. Ze zijn gereset naar het standaard thema.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    De nieuwe URL-balk is ingeschakeld, waardoor nieuwe tabbladen niet meer nodig zijn.<br/><br/>
    Probeer een nieuw tabblad te openen om de nieuwe URL-balk in actie te zien!
zen-disable = Uitschakelen
pictureinpicture-minimize-btn = 
    .aria-label = Minimaliseren
    .tooltip = Minimaliseren
zen-panel-ui-gradient-generator-custom-color = Aangepaste kleur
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
    .label = Annuleren
zen-general-confirm = 
    .label = Bevestigen
zen-pinned-tab-replaced = Vastgemaakte tabblad URL is vervangen met de huidige URL!
zen-pinned-tab-url-edited = URL van vastgezette tab is bijgewerkt!
zen-pinned-tab-url-invalid = Dat lijkt niet op een geldige URL.
zen-pinned-tab-edit-url-title = Vastgezette URL bewerken
zen-pinned-tab-edit-url-label = Voer de URL in waar dit vastgezette tabblad naar moet verwijzen:
zen-tabs-renamed = Tabblad is succesvol hernoemd!
zen-background-tab-opened-toast = Nieuw achtergrondtabblad geopend!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Werkruimte succesvol is hernoemd!
zen-split-view-limit-toast = Kan geen panelen meer toevoegen aan de gesplitste weergave!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Zijbalk verborgen! Gebruik <span>{ $shortcut }</span> om de zijbalk terug te halen.
zen-toggle-compact-mode-button = 
    .label = Compacte modus
    .tooltiptext = Compacte modus togglen

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Meer leren
zen-close-label = Sluiten
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Zoeken…
zen-icons-picker-emoji = 
    .label = Emoji's
zen-icons-picker-svg = 
    .label = Iconen
zen-emojis-picker-search = 
    .placeholder = Emoji zoeken
urlbar-search-mode-zen_actions = Acties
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
zen-site-data-settings = Instellingen
zen-generic-manage = Beheren
zen-generic-more = Meer
zen-generic-next = Volgende
zen-essentials-promo-label = Toevoegen aan Essentials
zen-essentials-promo-sublabel = Krijg in één klik toegang tot je favoriete tabbladen
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Toegestaan
zen-site-data-setting-block = Geblokkeerd
zen-site-data-protections-enabled = Ingeschakeld
zen-site-data-protections-disabled = Uitgeschakeld
zen-site-data-security-info-extension = 
    .label = Extensie
zen-site-data-security-info-secure = 
    .label = Beveiligd
zen-site-data-security-info-not-secure = 
    .label = Niet beveiligd
zen-site-data-manage-addons = 
    .label = Extensies beheren
zen-site-data-get-addons = 
    .label = Extensies toevoegen
zen-site-data-site-settings = 
    .label = Alle site-instellingen
zen-site-data-header-share = 
    .tooltiptext = Deze pagina delen
zen-site-data-header-boost = 
    .tooltiptext = Maak een Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Leesmodus openen
zen-site-data-header-screenshot = 
    .tooltiptext = Maak een schermafbeelding
zen-site-data-header-bookmark = 
    .tooltiptext = Bladwijzer toevoegen voor deze pagina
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
    .tooltiptext = URL kopiëren
zen-site-data-setting-site-protection = Tracking bescherming
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Een nieuw thuis voor add-ons, machtigingen en meer
zen-site-data-panel-feature-callout-subtitle = Klik op het icoon om de site-instellingen te beheren, beveiligingsinfo te bekijken, extensies te openen en gemeenschappelijke acties uit te voeren.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Link openen in Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Update voltooid!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Wat is er veranderd in { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Versie-informatie bekijken
zen-sidebar-notification-donate-label = Steun { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Doneer aan het project
zen-sidebar-notification-restart-safe-mode-label = Werkt er iets niet?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Herstarten in veilige modus
zen-window-sync-migration-dialog-title = Hou je vensters gesynchroniseerd
zen-window-sync-migration-dialog-message = Vanaf nu synchroniseert Zen alle vensters op hetzelfde apparaat, dus aanpassingen in het ene venster worden tegelijkertijd op het andere venster toegepast.
zen-window-sync-migration-dialog-learn-more = Meer info
zen-window-sync-migration-dialog-accept = Begrepen
zen-appmenu-new-blank-window = 
    .label = Nieuw blanco venster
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
