# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = nuvarande profil
unified-extensions-description = Tillägg används för att få fler extra funktioner i { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Återställ Essential flik
           *[false] Återställ fäst flik
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } platser fyllda
tab-context-zen-remove-essential = 
    .label = Ta bort från Essentials
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Redigera Essential URL
           *[false] Redigera fäst URL
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Ersätt med nuvarande URL
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Redigera…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Återställning av Essential returnerar den till denna sida.
           *[false] Återställning av fliken returnerar den till den här sidan.
        }
tab-context-zen-edit-title = 
    .label = Ändra etikett…
tab-context-zen-edit-icon = 
    .label = Ändra ikon…
zen-themes-corrupted = Din { -brand-short-name } modds-fil är skadad. De har återställts till standardtemat.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Det nya adressfältet har aktiverats, vilket eliminerar behovet av nya fliksidor.<br/><br/>
    Försök att öppna en ny flik för att se det nya adressfältet användas!
zen-disable = Inaktivera
pictureinpicture-minimize-btn = 
    .aria-label = Minimera
    .tooltip = Minimera
zen-panel-ui-gradient-generator-custom-color = Anpassad färg
zen-copy-urls-confirmation =
    { $count ->
        [1] Kopierade nuvarande URL!
       *[other] Kopierade { $count } URL:er!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Kopierade nuvarande URL som Markdown!
       *[other] Kopierade { $count } URL:er som Markdown!
    }
zen-general-cancel-label = 
    .label = Avbryt
zen-general-confirm = 
    .label = Bekräfta
zen-pinned-tab-replaced = Den fästa flikens URL har ersatts med den aktuella URL!
zen-pinned-tab-url-edited = Fäst flik URL har uppdaterats!
zen-pinned-tab-url-invalid = Det ser inte ut som en giltig URL.
zen-pinned-tab-edit-url-title = Redigera fäst URL
zen-pinned-tab-edit-url-label = Ange den URL som den fästa fliken ska peka till:
zen-tabs-renamed = Fliken har fått nytt namn!
zen-background-tab-opened-toast = Ny bakgrundsflik öppnad!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Arbetsytan har fått ett nytt namn!
zen-split-view-limit-toast = Kan inte lägga till fler paneler till delad vy!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> igen till { $action}
zen-shortcut-blocked-toast-default-action = använd det i { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidofältet dolt! Använd <span>{ $shortcut }</span> för att få tillbaka sidofältet.
zen-toggle-compact-mode-button = 
    .label = Kompakt läge
    .tooltiptext = Växla kompakt läge

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Läs mer
zen-close-label = Stäng
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Sök...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Ikoner
zen-emojis-picker-search = 
    .placeholder = Sök emojis
urlbar-search-mode-zen_actions = Åtgärder
urlbar-search-mode-workspaces = Arbetsytor
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Sök { $name}
zen-site-search-hint-key = Tryck på tabb
zen-site-search-hint-key-or-space = Tryck på tabb eller mellanslag
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Sök { $name } efter ”{ $query}”
zen-site-data-settings = Inställningar
zen-generic-manage = Hantera
zen-generic-more = Mer
zen-generic-next = Nästa
zen-essentials-promo-label = Lägg till Essentials
zen-essentials-promo-sublabel = Behåll dina favoritflikar bara ett klick bort
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Tillåtet
zen-site-data-setting-block = Blockerade
zen-site-data-protections-enabled = Aktiverad
zen-site-data-protections-disabled = Inaktiverad
zen-site-data-security-info-extension = 
    .label = Tillägg
zen-site-data-security-info-secure = 
    .label = Säker
zen-site-data-security-info-not-secure = 
    .label = Inte säker
zen-site-data-manage-addons = 
    .label = Hantera tillägg
zen-site-data-get-addons = 
    .label = Lägg till tillägg
zen-site-data-site-settings = 
    .label = Alla webbplatsinställningar
zen-site-data-header-share = 
    .tooltiptext = Dela denna sida
zen-site-data-header-boost = 
    .tooltiptext = Skapa en Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Öppna läsläge
zen-site-data-header-screenshot = 
    .tooltiptext = Ta en skärmdump
zen-site-data-header-bookmark = 
    .tooltiptext = Bokmärk denna sida
zen-browser-toolbar = 
    .aria-label = Sidans verktygsfält
zen-browser-toolbar-url = 
    .tooltiptext = Redigera adress
zen-browser-toolbar-input = 
    .aria-label = Adress
    .placeholder = Ange en adress
zen-browser-toolbar-portrait = 
    .tooltiptext = Fånga i porträttläge
zen-browser-toolbar-screenshot = 
    .tooltiptext = Ta en skärmdump
zen-browser-toolbar-capture = 
    .aria-label = Porträttfångst
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Enfärgad bakgrund
zen-browser-toolbar-capture-hue = 
    .aria-label = Bakgrundsfärg
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Skrivbordsbakgrund
zen-browser-toolbar-capture-copy = 
    .label = Fånga i porträttläge
zen-browser-toolbar-capture-copied-toast = Skärmbild kopierad till urklipp!
zen-browser-toolbar-menu-copy-url = 
    .label = Kopiera URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Hantera tillägg…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Visa fullständig URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Dölj fullständig URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Öppna webbkonsol
zen-browser-toolbar-network = 
    .tooltiptext = Öppna nätverkspanelen
zen-browser-toolbar-inspector = 
    .tooltiptext = Öppna inspekteraren
zen-browser-toolbar-site-info = 
    .tooltiptext = Sidinformation
zen-browser-toolbar-rearrange = 
    .tooltiptext = Dra för att ordna om
zen-browser-toolbar-layout = 
    .tooltiptext = Delad vy layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Stäng flik
zen-urlbar-copy-url-button = 
    .tooltiptext = Kopiera URL
zen-site-data-setting-site-protection = Spårningsskydd
zen-site-data-setting-developer-mode = Utvecklarläge

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Ett nytt hem för tillägg, behörigheter och mer
zen-site-data-panel-feature-callout-subtitle = Klicka på ikonen för att hantera webbplatsinställningar, visa säkerhetsinformation, öppna tillägg och utföra vanliga åtgärder.
zen-developer-mode-callout-title = Utvecklarläget är på den här webbplatsen
zen-developer-mode-callout-subtitle = Lokala webbplatser får det här verktygsfältet. Du kan stänga av det för alla webbplatser från dess webbplats informationspanel.
zen-developer-mode-callout-disable = Stäng av för den här webbplatsen
zen-developer-mode-callout-keep = Behåll det på
zen-open-link-in-glance = 
    .label = Öppna länk i Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Uppdatering slutförd!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Vad är nytt i { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Visa versionsfakta
zen-sidebar-notification-donate-label = Stöd { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Donera till projektet
zen-sidebar-notification-restart-safe-mode-label = Har något gått sönder?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Starta om i felsäkert läge
zen-window-sync-migration-dialog-title = Behåll dina fönster i Sync
zen-window-sync-migration-dialog-message = Zen synkroniserar nu fönster på samma enhet, så ändringar i ett fönster återspeglas direkt i de andra.
zen-window-sync-migration-dialog-learn-more = Läs mer
zen-window-sync-migration-dialog-accept = Jag förstår
zen-appmenu-new-blank-window = 
    .label = Nytt blankt fönster
zen-appmenu-new-little-window = 
    .label = Nytt litet fönster
zen-little-window-open-in-space = Öppna i <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Öppna i { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Välj en arbetsyta
zen-little-window-title = Liten Zen
zen-little-window-intro-title = Öppnat i <i data-l10n-name="name">Liten Zen</i>
zen-little-window-intro-description = Klicka på "Öppna i" för att flytta denna sida till ett full stort fönster, eller { $shortcut } för att stänga
zen-little-window-shortcut-notice-title = 
    .value = Den här genvägen öppnar liten { -brand-short-name } från alla appar.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } öppnar liten { -brand-short-name } från alla appar.
zen-little-window-shortcut-notice-description = 
    .value = Du kan stänga av det här, eller senare i inställningar.
zen-little-window-shortcut-notice-turn-off = 
    .label = Stäng av
zen-little-window-shortcut-notice-dismiss = 
    .label = Avvisa
zen-little-window-download-source = 
    .value = Från { $host}
