# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = profilo in uso
unified-extensions-description = Le estensioni sono usate per portare più funzionalità in { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Resetta Scheda Essenziale
           *[false] Resetta Scheda Bloccata
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essenziali
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } slot riempiti
tab-context-zen-remove-essential = 
    .label = Rimuovi dagli Essenziali
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Modifica URL Essenziale
           *[false] Modifica URL Bloccato
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Sostituisci con l'URL corrente
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Modifica…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resettare l'Essenziale lo ritorna a questa pagina.
           *[false] Resettare la scheda lo ritorna a questa pagina.
        }
tab-context-zen-edit-title = 
    .label = Cambia Etichetta...
tab-context-zen-edit-icon = 
    .label = Cambia icona...
zen-themes-corrupted = Il tuo file { -brand-short-name } mods è danneggiato. Sono stati reimpostati al tema predefinito.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification = La nuova barra degli indirizzi è stata abilitata, eliminando la necessità della pagina di una nuova scheda.<br/><br/>Prova ad aprire una nuova scheda per vedere la nuova barra degli indirizzi in azione!
zen-disable = Disabilita
pictureinpicture-minimize-btn = 
    .aria-label = Minimizza
    .tooltip = Minimizza
zen-panel-ui-gradient-generator-custom-color = Colore personalizzato
zen-copy-urls-confirmation =
    { $count ->
        [1] Copiato URL corrente!
       *[other] { $count } URL copiati!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] URL copiato come Markdown!
       *[other] { $count } URL copiati come Markdown!
    }
zen-general-cancel-label = 
    .label = Annulla
zen-general-confirm = 
    .label = Conferma
zen-pinned-tab-replaced = L'URL della scheda bloccata è stato sostituito con l'URL attuale.
zen-pinned-tab-url-edited = L'URL della scheda bloccata è stato aggiornato!
zen-pinned-tab-url-invalid = Questo non sembra un URL valido.
zen-pinned-tab-edit-url-title = Modifica URL Bloccato
zen-pinned-tab-edit-url-label = Inserisci l'URL a cui questa scheda bloccata dovrebbe puntare:
zen-tabs-renamed = La scheda è stata rinominata con successo!
zen-background-tab-opened-toast = Nuova scheda aperta in background!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Il Workspace è stato rinominato con successo!
zen-split-view-limit-toast = Impossibile aggiungere altri pannelli alla vista divisa!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> ancora a { $action}
zen-shortcut-blocked-toast-default-action = usalo in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Barra laterale nascosta! Usa <span>{ $shortcut }</span> per mostrare la barra laterale.
zen-toggle-compact-mode-button = 
    .label = Modalità compatta
    .tooltiptext = Attiva/disattiva Modalità compatta

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Scopri di più
zen-close-label = Chiudi
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Cerca...
zen-icons-picker-emoji = 
    .label = Emoji
zen-icons-picker-svg = 
    .label = Icone
zen-emojis-picker-search = 
    .placeholder = Cerca emoji
urlbar-search-mode-zen_actions = Azioni
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Cerca { $name}
zen-site-search-hint-key = Premi Tab
zen-site-search-hint-key-or-space = Premi Tab o Spazio
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Cerca { $name } per “{ $query}”
zen-site-data-settings = Impostazioni
zen-generic-manage = Gestisci
zen-generic-more = Altro
zen-generic-next = Successivo
zen-essentials-promo-label = Aggiungi agli Essenziali
zen-essentials-promo-sublabel = Mantieni le tue schede preferite a un clic di distanza
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Consentito
zen-site-data-setting-block = Bloccato
zen-site-data-protections-enabled = Attivato
zen-site-data-protections-disabled = Disattivato
zen-site-data-security-info-extension = 
    .label = Estensione
zen-site-data-security-info-secure = 
    .label = Sicuro
zen-site-data-security-info-not-secure = 
    .label = Non sicuro
zen-site-data-manage-addons = 
    .label = Gestisci estensioni
zen-site-data-get-addons = 
    .label = Aggiungi estensioni
zen-site-data-site-settings = 
    .label = Tutte le impostazioni del sito
zen-site-data-header-share = 
    .tooltiptext = Condividi questa pagina
zen-site-data-header-boost = 
    .tooltiptext = Crea nuovo potenziamento
zen-site-data-header-reader-mode = 
    .tooltiptext = Entra nella Modalità Lettura
zen-site-data-header-screenshot = 
    .tooltiptext = Cattura schermata
zen-site-data-header-bookmark = 
    .tooltiptext = Aggiungi questa pagina ai segnalibri
zen-browser-toolbar = 
    .aria-label = Barra strumenti della pagina
zen-browser-toolbar-url = 
    .tooltiptext = Modifica indirizzo
zen-browser-toolbar-input = 
    .aria-label = Indirizzo
    .placeholder = Inserisci un indirizzo
zen-browser-toolbar-portrait = 
    .tooltiptext = Cattura in modalità Ritratto
zen-browser-toolbar-screenshot = 
    .tooltiptext = Esegui screenshot
zen-browser-toolbar-capture = 
    .aria-label = Cattura ritratto
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Sfondo uniforme
zen-browser-toolbar-capture-hue = 
    .aria-label = Colore di sfondo
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Sfondo del desktop
zen-browser-toolbar-capture-copy = 
    .label = Cattura in modalità Ritratto
zen-browser-toolbar-capture-copied-toast = Screenshot copiato negli appunti!
zen-browser-toolbar-menu-copy-url = 
    .label = Copia URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Gestisci estensioni…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Mostra URL Completo
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Nascondi URL Completo
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Apri Console Web
zen-browser-toolbar-network = 
    .tooltiptext = Apri pannello di rete
zen-browser-toolbar-inspector = 
    .tooltiptext = Apri Ispettore
zen-browser-toolbar-site-info = 
    .tooltiptext = Informazioni sul sito
zen-browser-toolbar-rearrange = 
    .tooltiptext = Trascina per riorganizzare
zen-browser-toolbar-layout = 
    .tooltiptext = Dividi disposizione vista
zen-browser-toolbar-unsplit = 
    .tooltiptext = Chiudi Scheda
zen-urlbar-copy-url-button = 
    .tooltiptext = Copia URL
zen-site-data-setting-site-protection = Protezione Tracciamento
zen-site-data-setting-developer-mode = Modalità sviluppatore

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Una nuova casa per componenti aggiuntivi, permessi, e altro ancora
zen-site-data-panel-feature-callout-subtitle = Clicca l'icona per gestire le impostazioni del sito, visualizzare informazioni di sicurezza, accedere alle estensioni, ed eseguire azioni comuni.
zen-developer-mode-callout-title = La modalità sviluppatore è attiva per questo sito
zen-developer-mode-callout-subtitle = I siti locali ottengono questa barra degli strumenti. Puoi disattivarla per qualsiasi sito dal suo pannello informazioni sito.
zen-developer-mode-callout-disable = Disattiva per questo sito
zen-developer-mode-callout-keep = Tienilo Attivo
zen-open-link-in-glance = 
    .label = Apri collegamento in Sguardo
    .accesskey = G
zen-sidebar-notification-updated-heading = Aggiornamento completato!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Cosa c'è di nuovo in { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Vedi Note di Rilascio
zen-sidebar-notification-donate-label = Supporta { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Dona al progetto
zen-sidebar-notification-restart-safe-mode-label = Si è rotto qualcosa?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Riavvia in Modalità Provvisoria
zen-window-sync-migration-dialog-title = Mantieni le tue Finestre sincronizzate
zen-window-sync-migration-dialog-message = Zen ora sincronizza le finestre sullo stesso dispositivo, quindi le modifiche in una finestra si riflettono istantaneamente sulle altre.
zen-window-sync-migration-dialog-learn-more = Scopri di più
zen-window-sync-migration-dialog-accept = Ho capito
zen-appmenu-new-blank-window = 
    .label = Nuova finestra vuota
zen-appmenu-new-little-window = 
    .label = Nuova Finestra Piccola
zen-little-window-open-in-space = Apri in <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Apri in { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Scegli uno spazio
zen-little-window-title = Little Zen
zen-little-window-intro-title = Aperto in <i data-l10n-name="name">Little Zen</i>
zen-little-window-intro-description = Fare clic su “Apri in” per spostare questa pagina in una finestra completa, o { $shortcut } per chiudere
zen-little-window-shortcut-notice-title = 
    .value = Questa scorciatoia apre Little { -brand-short-name } da qualsiasi app.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } apre piccolo { -brand-short-name } da qualsiasi app.
zen-little-window-shortcut-notice-description = 
    .value = È possibile disattivarlo qui, o più tardi in Impostazioni.
zen-little-window-shortcut-notice-turn-off = 
    .label = Spegni
zen-little-window-shortcut-notice-dismiss = 
    .label = Ignora
zen-little-window-download-source = 
    .value = Da { $host}
