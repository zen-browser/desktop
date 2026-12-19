# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = profilul curent
unified-extensions-description = Extensiile sunt folosite pentru a aduce funcționalități suplimentare în { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Resetare Filă Esențială
           *[false] Resetare Filă Fixată
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Elimină din Esențiale
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Editează URL-ul filei esențiale
           *[false] Editează URL-ul filei fixate
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Înlocuiește cu URL-ul curent
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Editează…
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
zen-themes-corrupted = Fișierul tău de moduri { -brand-short-name } este corupt. Acestea au fost resetate la tema implicită.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Noua bară URL a fost activată, eliminând necesitatea pentru paginile cu file noi.<br/><br/>
    Încearcă să deschizi o filă nouă pentru a vedea noua bară URL în acțiune!
zen-disable = Dezactivează
pictureinpicture-minimize-btn = 
    .aria-label = Minimizează
    .tooltip = Minimizează
zen-panel-ui-gradient-generator-custom-color = Culoare Personalizată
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
    .label = Anulează
zen-general-confirm = 
    .label = Confirmă
zen-pinned-tab-replaced = URL-ul filei fixate a fost înlocuit cu URL-ul curent!
zen-pinned-tab-url-edited = URL-ul filei fixate a fost actualizat!
zen-pinned-tab-url-invalid = Nu pare a fi un URL valid.
zen-pinned-tab-edit-url-title = Editare URL fixat
zen-pinned-tab-edit-url-label = Introdu URL-ul pe care această filă trebuie să-l indice:
zen-tabs-renamed = Fila a fost redenumită cu succes!
zen-background-tab-opened-toast = Filă nouă de fundal deschisă!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Spațiul de Lucru a fost redenumit cu succes!
zen-split-view-limit-toast = Nu se mai pot adăuga panouri noi la vizualizarea împărțită!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Bara laterală ascunsă! Folosește <span>{ $shortcut }</span> pentru a reintroduce bara laterală.
zen-toggle-compact-mode-button = 
    .label = Modul Compact
    .tooltiptext = Comută Modul Compact

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Află mai multe
zen-close-label = Închide
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Caută...
zen-icons-picker-emoji = 
    .label = Emoji-uri
zen-icons-picker-svg = 
    .label = Iconițe
zen-emojis-picker-search = 
    .placeholder = Caută Emoji
urlbar-search-mode-zen_actions = Acțiuni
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
zen-site-data-settings = Setări
zen-generic-manage = Gestionează
zen-generic-more = Mai multe
zen-generic-next = Următorul
zen-essentials-promo-label = Adaugă la Esențiale
zen-essentials-promo-sublabel = Ține filele tale preferate la un click distanță
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Permis
zen-site-data-setting-block = Blocat
zen-site-data-protections-enabled = Activat
zen-site-data-protections-disabled = Dezactivat
zen-site-data-security-info-extension = 
    .label = Extensie
zen-site-data-security-info-secure = 
    .label = Securizat
zen-site-data-security-info-not-secure = 
    .label = Nesecurizat
zen-site-data-manage-addons = 
    .label = Gestionează Extensiile
zen-site-data-get-addons = 
    .label = Adaugă Extensii
zen-site-data-site-settings = 
    .label = Toate Setările Site-ului
zen-site-data-header-share = 
    .tooltiptext = Distribuie Această Pagină
zen-site-data-header-boost = 
    .tooltiptext = Creează un Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Intră în Modul Cititor
zen-site-data-header-screenshot = 
    .tooltiptext = Fă o Captură Ecran
zen-site-data-header-bookmark = 
    .tooltiptext = Marchează Această Pagină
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
    .tooltiptext = Copiază URL-ul
zen-site-data-setting-site-protection = Protecție împotriva Urmăririi
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = O casă nouă pentru Suplimente, Permisiuni și multe altele
zen-site-data-panel-feature-callout-subtitle = Apasă pe iconiță pentru a gestiona setările site-ului, pentru a vizualiza informațiile de securitate, accesul extensiilor și pentru a efectua acțiuni comune.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Deschide link-ul în Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Actualizare finalizată!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Ce este nou în { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Vezi Notele de Lansare
zen-sidebar-notification-donate-label = Suportă { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Donează proiectului
zen-sidebar-notification-restart-safe-mode-label = S-a stricat ceva?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Repornește în Modul Sigur
zen-window-sync-migration-dialog-title = Păstrează-ți Ferestrele Sincronizate
zen-window-sync-migration-dialog-message = Zen sincronizează ferestrele pe același dispozitiv, deci modificările dintr-o fereastră sunt reflectate instantaneu la celelalte ferestre.
zen-window-sync-migration-dialog-learn-more = Află mai multe
zen-window-sync-migration-dialog-accept = Am înțeles
zen-appmenu-new-blank-window = 
    .label = Fereastră Nouă Goală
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
