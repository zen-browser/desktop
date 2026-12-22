# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Espais de treball
zen-panel-ui-spaces-label = 
    .label = Espais
zen-panel-ui-workspaces-create = 
    .label = Crea un espai
zen-panel-ui-folder-create = 
    .label = Crea una carpeta
zen-panel-ui-live-folder-create = 
    .label = Carpeta en directe
zen-panel-ui-new-empty-split = 
    .label = Nova divisió
zen-workspaces-panel-context-delete = 
    .label = Suprimeix l'espai de treball
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Canvia el nom
zen-workspaces-panel-change-icon = 
    .label = Canvia la icona
zen-workspaces-panel-context-default-profile = 
    .label = Estableix el perfil
zen-workspaces-panel-unload = 
    .label = Hiberna l'espai
zen-workspaces-panel-unload-others = 
    .label = Hiberna tots els altres espais
zen-workspaces-change-theme = 
    .label = Edita el tema
zen-workspaces-panel-context-open = 
    .label = Obre l'espai de treball
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Edita l'espai de treball
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Espais
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Complementari
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Divideix
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Anàleg
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triàdic
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Flotant
zen-panel-ui-gradient-click-to-add = Feu clic per afegir un color
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Feu clic o llisqueu per canviar l'estil de la textura
zen-workspace-creation-name = 
    .placeholder = Nom de l'espai
zen-move-tab-to-workspace-button = 
    .label = Mou a...
    .tooltiptext = Mou totes les pestanyes d'aquesta finestra a un espai
zen-workspaces-panel-context-manage = 
    .label = Gestiona els espais…
zen-workspace-creation-profile = Perfil
    .tooltiptext = Els perfils s'utilitzen per separar les galetes i les dades del lloc entre espais.
zen-workspace-creation-header = Creació d'un espai
zen-workspace-creation-label = Els espais s'utilitzen per organitzar les pestanyes i les sessions.
zen-workspace-default-profile = Per defecte
zen-move-tab-profile = 
    .label = Perfil { $name }
zen-move-tab-default-profile = 
    .label = Perfil per defecte
zen-move-tab-pinned = 
    .label = Fixat
zen-move-tab-unpinned = 
    .label = Sense fixar
zen-workspaces-delete-workspace-title = Voleu suprimir l'espai de treball?
zen-workspaces-delete-workspace-body = Esteu segur que voleu suprimir { $name }? Aquesta acció no es pot desfer.
zen-workspaces-remote-delete-title = Voleu suprimir l'espai sincronitzat?
zen-workspaces-remote-delete-body = El { $name } s'ha suprimit en un altre dispositiu. Voleu suprimir-lo també aquí? Mantenir-lo ho restaurarà als altres dispositius.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Pestanyes tancades. Feu servir <span>{ $shortcut }</span> per desfer-ho.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Esborra
    .tooltiptext = Tanca totes les pestanyes no fixades
zen-panel-ui-workspaces-change-forward = 
    .label = Espai següent
zen-panel-ui-workspaces-change-back = 
    .label = Espai anterior

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Bloqueja l'espai
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Amaga aquest espai fins que confirmeu que sou vos
zen-space-lock-toggle = 
    .label = Bloqueja aquest espai
zen-space-lock-now = 
    .label = Bloqueja'l ara
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Per desbloquejar els espais bloquejats, introduïu les vostres dades d'inici de sessió del Windows per confirmar que sou vos.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = desbloqueja els espais bloquejats
