# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Espaces
zen-panel-ui-spaces-label = 
    .label = Espaces
zen-panel-ui-workspaces-create = 
    .label = Créer un espace
zen-panel-ui-folder-create = 
    .label = Créer un dossier
zen-panel-ui-live-folder-create = 
    .label = Dossier dynamique
zen-panel-ui-new-empty-split = 
    .label = Nouvelle vue fractionnée
zen-workspaces-panel-context-delete = 
    .label = Supprimer l’espace
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Modifier le nom
zen-workspaces-panel-change-icon = 
    .label = Changer l'icône…
zen-workspaces-panel-context-default-profile = 
    .label = Définir le profil
zen-workspaces-panel-unload = 
    .label = Décharger l'espace
zen-workspaces-panel-unload-others = 
    .label = Décharger tous les autres espaces
zen-workspaces-change-theme = 
    .label = Modifier le thème
zen-workspaces-panel-context-open = 
    .label = Ouvrir un espace de travail
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Modifier l’espace
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Espaces
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Complémentaire
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Fractionné
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analogue
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadique
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Flottant
zen-panel-ui-gradient-click-to-add = Cliquez pour ajouter une couleur
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Cliquez ou faites glisser pour modifier le style de texture
zen-workspace-creation-name = 
    .placeholder = Nom de l'espace
zen-move-tab-to-workspace-button = 
    .label = Déplacer vers...
    .tooltiptext = Déplacer tous les onglets de cette fenêtre vers un espace
zen-workspaces-panel-context-manage = 
    .label = Gérer les espaces...
zen-workspace-creation-profile = Profil
    .tooltiptext = Les profils sont utilisés pour séparer les cookies et les données des sites entre les espaces.
zen-workspace-creation-header = Créer un espace
zen-workspace-creation-label = Les espaces sont utilisés pour organiser vos onglets et sessions.
zen-workspace-default-profile = Par défaut
zen-move-tab-profile = 
    .label = Profil { $name }
zen-move-tab-default-profile = 
    .label = Profil par défaut
zen-move-tab-pinned = 
    .label = Épinglé
zen-move-tab-unpinned = 
    .label = Désépinglé
zen-workspaces-delete-workspace-title = Supprimer l’espace ?
zen-workspaces-delete-workspace-body = Êtes-vous sûr de vouloir supprimer { $name } ? Cette action ne peut pas être annulée.
zen-workspaces-remote-delete-title = Supprimer l'espace synchronisé ?
zen-workspaces-remote-delete-body = { $name } a été supprimé sur un autre appareil. Le supprimer ici aussi ? Le conserver le restaurera sur vos autres appareils.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Onglets fermés ! Utiliser <span>{ $shortcut }</span> pour annuler.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Nettoyer
    .tooltiptext = Fermer tous les onglets non épinglés
zen-panel-ui-workspaces-change-forward = 
    .label = Espace suivant
zen-panel-ui-workspaces-change-back = 
    .label = Espace précédent

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Verrouiller l'espace
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Masque cet espace jusqu'à ce que vous confirmiez que c'est vous
zen-space-lock-toggle = 
    .label = Verrouiller cet espace
zen-space-lock-now = 
    .label = Verrouiller maintenant
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Pour déverrouiller vos espaces verrouillés, entrez les détails de connexion Windows pour confirmer que c'est vous.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = déverrouiller vos espaces verrouillés
