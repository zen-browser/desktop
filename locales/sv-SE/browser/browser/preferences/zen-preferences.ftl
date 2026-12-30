# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

pane-zen-looks-title = Utseende och känsla
category-zen-looks = 
    .tooltiptext = { pane-zen-looks-title }
zen-warning-language = Genom att ändra standardspråk kan göra det lättare för webbplatser att spåra dig.
zen-vertical-tabs-layout-header = Webbläsarlayout
zen-vertical-tabs-layout-description = Välj vilken layout som passar dig bäst
zen-layout-single-toolbar = Endast sidofältet
zen-layout-multiple-toolbar = Sidofält och övre verktygsfält
zen-layout-collapsed-toolbar = Hopfällt sidofält
sync-currently-syncing-workspaces = Arbetsytor
sync-engine-workspaces = 
    .label = Arbetsytor
    .tooltiptext = Synkronisera dina arbetsytor mellan enheter
    .accesskey = W
zen-glance-title = Glance
zen-glance-header = Allmänna inställningar för blick
zen-glance-description = Få en snabb överblick över dina länkar utan att öppna dem i en ny flik
zen-glance-trigger-label = Utlösare metod
zen-glance-enabled = 
    .label = Aktivera Glance
zen-glance-trigger-ctrl-click = 
    .label =
        { PLATFORM() ->
            [macos] ⌃ + klick
           *[other] Ctrl + klick
        }
    .aria-label =
        { PLATFORM() ->
            [macos] Control + klick
           *[other] Ctrl + klick
        }
zen-glance-trigger-alt-click = 
    .label =
        { PLATFORM() ->
            [macos] ⌥ + klick
           *[other] Alt + klick
        }
    .aria-label =
        { PLATFORM() ->
            [macos] Option + klick
           *[other] Alt + klick
        }
zen-glance-trigger-shift-click = 
    .label =
        { PLATFORM() ->
            [macos] ⇧ + klick
           *[other] Shift + klick
        }
    .aria-label = Shift + klick
zen-glance-trigger-meta-click = 
    .label =
        { PLATFORM() ->
            [macos] ⌘ + klick
           *[other] Meta (Command) + klick
        }
    .aria-label =
        { PLATFORM() ->
            [macos] Command + klick
           *[other] Meta (Command) + klick
        }
zen-look-and-feel-compact-view-header = Visa i kompakt vy
zen-look-and-feel-compact-view-description = Visa bara verktygsfälten du använder!
zen-look-and-feel-compact-view-enabled = 
    .label = Aktivera { -brand-short-name }s kompakta läge
zen-look-and-feel-compact-view-top-toolbar = 
    .label = Dölj det övre verktygsfältet samt i kompakt läge
zen-look-and-feel-compact-toolbar-flash-popup = 
    .label = Visa verktygsfältet kortvarigt när du växlar eller öppnar ny flikar i kompakt läge
zen-look-and-feel-window-drag-header = Fönsterdragning
zen-look-and-feel-window-drag-description = Flytta fönstret genom att dra tomt utrymme högst upp på webbplatser, precis som titelfältet.
zen-window-drag-enabled = 
    .label = Tillåt att dra i fönstret från webbsidor
pane-zen-tabs-title = Flikhantering
category-zen-workspaces = 
    .tooltiptext = { pane-zen-tabs-title }
pane-settings-workspaces-title = Arbetsytor
zen-tabs-select-recently-used-on-close = 
    .label = När du stänger en flik, växla till den senast använda fliken istället för nästa flik
zen-tabs-close-on-back-with-no-history = 
    .label = Stäng flik och växla till dess ägarflik (eller senast använda flik) när man går tillbaka utan historik
zen-settings-workspaces-sync = 
    .label = Synkronisera ditt sidofält mellan enheter
    .description = Behåll dina arbetsytor, flikar och mappar synkroniserade på alla dina enheter via ditt Mozilla-konto.
zen-settings-normal-tabs-sync = 
    .label = Inkludera icke-fästa flikar
    .description = Synkronisera också de vanliga flikarna i varje utrymme, inte bara dina fästa flikar och mappar.
zen-settings-workspaces-sync-unpinned-tabs = 
    .label = Synkronisera endast fästa flikar i arbetsytor
zen-tabs-cycle-by-attribute = 
    .label = Ctrl+Tab växlar inom flikarna Essential eller Arbetsyta endast
zen-tabs-cycle-ignore-pending-tabs = 
    .label = Ignorera väntande flikar när du växlar med Ctrl+Tab
zen-tabs-cycle-by-attribute-warning = Ctrl+Tab växlar mellan senast använd ordning, om det är aktiverat
zen-look-and-feel-compact-toolbar-themed = 
    .label = Använd temabakgrund för kompakt verktygsfält
zen-workspace-continue-where-left-off = 
    .label = Fortsätt där du slutade
pane-zen-pinned-tab-manager-title = Fästa flikar
zen-pinned-tab-manager-header = Allmänna inställningar för fästa flikar
zen-pinned-tab-manager-description = Hantera ytterligare beteende av fästa flikar
zen-pinned-tab-manager-restore-pinned-tabs-to-pinned-url = 
    .label = Återställ fästa flikar till sin ursprungligen fästa URL vid start
zen-pinned-tab-manager-container-specific-essentials-enabled = 
    .label = Aktivera behållare-specifika essentials
zen-pinned-tab-manager-close-shortcut-behavior-label = Stäng flikens genväg
zen-pinned-tab-manager-reset-unload-switch-close-shortcut-option = 
    .label = Återställ URL, frigör och byt till nästa flik
zen-pinned-tab-manager-unload-switch-close-shortcut-option = 
    .label = Frigör och byt till nästa flik
zen-pinned-tab-manager-reset-switch-close-shortcut-option = 
    .label = Återställ URL och byt till nästa flik
zen-pinned-tab-manager-switch-close-shortcut-option = 
    .label = Växla till nästa flik
zen-pinned-tab-manager-reset-close-shortcut-option = 
    .label = Återställ URL
zen-pinned-tab-manager-close-close-shortcut-option = 
    .label = Stäng flik
pane-zen-workspaces-header = Arbetsytor
zen-settings-workspaces-header = Allmänna inställningar för arbetsytor
zen-settings-workspaces-description = Med arbetsytor kan du ha flera sessioner på en gång!
zen-settings-workspaces-enabled = 
    .label = Aktivera arbetsytor
zen-settings-workspaces-hide-default-container-indicator = 
    .label = Dölj standardindikatorn för behållare i flikfältet
pane-zen-theme-title = Inställningar för tema
zen-vertical-tabs-title = Layout för sidofält och flikar
zen-vertical-tabs-header = Vertikala flikar
zen-vertical-tabs-description = Hantera dina flikar i en vertikal layout
zen-vertical-tabs-show-expand-button = 
    .label = Visa Expand-knappen
zen-vertical-tabs-newtab-on-tab-list = 
    .label = Visa ny flik knapp på fliklista
zen-vertical-tabs-newtab-top-button-up = 
    .label = Flytta ny flik knappen högst upp
zen-vertical-tabs-expand-tabs-by-default = Expandera flikar som standard
zen-vertical-tabs-dont-expand-tabs-by-default = Expandera inte flikar som standard
zen-vertical-tabs-expand-tabs-on-hover = Expandera flikar på Hover (fungerar inte i kompakt läge)
zen-vertical-tabs-expand-tabs-header = Hur man expanderar flikar
zen-vertical-tabs-expand-tabs-description = Välj hur du vill utöka flikarna i sidofältet
zen-theme-marketplace-header = Zen Mods
zen-theme-disable-all-enabled = 
    .title = Inaktivera alla moddar
zen-theme-disable-all-disabled = 
    .title = Aktivera alla moddar
zen-theme-marketplace-description = Hitta och installera moddar från butiken.
zen-theme-marketplace-remove-button = 
    .label = Ta bort modd
zen-theme-marketplace-check-for-updates-button = 
    .label = Sök efter uppdateringar
zen-theme-marketplace-import-button = 
    .label = Importera moddar
zen-theme-marketplace-export-button = 
    .label = Exportera moddar
zen-theme-marketplace-import-success = Moddar importerade framgångsrikt
zen-theme-marketplace-import-failure = Det uppstod ett fel vid import av moddarna
zen-theme-marketplace-export-success = Moddar exporterade framgångsrikt
zen-theme-marketplace-export-failure = Det uppstod ett fel vid export av moddarna
zen-theme-marketplace-updates-success = Moddet har uppdaterats
zen-theme-marketplace-updates-failure = Kunde inte hitta några uppdateringar!
zen-theme-marketplace-toggle-enabled-button = 
    .title = Inaktivera modd
zen-theme-marketplace-toggle-disabled-button = 
    .title = Aktivera modd
zen-theme-marketplace-remove-confirmation = Är du säker du vill ta bort denna mod?
zen-theme-marketplace-close-modal = Stäng
zen-theme-marketplace-theme-header-title = 
    .title = CSS-väljare: { $name }
zen-theme-marketplace-dropdown-default-label = 
    .label = Ingen
zen-theme-marketplace-input-default-placeholder = 
    .placeholder = Skriv något...
pane-zen-marketplace-title = Zen Mods
zen-preferences-open-zen-settings = { -brand-short-name } inställningar
zen-settings-workspaces-force-container-tabs-to-workspace = 
    .label = Växla till arbetsyta där behållaren är inställd som standard vid öppnandet av behållarflikar
zen-theme-marketplace-link = Besök butik
zen-dark-theme-styles-header = Mörka temastilar
zen-dark-theme-styles-description = Anpassa det mörka temat till ditt tycke
zen-dark-theme-styles-amoled = Natt tema
zen-dark-theme-styles-default = Standard mörkt tema
zen-dark-theme-styles-colorful = Färgglada mörkt tema
zen-compact-mode-styles-left = Dölj flikfält
zen-compact-mode-styles-top = Dölj översta fältet
zen-compact-mode-styles-both = Dölj båda
pane-zen-CKS-title = Genvägar för tangentbord
category-zen-CKS = 
    .tooltiptext = { pane-zen-CKS-title }
category-zen-marketplace = 
    .tooltiptext = Zen Mods
zenCKSOption-group-zen-workspace = Arbetsytor
zenCKSOption-group-zen-tabs = Flikar
zenCKSOption-group-zen-split-view = Delad vy
zenCKSOption-group-zen-layout = Layout
zen-text-action-copy-url-shortcut = Kopiera aktiv URL
zen-text-action-copy-url-markdown-shortcut = Kopiera aktiv URL som Markdown
zen-rename-tab-shortcut = Byt namn på flik
zen-toggle-pin-tab-shortcut = Växla fäst flik
zen-toggle-developer-mode-shortcut = Toggle Developer Mode
zen-compact-mode-shortcut-show-sidebar = Växla flytande sidofält
zen-compact-mode-shortcut-toggle = Växla kompakt läge
zen-glance-expand = Expandera Glance
zen-workspace-shortcut-switch-1 = Växla till arbetsyta 1
zen-workspace-shortcut-switch-2 = Växla till arbetsyta 2
zen-workspace-shortcut-switch-3 = Växla till arbetsyta 3
zen-workspace-shortcut-switch-4 = Växla till arbetsyta 4
zen-workspace-shortcut-switch-5 = Växla till arbetsyta 5
zen-workspace-shortcut-switch-6 = Växla till arbetsyta 6
zen-workspace-shortcut-switch-7 = Växla till arbetsyta 7
zen-workspace-shortcut-switch-8 = Växla till arbetsyta 8
zen-workspace-shortcut-switch-9 = Växla till arbetsyta 9
zen-workspace-shortcut-switch-10 = Växla till arbetsyta 10
zen-workspace-shortcut-create = Skapa ny arbetsyta
zen-sidebar-shortcut-toggle = Växla sidofältets bredd
zen-library-shortcut-toggle = Växla bibliotek
zen-pinned-tab-shortcut-reset = Återställ Fäst flik till Pinned URL
zen-split-view-shortcut-grid = Växla delad vy rutnät
zen-split-view-shortcut-vertical = Växla delad vy vertikal
zen-split-view-shortcut-horizontal = Växla delad vy Horisontell
zen-split-view-shortcut-unsplit = Stäng delad vy
zen-new-empty-split-view-shortcut = Ny tom delad vy
zen-close-all-unpinned-tabs-shortcut = Stäng alla flikar som inte är fästa
zen-duplicate-tab-shortcut = Duplicera flik
