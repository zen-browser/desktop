# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = praegune profiil
unified-extensions-description = Laiendusi kasutatakse täiendava funktsionaalsuse lisamiseks { -brand-short-name }i.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Reset Essential Tab
           *[false] Reset Pinned Tab
        }
    .accesskey = p
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } slots filled
tab-context-zen-remove-essential = 
    .label = Eemalda olulistest
    .accesskey = o
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Edit Essential URL
           *[false] Edit Pinned URL
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Asenda praeguse võrguaadressiga
    .accesskey = p
tab-context-zen-edit-pinned-url = 
    .label = Muuda…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Muuda silti…
tab-context-zen-edit-icon = 
    .label = Muuda ikooni…
zen-themes-corrupted = Sinu { -brand-short-name } mods-ide fail on vigane. See on nüüd lähtestatud vaikimisi teemaks.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Uus asukohariba on sisse lülitatud, mistõttu pole enam uue kaardi lehte tarvis.<br/><br/>
    Proovi avada uut kaarti, et näha uut asukohariba!
zen-disable = Lülita välja
pictureinpicture-minimize-btn = 
    .aria-label = Minimeeri
    .tooltip = Minimeeri
zen-panel-ui-gradient-generator-custom-color = Kohandatud värv
zen-copy-urls-confirmation =
    { $count ->
        [1] Praegune võrguaadress on kopeeritud!
       *[other] { $count } võrguaadressi on kopeeritud!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Praegune võrguaadress on kopeeritud Markdown-vormingus!
       *[other] { $count } võrguaadressi on kopeeritud Markdown-vormingus!
    }
zen-general-cancel-label = 
    .label = Katkesta
zen-general-confirm = 
    .label = Kinnita
zen-pinned-tab-replaced = Esiletõstetud vahekaardi võrguaadress on asendatud praeguse võrguaadressiga!
zen-pinned-tab-url-edited = Esiletõstetud vahekaardi võrguaadress on uuendatud!
zen-pinned-tab-url-invalid = See ei tundu olema korrektse võrguaadressina.
zen-pinned-tab-edit-url-title = Muuda esiletõstetud võrguaadressi
zen-pinned-tab-edit-url-label = Sisesta võrguaadress, kuu see esiletõstetud vahekaart peaks viitama:
zen-tabs-renamed = Vahekaardi nimi on kenasti muudetud!
zen-background-tab-opened-toast = Taustal avati uus kaart!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Tööruumi nimi on kenasti muudetud!
zen-split-view-limit-toast = Can't add more panels to the split view!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Kompaktne vaade
    .tooltiptext = Lülita kompaktne vaade sisse/välja

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Rohkem teavet
zen-close-label = Sulge
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Otsi...
zen-icons-picker-emoji = 
    .label = Emojid
zen-icons-picker-svg = 
    .label = Ikoonid
zen-emojis-picker-search = 
    .placeholder = Otsi emojisid
urlbar-search-mode-zen_actions = Tegevused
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
zen-site-data-settings = Sätted
zen-generic-manage = Halda
zen-generic-more = Rohkem
zen-generic-next = Edasi
zen-essentials-promo-label = Add to Essentials
zen-essentials-promo-sublabel = Sinu vahekaardid on vaid ühe klõpsu kaugusel
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Lubatud
zen-site-data-setting-block = Keelatud
zen-site-data-protections-enabled = Kasutusel
zen-site-data-protections-disabled = Pole kasutusel
zen-site-data-security-info-extension = 
    .label = Laiendus
zen-site-data-security-info-secure = 
    .label = Turvaline
zen-site-data-security-info-not-secure = 
    .label = Ebaturvaline
zen-site-data-manage-addons = 
    .label = Halda laiendusi
zen-site-data-get-addons = 
    .label = Lisa laiendusi
zen-site-data-site-settings = 
    .label = Kõik saidi seadistused
zen-site-data-header-share = 
    .tooltiptext = Jaga seda lehte
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Ava lugemisvaade
zen-site-data-header-screenshot = 
    .tooltiptext = Tee ekraanitõmmis
zen-site-data-header-bookmark = 
    .tooltiptext = Märgi see leht järjehoidjaga
zen-browser-toolbar = 
    .aria-label = Lehe tööriistariba
zen-browser-toolbar-url = 
    .tooltiptext = Muuda aadressi
zen-browser-toolbar-input = 
    .aria-label = Aadress
    .placeholder = Sisesta aadress
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Tee ekraanitõmmis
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
zen-browser-toolbar-capture-copied-toast = Ekraanitõmmis on kopeeritud lõikelauale!
zen-browser-toolbar-menu-copy-url = 
    .label = Kopeeri võrguaadress
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Halda lisamooduleid…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Näita täismahus võrguaadressi
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Näita täismahus võrguaadressi
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Ava veebikonsool
zen-browser-toolbar-network = 
    .tooltiptext = Ava võrgupaneel
zen-browser-toolbar-inspector = 
    .tooltiptext = Ava veebiinspektor
zen-browser-toolbar-site-info = 
    .tooltiptext = Saidi teave
zen-browser-toolbar-rearrange = 
    .tooltiptext = Järjestuse muutmiseks lohista
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Close Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = Kopeeri võrguaadress
zen-site-data-setting-site-protection = Jälitamisevastane kaitse
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = A new home for add-ons, permissions, and more
zen-site-data-panel-feature-callout-subtitle = Click the icon to manage site settings, view security info, access extensions, and perform common actions.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Open Link in Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Uuendamine on lõppenud!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = What's new in { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = View Release Notes
zen-sidebar-notification-donate-label = Support { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Toeta seda projekti
zen-sidebar-notification-restart-safe-mode-label = Midagi läks katki?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Taaskäivita turvarežiimis
zen-window-sync-migration-dialog-title = Hoia oma aknad sünkroonis
zen-window-sync-migration-dialog-message = Zen now syncs windows on the same device, so changes in one window are reflected across the others instantly.
zen-window-sync-migration-dialog-learn-more = Loe lisaks
zen-window-sync-migration-dialog-accept = Selge
zen-appmenu-new-blank-window = 
    .label = Uus tühi aken
zen-appmenu-new-little-window = 
    .label = Uus pisike aken
zen-little-window-open-in-space = Ava tööruumis <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Ava rakendusega { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Vali tööruum
zen-little-window-title = Pisike Zen
zen-little-window-intro-title = Avatud <i data-l10n-name="name">Pisikeses Zenis</i>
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
    .value = Saidist { $host }
