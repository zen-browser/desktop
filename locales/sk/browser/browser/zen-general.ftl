# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = aktuálny profil
unified-extensions-description = Rozšírenia slúžia na pridanie ďalších funkcií do { -brand-short-name }.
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
tab-context-zen-add-essential-badge = Využité pozície: { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Odstrániť z hlavných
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
    .label = Zmeniť Označenie...
tab-context-zen-edit-icon = 
    .label = Zmeniť Ikonu...
zen-themes-corrupted = Váš súbor módov { -brand-short-name } je poškodený. Témy boli resetované na predvolené.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification = Nový panel adries bol aktivovaný, takže stránky novej karty už nie sú potrebné.<br/><br/>Skúste otvoriť novú kartu a pozrite si nový panel adries v akcii!
zen-disable = Zakázať
pictureinpicture-minimize-btn = 
    .aria-label = Minimalizovať
    .tooltip = Minimalizovať
zen-panel-ui-gradient-generator-custom-color = Vlastná Farba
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
    .label = Zrušiť
zen-general-confirm = 
    .label = Potvrdiť
zen-pinned-tab-replaced = URL pripnutej karty bola nahradená aktuálnou URL!
zen-pinned-tab-url-edited = Pinned tab URL has been updated!
zen-pinned-tab-url-invalid = That doesn't look like a valid URL.
zen-pinned-tab-edit-url-title = Edit Pinned URL
zen-pinned-tab-edit-url-label = Enter the URL this pinned tab should point to:
zen-tabs-renamed = Karta bola úspešne premenovaná!
zen-background-tab-opened-toast = Nová karta otvorená na pozadí!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Pracovný priestor bol úspešne premenovaný!
zen-split-view-limit-toast = Can't add more panels to the split view!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Kompaktný Režim
    .tooltiptext = Prepnúť Kompaktný Režim

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Zistiť Viac
zen-close-label = Zatvoriť
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Hľadať...
zen-icons-picker-emoji = 
    .label = Emoji
zen-icons-picker-svg = 
    .label = Ikony
zen-emojis-picker-search = 
    .placeholder = Search emojis
urlbar-search-mode-zen_actions = Akcie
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
zen-site-data-settings = Nastavenia
zen-generic-manage = Spravovať
zen-generic-more = Viac
zen-generic-next = Ďalšie
zen-essentials-promo-label = Pridať do Hlavných
zen-essentials-promo-sublabel = Majte svoje obľúbené karty na dosah jediným kliknutím
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Povolené
zen-site-data-setting-block = Zablokované
zen-site-data-protections-enabled = Zapnuté
zen-site-data-protections-disabled = Vypnuté
zen-site-data-security-info-extension = 
    .label = Rozšírenie
zen-site-data-security-info-secure = 
    .label = Zabezpečené
zen-site-data-security-info-not-secure = 
    .label = Nezabezpečené
zen-site-data-manage-addons = 
    .label = Spravovať Rozšírenia
zen-site-data-get-addons = 
    .label = Pridať Rozšírenia
zen-site-data-site-settings = 
    .label = Všetky Nastavenia Webov
zen-site-data-header-share = 
    .tooltiptext = Zdieľať Túto Stránku
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Prejsť do Režimu Čítačky
zen-site-data-header-screenshot = 
    .tooltiptext = Vytvoriť Snímku Obrazovky
zen-site-data-header-bookmark = 
    .tooltiptext = Pridať Túto Stránku k Záložkám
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
    .tooltiptext = Kopírovať URL adresu
zen-site-data-setting-site-protection = Ochrana pred Sledovaním
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Nové miesto pre doplnky, povolenia a ďalšie funkcie
zen-site-data-panel-feature-callout-subtitle = Kliknutím na túto ikonu môžete spravovať nastavenia webu, zobraziť informácie o zabezpečení, pristupovať k rozšíreniam a vykonávať bežné akcie.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Otvoriť odkaz v Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Aktualizácia Dokončená!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Čo je nové v { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Zobraziť Poznámky k Vydaniu
zen-sidebar-notification-donate-label = Support { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Donate to the project
zen-sidebar-notification-restart-safe-mode-label = Niečo sa pokazilo?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Reštartovať v Núdzovom Režime
zen-window-sync-migration-dialog-title = Majte svoje okná synchronizované
zen-window-sync-migration-dialog-message = Zen teraz synchronizuje okná v rámci jedného zariadenia, takže zmeny v jednom okne sa okamžite prejavia vo všetkých ostatných.
zen-window-sync-migration-dialog-learn-more = Dozvedieť sa Viac
zen-window-sync-migration-dialog-accept = Rozumiem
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
