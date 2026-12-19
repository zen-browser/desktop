# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = jelenlegi profil
unified-extensions-description = A bővítmények a { -brand-short-name }-t új funkciókkal látják el.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Alapvető lap visszaállítása
           *[false] Rögzített lap visszaállítása
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } hely foglalt
tab-context-zen-remove-essential = 
    .label = Eltávolítás az alapvetőkből
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Alapvető URL módosítása
           *[false] Rögzített URL módosítása
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Csere az aktuális URL-re
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Módosítás…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Címke módosítása...
tab-context-zen-edit-icon = 
    .label = Ikon módosítása...
zen-themes-corrupted = A te { -brand-short-name } mod fájljaid károsodtak. Vissza lettek állítva az eredeti témára.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Az új URL sáv engedélyezve lett, így nincs szükség új lapokra.<br/><br/>
    Próbáljon ki egy új lapot nyitni, hogy láthassa az új URL-sávot működés közben!
zen-disable = Kikapcsolás
pictureinpicture-minimize-btn = 
    .aria-label = Minimalizálás
    .tooltip = Minimalizálás
zen-panel-ui-gradient-generator-custom-color = Egyedi szín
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
    .label = Mégsem
zen-general-confirm = 
    .label = Megerősítés
zen-pinned-tab-replaced = A rögzített lap URL címe helyébe az aktuális URL cím lépett!
zen-pinned-tab-url-edited = A rögzített lap URL-je frissült!
zen-pinned-tab-url-invalid = Ez nem tűnik érvényes URL-nek.
zen-pinned-tab-edit-url-title = Rögzített URL módosítása
zen-pinned-tab-edit-url-label = Írja be azt az URL-címet, amelyre ennek a rögzített lapnak mutatnia kell:
zen-tabs-renamed = A lap sikeresen át lett nevezve!
zen-background-tab-opened-toast = Új lap megnyitva!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = A munkakörnyezet sikeresen át lett nevezve!
zen-split-view-limit-toast = Nem lehet további paneleket hozzáadni az osztott nézethez!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Kompakt mód
    .tooltiptext = Kompakt mód ki-/bekapcsolása

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Tudjon meg többet
zen-close-label = Bezárás
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Keresés...
zen-icons-picker-emoji = 
    .label = Emojik
zen-icons-picker-svg = 
    .label = Ikonok
zen-emojis-picker-search = 
    .placeholder = Emojik keresése
urlbar-search-mode-zen_actions = Műveletek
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
zen-site-data-settings = Beállítások
zen-generic-manage = Kezelés
zen-generic-more = Több
zen-generic-next = Következő
zen-essentials-promo-label = Felvétel az alapvetőkbe
zen-essentials-promo-sublabel = Tartsd kedvenc lapjaid egy kattintásnyira
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Engedélyezve
zen-site-data-setting-block = Blokkolva
zen-site-data-protections-enabled = Engedélyezve
zen-site-data-protections-disabled = Letiltva
zen-site-data-security-info-extension = 
    .label = Kiegészítő
zen-site-data-security-info-secure = 
    .label = Biztonságos
zen-site-data-security-info-not-secure = 
    .label = Nem biztonságos
zen-site-data-manage-addons = 
    .label = Kiegészítők kezelése
zen-site-data-get-addons = 
    .label = Kiegészítő hozzáadása
zen-site-data-site-settings = 
    .label = Minden webhelybeállítás
zen-site-data-header-share = 
    .tooltiptext = Oldal megosztása
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Olvasó módba lépés
zen-site-data-header-screenshot = 
    .tooltiptext = Képernyőkép készítése
zen-site-data-header-bookmark = 
    .tooltiptext = Oldal mentése a könyvjelzők közé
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
    .tooltiptext = URL másolása
zen-site-data-setting-site-protection = Nyomkövetés védelem
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Új hely az add-onok, engedélyek és egyéb elemek számára
zen-site-data-panel-feature-callout-subtitle = Kattints az ikonra a webhely beállításainak kezeléséhez, a biztonsági információk megtekintéséhez, a kiegészítők eléréséhez és a gyakori műveletek végrehajtásához.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Link megnyitása a bepillantóban
    .accesskey = G
zen-sidebar-notification-updated-heading = Frissítés befejezve!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = { -brand-short-name } újdonságai
zen-sidebar-notification-updated-tooltip = 
    .title = Változások listájának megtekintése
zen-sidebar-notification-donate-label = { -brand-short-name } támogatása
zen-sidebar-notification-donate-tooltip = 
    .title = Adományozás a projektnek
zen-sidebar-notification-restart-safe-mode-label = Valami elromlott?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Újraindítás biztonságos módban
zen-window-sync-migration-dialog-title = Tartsad szinkronban az ablakaid
zen-window-sync-migration-dialog-message = A Zen mostantól szinkronizálja az ugyanazon eszközön található ablakokat, így az egyik ablakban végzett módosítások azonnal megjelennek a többiben is.
zen-window-sync-migration-dialog-learn-more = Tudj meg többet
zen-window-sync-migration-dialog-accept = Értettem
zen-appmenu-new-blank-window = 
    .label = Új üres ablak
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
