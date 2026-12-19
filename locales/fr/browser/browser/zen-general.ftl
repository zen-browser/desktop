# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = profil actuel
unified-extensions-description = Les extensions sont utilisées pour ajouter plus de fonctionnalités à { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Réinitialiser l'onglet Essential
           *[false] Réinitialiser l'onglet épinglé
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Retirer des Essentials
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Modifier l’URL de l’Essential
           *[false] Modifier de l'URL de l'onglet épinglé
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Remplacer par l’URL actuelle
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Modifier…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] La réinitialisation de l’Essential le renvoie à cette page.
           *[false] La réinitialisation de l’onglet le renvoie à cette page.
        }
tab-context-zen-edit-title = 
    .label = Changer le libellé…
tab-context-zen-edit-icon = 
    .label = Changer l'icône...
zen-themes-corrupted = Votre fichier de thèmes { -brand-short-name } est corrompu. Il a été réinitialisé au thème par défaut.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    La nouvelle barre d’adresse a été activée, supprimant la nécessité de nouvelles pages d’onglets.<br/><br/>
    Essayez d’ouvrir un nouvel onglet pour voir la nouvelle barre d’adresse en action !
zen-disable = Désactiver
pictureinpicture-minimize-btn = 
    .aria-label = Minimiser
    .tooltip = Minimiser
zen-panel-ui-gradient-generator-custom-color = Couleur personnalisée
zen-copy-urls-confirmation =
    { $count ->
        [1] URL actuelle copiée !
       *[autre] { $count } URL copiées !
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] L'URL actuelle a été copiée au format Markdown !
       *[autre] { $count } URL ont été copiées au format Markdown !
    }
zen-general-cancel-label = 
    .label = Annuler
zen-general-confirm = 
    .label = Confirmer
zen-pinned-tab-replaced = L’adresse de l'onglet épinglé a été remplacée par l’adresse actuelle.
zen-pinned-tab-url-edited = L'URL de l'onglet épinglé a été mise à jour !
zen-pinned-tab-url-invalid = Cela ne ressemble pas à une URL valide.
zen-pinned-tab-edit-url-title = Modifier l'URL épinglée
zen-pinned-tab-edit-url-label = Entrer l'URL à laquelle cet onglet épinglé devrait pointer :
zen-tabs-renamed = L’onglet a été renommé avec succès !
zen-background-tab-opened-toast = Nouvel onglet ouvert en arrière-plan !
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = L'espace de travail a été renommé avec succès !
zen-split-view-limit-toast = Impossible d'ajouter d'autres panneaux à la vue fractionnée !
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> à nouveau pour { $action}
zen-shortcut-blocked-toast-default-action = utiliser dans { -brand-short-name }
zen-sidebar-drag-collapsed-toast = La barre latérale est masquée ! Utilisez <span>{ $shortcut }</span> pour la faire réapparaître.
zen-toggle-compact-mode-button = 
    .label = Mode compact
    .tooltiptext = Activer/Désactiver le mode compact

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = En savoir plus
zen-close-label = Fermer
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Rechercher...
zen-icons-picker-emoji = 
    .label = Émoticônes
zen-icons-picker-svg = 
    .label = Icônes
zen-emojis-picker-search = 
    .placeholder = Rechercher des émoticônes
urlbar-search-mode-zen_actions = Actions
urlbar-search-mode-workspaces = Espaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Rechercher { $name}
zen-site-search-hint-key = Appuyez sur Tab
zen-site-search-hint-key-or-space = Appuyez sur Tab ou Espace
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Recherche { $name } pour « { $query } »
zen-site-data-settings = Paramètres
zen-generic-manage = Gérer
zen-generic-more = Plus
zen-generic-next = Suivant
zen-essentials-promo-label = Ajouter aux Essentials
zen-essentials-promo-sublabel = Accédez à vos onglets favoris en un clic
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Autorisé
zen-site-data-setting-block = Bloqué
zen-site-data-protections-enabled = Activé
zen-site-data-protections-disabled = Désactivé
zen-site-data-security-info-extension = 
    .label = Extension
zen-site-data-security-info-secure = 
    .label = Sécurisé
zen-site-data-security-info-not-secure = 
    .label = Non sécurisé
zen-site-data-manage-addons = 
    .label = Gérer les extensions
zen-site-data-get-addons = 
    .label = Ajouter des extensions
zen-site-data-site-settings = 
    .label = Tous les paramètres du site
zen-site-data-header-share = 
    .tooltiptext = Partager cette page
zen-site-data-header-boost = 
    .tooltiptext = Créer un Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Entrer en mode lecture
zen-site-data-header-screenshot = 
    .tooltiptext = Prendre une capture d'écran
zen-site-data-header-bookmark = 
    .tooltiptext = Marquer cette page
zen-browser-toolbar = 
    .aria-label = Barre d'outils de la page
zen-browser-toolbar-url = 
    .tooltiptext = Modifier l'adresse
zen-browser-toolbar-input = 
    .aria-label = Adresse
    .placeholder = Entrez une adresse
zen-browser-toolbar-portrait = 
    .tooltiptext = Capturer en mode portrait
zen-browser-toolbar-screenshot = 
    .tooltiptext = Prendre une capture d'écran
zen-browser-toolbar-capture = 
    .aria-label = Capture de portrait
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Arrière-plan uni
zen-browser-toolbar-capture-hue = 
    .aria-label = Couleur d'arrière-plan
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Arrière-plan du bureau
zen-browser-toolbar-capture-copy = 
    .label = Capturer en mode portrait
zen-browser-toolbar-capture-copied-toast = Capture d'écran copiée dans le presse-papiers !
zen-browser-toolbar-menu-copy-url = 
    .label = Copier l'URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Gérer les extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Afficher l'URL complète
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Masquer l'URL complète
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Ouvrir la console Web
zen-browser-toolbar-network = 
    .tooltiptext = Ouvrir le panneau Réseau
zen-browser-toolbar-inspector = 
    .tooltiptext = Ouvrir l’inspecteur
zen-browser-toolbar-site-info = 
    .tooltiptext = Informations sur le site
zen-browser-toolbar-rearrange = 
    .tooltiptext = Faites glisser pour réorganiser
zen-browser-toolbar-layout = 
    .tooltiptext = Disposition de la vue fractionnée
zen-browser-toolbar-unsplit = 
    .tooltiptext = Fermer l’onglet
zen-urlbar-copy-url-button = 
    .tooltiptext = Copier l'URL
zen-site-data-setting-site-protection = Protection contre le pistage
zen-site-data-setting-developer-mode = Mode Développeur

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Un nouvel endroit pour vos extensions, permissions et plus encore
zen-site-data-panel-feature-callout-subtitle = Cliquez sur l'icône pour gérer les paramètres du site, afficher les infos de sécurité, accéder aux extensions et effectuer d'autres actions.
zen-developer-mode-callout-title = Le mode développeur est activé pour ce site
zen-developer-mode-callout-subtitle = Les sites locaux obtiennent cette barre d'outils. Vous pouvez la désactiver pour n'importe quel site à partir du panneau d'information de son site.
zen-developer-mode-callout-disable = Désactiver pour ce site
zen-developer-mode-callout-keep = Le garder activé
zen-open-link-in-glance = 
    .label = Ouvrir le lien dans Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Mise à jour terminée !

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Quoi de neuf dans { -brand-short-name } ?
zen-sidebar-notification-updated-tooltip = 
    .title = Voir les notes de version
zen-sidebar-notification-donate-label = Soutenir { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Faire un don au projet
zen-sidebar-notification-restart-safe-mode-label = Un problème est survenu ?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Redémarrer en mode de dépannage
zen-window-sync-migration-dialog-title = Gardez vos fenêtres synchronisées
zen-window-sync-migration-dialog-message = Zen synchronise désormais les fenêtres sur le même appareil, de sorte que les modifications apportées à une fenêtre sont instantanément répercutées sur les autres.
zen-window-sync-migration-dialog-learn-more = En savoir plus
zen-window-sync-migration-dialog-accept = J'ai compris
zen-appmenu-new-blank-window = 
    .label = Nouvelle fenêtre vide
zen-appmenu-new-little-window = 
    .label = Nouvelle fenêtre Little
zen-little-window-open-in-space = Ouvrir dans <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Ouvrir dans { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Choisissez un espace
zen-little-window-title = Little Zen
zen-little-window-intro-title = Ouvert dans <i data-l10n-name="name">Little Zen</i>
zen-little-window-intro-description = Cliquez sur « Ouvrir dans » pour déplacer cette page vers une fenêtre complète, ou { $shortcut } pour fermer
zen-little-window-shortcut-notice-title = 
    .value = Ce raccourci ouvre Little { -brand-short-name } depuis n'importe quelle application.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } ouvre Little { -brand-short-name } depuis n'importe quelle application.
zen-little-window-shortcut-notice-description = 
    .value = Vous pouvez le désactiver ici ou plus tard dans Paramètres.
zen-little-window-shortcut-notice-turn-off = 
    .label = Désactiver
zen-little-window-shortcut-notice-dismiss = 
    .label = Fermer
zen-little-window-download-source = 
    .value = Depuis { $host }
