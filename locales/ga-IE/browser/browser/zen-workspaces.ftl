# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Spásanna
zen-panel-ui-spaces-label = 
    .label = Spásanna
zen-panel-ui-workspaces-create = 
    .label = Cruthaigh Spás
zen-panel-ui-folder-create = 
    .label = Cruthaigh Fillteán
zen-panel-ui-live-folder-create = 
    .label = Fillteán Beo
zen-panel-ui-new-empty-split = 
    .label = Scoilt Nua
zen-workspaces-panel-context-delete = 
    .label = Scrios Spás
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Athraigh Ainm
zen-workspaces-panel-change-icon = 
    .label = Athraigh Deilbhín
zen-workspaces-panel-context-default-profile = 
    .label = Socraigh Próifíl
zen-workspaces-panel-unload = 
    .label = Díluchtaigh Spás
zen-workspaces-panel-unload-others = 
    .label = Díluchtaigh Gach Spás Eile
zen-workspaces-change-theme = 
    .label = Cuir an Téama in Eagar
zen-workspaces-panel-context-open = 
    .label = Oscail Spás Oibre
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Cuir Spás in Eagar
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Spásanna
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Comhlántach
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Scoilt
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analógach
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadach
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Ar snámh
zen-panel-ui-gradient-click-to-add = Cliceáil chun dath a chur leis
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Cliceáil nó svaidhpeáil chun stíl na huigeachta a athrú
zen-workspace-creation-name = 
    .placeholder = Ainm an Spáis
zen-move-tab-to-workspace-button = 
    .label = Bog go...
    .tooltiptext = Bog gach cluaisín sa fhuinneog seo go Spás
zen-workspaces-panel-context-manage = 
    .label = Bainistigh Spásanna…
zen-workspace-creation-profile = Próifíl
    .tooltiptext = Úsáidtear próifílí chun fianáin agus sonraí suímh a dheighilt idir spásanna.
zen-workspace-creation-header = Cruthaigh Spás
zen-workspace-creation-label = Úsáidtear spásanna chun do chluaisíní agus do sheisiúin a eagrú.
zen-workspace-default-profile = Réamhshocrú
zen-move-tab-profile = 
    .label = Próifíl { $name }
zen-move-tab-default-profile = 
    .label = Próifíl Réamhshocraithe
zen-move-tab-pinned = 
    .label = Bioraithe
zen-move-tab-unpinned = 
    .label = Díphionnaithe
zen-workspaces-delete-workspace-title = Scrios an spás?
zen-workspaces-delete-workspace-body = An bhfuil tú cinnte gur mian leat { $name } a scriosadh? Ní féidir an gníomh seo a chealú.
zen-workspaces-remote-delete-title = An bhfuil fonn ort spás sioncronaithe a scriosadh?
zen-workspaces-remote-delete-body = Scriosadh { $name } ar ghléas eile. An bhfuil fonn ort é a scriosadh anseo freisin? Déanfaidh sé é a choinneáil ar ais ar do ghléasanna eile.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Cluaisíní Dúnta! Úsáid <span>{ $shortcut }</span> chun é a chealú.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Glan
    .tooltiptext = Dún gach cluaisín neamhphionáilte
zen-panel-ui-workspaces-change-forward = 
    .label = An Chéad Spás Eile
zen-panel-ui-workspaces-change-back = 
    .label = Spás Roimhe Seo

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Glasáil Spás
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Folaíonn sé an spás seo go dtí go ndeimhneoidh tú gur tusa atá ann
zen-space-lock-toggle = 
    .label = Glasáil an Spás Seo
zen-space-lock-now = 
    .label = Glasáil Anois
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Chun do spásanna faoi ghlas a dhíghlasáil, cuir isteach sonraí logáil isteach Windows chun a dheimhniú gurb tusa atá ann.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = díghlasáil do spásanna faoi ghlas
