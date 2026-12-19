# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = dabartinis profilis
unified-extensions-description = Plėtiniai naudojami norint į „{ -brand-short-name }“ įtraukti daugiau papildomų funkcijų.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Atkurti būtiniausią kortelę
           *[false] Atkurti prisegtą kortelę
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Būtiniausiai
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Šalinti iš būtiniausių
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Redaguoti būtiniausią URL
           *[false] Redaguoti prisegtą URL
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Pakeisti su dabartiniu URL
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Redaguoti…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Keisti žymę...
tab-context-zen-edit-icon = 
    .label = Keisti piktogramą...
zen-themes-corrupted = Jūsų „{ -brand-short-name }“ modifikacijos failas sugadintas. Jie buvo atkurti į numatytąją temą.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Įjungta naujoji URL juosta, todėl nebereikia naujų kortelių puslapių.<br/><br/>
    Pabandykite atverti naują kortelę, kad matytumėte veikiantį naująjį URL juostą!
zen-disable = Išjungti
pictureinpicture-minimize-btn = 
    .aria-label = Sumažinti
    .tooltip = Sumažinti
zen-panel-ui-gradient-generator-custom-color = Pasirinktinė spalva
zen-copy-urls-confirmation =
    { $count ->
        [1] Nukopijuotas dabartinis URL.
        [one] Nukopijuotas { $count } URL.
        [few] Nukopijuoti { $count } URL.
        [many] Nukopijuota { $count } URL.
       *[other] Nukopijuota { $count } URL.
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Nukopijuotas dabartinis URL kaip ženklinimas („Markdown“).
        [one] Nukopijuotas { $count } URL kaip ženklinimas („Markdown“).
        [few] Nukopijuoti { $count } URL kaip ženklinimas („Markdown“).
        [many] Nukopijuota { $count } URL kaip ženklinimas („Markdown“).
       *[other] Nukopijuota { $count } URL kaip ženklinimas („Markdown“).
    }
zen-general-cancel-label = 
    .label = Atšaukti
zen-general-confirm = 
    .label = Patvirtinti
zen-pinned-tab-replaced = Prisegtos kortelės URL pakeistas dabartiniu URL.
zen-pinned-tab-url-edited = Prisegtos kortelės URL atnaujinta.
zen-pinned-tab-url-invalid = Tai neatrodo kaip tinkamas URL.
zen-pinned-tab-edit-url-title = Redaguoti prisegtą URL
zen-pinned-tab-edit-url-label = Įveskite URL, į kurį turėtų nukreipti ši prisegta kortelė:
zen-tabs-renamed = Kortelė sėkmingai pervadinta.
zen-background-tab-opened-toast = Nauja fonos kortelė atverta.
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Darbo sritis sėkmingai pervadintas.
zen-split-view-limit-toast = Negalima įtraukti daugiau skydelių į suskaidytą rodinį.
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Kompaktinis režimas
    .tooltiptext = Perjungti kompaktinį režimą

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Sužinoti daugiau
zen-close-label = Užverti
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Ieškokite...
zen-icons-picker-emoji = 
    .label = Jaustukai
zen-icons-picker-svg = 
    .label = Piktogramos
zen-emojis-picker-search = 
    .placeholder = Ieškokite jaustukų
urlbar-search-mode-zen_actions = Veiksmai
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Ieškoti „{ $name }“
zen-site-search-hint-key = Press Tab
zen-site-search-hint-key-or-space = Press Tab or Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Ieškoti „{ $name }“ užklausai „{ $query }“
zen-site-data-settings = Nustatymai
zen-generic-manage = Tvarkyti
zen-generic-more = Daugiau
zen-generic-next = Tolesnis
zen-essentials-promo-label = Įtraukti į būtiniausius
zen-essentials-promo-sublabel = Laikykite mėgstamas korteles vos nuo vienu paspaudimu
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Leidžiama
zen-site-data-setting-block = Užblokuota
zen-site-data-protections-enabled = Įjungta
zen-site-data-protections-disabled = Išjungta
zen-site-data-security-info-extension = 
    .label = Plėtinys
zen-site-data-security-info-secure = 
    .label = Saugi
zen-site-data-security-info-not-secure = 
    .label = Nesaugi
zen-site-data-manage-addons = 
    .label = Tvarkyti plėtinius
zen-site-data-get-addons = 
    .label = Įtraukti plėtinius
zen-site-data-site-settings = 
    .label = Visi svetainės nustatymai
zen-site-data-header-share = 
    .tooltiptext = Bendrinti šį puslapį
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Įeiti į skaitytojo režimą
zen-site-data-header-screenshot = 
    .tooltiptext = Daryti ekrano kopiją
zen-site-data-header-bookmark = 
    .tooltiptext = Įtraukti šį puslapį į adresyną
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
    .tooltiptext = Kopijuoti URL
zen-site-data-setting-site-protection = Stebėjimo apsauga
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Nauji namai priedams, leidimams ir daugiau
zen-site-data-panel-feature-callout-subtitle = Spustelėkite piktogramą, kad tvarkytumėte svetainės nustatymus, peržiūrėtumėte saugumo informaciją, pasiektumėte plėtinius ir atliktumėte įprastus veiksmus.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Atverti nuorodą rodinyje „Glance“
    .accesskey = G
zen-sidebar-notification-updated-heading = Atnaujinimas baigtas.

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Kas naujo naršyklėje „{ -brand-short-name }“
zen-sidebar-notification-updated-tooltip = 
    .title = Peržiūrėti leidimo pastabas
zen-sidebar-notification-donate-label = Paremkite „{ -brand-short-name }“
zen-sidebar-notification-donate-tooltip = 
    .title = Paaukokite projektui
zen-sidebar-notification-restart-safe-mode-label = Kažkas neveikia?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Paleisti iš naujo saugioje režime
zen-window-sync-migration-dialog-title = Išlaikykite savo langus sinchronizuotus
zen-window-sync-migration-dialog-message = „Zen“ dabar sinchronizuoja langus tame pačiame įrenginyje, todėl viename lange atlikti pakeitimai iš karto atsispindi ir kituose.
zen-window-sync-migration-dialog-learn-more = Sužinoti daugiau
zen-window-sync-migration-dialog-accept = Supratau
zen-appmenu-new-blank-window = 
    .label = Naujas tuščias langas
zen-appmenu-new-little-window = 
    .label = Naujas mažas langelis
zen-little-window-open-in-space = Open in <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Atverti mažame „{ -brand-short-name }“
zen-little-window-choose-space = 
    .tooltiptext = Pasirinkite sritį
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
