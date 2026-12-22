# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Spazi
zen-panel-ui-spaces-label = 
    .label = Spazi
zen-panel-ui-workspaces-create = 
    .label = Crea Spazio
zen-panel-ui-folder-create = 
    .label = Crea Cartella
zen-panel-ui-live-folder-create = 
    .label = Cartella Dinamica
zen-panel-ui-new-empty-split = 
    .label = Nuova Divisione
zen-workspaces-panel-context-delete = 
    .label = Elimina lo Spazio
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Cambia Nome...
zen-workspaces-panel-change-icon = 
    .label = Cambia Icona...
zen-workspaces-panel-context-default-profile = 
    .label = Imposta Profilo
zen-workspaces-panel-unload = 
    .label = Scarica Spazio
zen-workspaces-panel-unload-others = 
    .label = Scarica Tutti Gli Altri Spazi
zen-workspaces-change-theme = 
    .label = Modifica Tema...
zen-workspaces-panel-context-open = 
    .label = Apri Spazio
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Modifica Spazio
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Spazi
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Complementare
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Dividi
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analogo
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadico
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Fluttuante
zen-panel-ui-gradient-click-to-add = Clicca per aggiungere un colore
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Clicca o scorri per cambiare lo stile della texture
zen-workspace-creation-name = 
    .placeholder = Nome dello Spazio
zen-move-tab-to-workspace-button = 
    .label = Sposta in
    .tooltiptext = Sposta tutte le schede in questa finestra in uno Spazio
zen-workspaces-panel-context-manage = 
    .label = Gestisci Spazi...
zen-workspace-creation-profile = Profilo
    .tooltiptext = I profili vengono usati per separare i cookie e i dati dei siti tra gli spazi.
zen-workspace-creation-header = Crea uno Spazio
zen-workspace-creation-label = Gli Spazi sono usati per organizzare le tue schede e sessioni.
zen-workspace-default-profile = Predefinito
zen-move-tab-profile = 
    .label = { $name } Profilo
zen-move-tab-default-profile = 
    .label = Profilo Predefinito
zen-move-tab-pinned = 
    .label = Bloccato
zen-move-tab-unpinned = 
    .label = Sbloccato
zen-workspaces-delete-workspace-title = Eliminare Spazio?
zen-workspaces-delete-workspace-body = Sei sicuro di voler cancellare { $name }? Questa azione non può essere annullata.
zen-workspaces-remote-delete-title = Eliminare Spazio Sincronizzato?
zen-workspaces-remote-delete-body = { $name } è stato eliminato su un altro dispositivo. Eliminalo anche qui? Mantenendolo verrà ripristinato sugli altri dispositivi.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Scheda chiusa! Usa <span>{ $shortcut }</span> per riaprirla.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Pulisci
    .tooltiptext = Chiudi tutte le schede non bloccate
zen-panel-ui-workspaces-change-forward = 
    .label = Spazio Successivo
zen-panel-ui-workspaces-change-back = 
    .label = Spazio Precedente

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Blocca Spazio
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Nasconde questo spazio finché non confermi che sei tu
zen-space-lock-toggle = 
    .label = Blocca Questo Spazio
zen-space-lock-now = 
    .label = Blocca
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Per sbloccare i tuoi spazi bloccati, inserisci i dettagli di accesso a Windows per confermare che sei tu.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = sblocca i tuoi spazi bloccati
