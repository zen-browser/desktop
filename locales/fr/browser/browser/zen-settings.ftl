# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = Paramètres
zen-settings-window-restart-note = Prend effet après le redémarrage de { -brand-short-name }

## Sidebar

zen-settings-window-pane-general = Général
zen-settings-window-pane-appearance = Apparence
zen-settings-window-pane-tabs = Onglets
zen-settings-window-pane-integrations = Intégrations
zen-settings-window-pane-containers = Conteneurs
zen-settings-window-pane-links = Liens
zen-settings-window-pane-search = Recherche
zen-settings-window-pane-language = Langue
zen-settings-window-pane-shortcuts = Raccourcis clavier
zen-settings-window-pane-advanced = Avancé
zen-settings-window-filter = 
    .placeholder = Rechercher
zen-settings-window-filter-results = Résultats de recherche
zen-settings-window-filter-no-results = Aucun paramètre ne correspond à votre recherche.
zen-settings-window-filter-more = Rechercher dans Plus de paramètres
zen-settings-window-link-privacy = Confidentialité et sécurité
zen-settings-window-link-passwords = Mots de passe et remplissage automatique
zen-settings-window-link-permissions = Permissions
zen-settings-window-link-accessibility = Accessibilité
zen-settings-window-link-mods = Mods
zen-settings-window-link-more = Plus de paramètres
zen-settings-window-link-donate = Faire un don
zen-settings-window-link-about = À propos de { -brand-short-name }

## General

zen-settings-window-default-browser = { -brand-short-name } fonctionne mieux comme navigateur par défaut
zen-settings-window-default-browser-button = Définir { -brand-short-name } comme navigateur par défaut
zen-settings-window-startup-header = Démarrage
zen-settings-window-launch-on-login = Ouvrir { -brand-short-name } automatiquement lorsque votre ordinateur démarre
zen-settings-window-restore-session = Ouvrir les fenêtres et onglets précédents
zen-settings-window-continue-where-left-off = Continuer là où vous vous êtes arrêté
zen-settings-window-check-default-browser = Toujours vérifier si { -brand-short-name } est votre navigateur par défaut
zen-settings-window-downloads-header = Téléchargements
zen-settings-window-download-location = Emplacement des téléchargements
zen-settings-window-download-location-other = 
    .label = Autres…
zen-settings-window-download-location-ask = 
    .label = Toujours demander
zen-settings-window-download-location-picker = Choisir le dossier de téléchargement
zen-settings-window-updates-header = Mises à jour
zen-settings-window-update-version = Version { $version }
zen-settings-window-update-check = Vérifier les mises à jour…
zen-settings-window-update-history = Historique des mises à jour
zen-settings-window-update-history-button = Afficher…

## Appearance

zen-settings-window-layout-header = Disposition
zen-settings-window-layout = Disposition de la barre d'outils
zen-settings-window-layout-single = Barre d’outils unique
zen-settings-window-layout-multiple = Barres d’outils multiples
zen-settings-window-layout-collapsed = Barre d’outils réduite
zen-settings-window-tabs-right = Afficher les onglets à droite
zen-settings-window-newtab-button = Afficher le bouton du nouvel onglet dans la liste des onglets
zen-settings-window-newtab-button-top = Garder le bouton Nouvel onglet au-dessus des onglets
zen-settings-window-toolbar-tint = Accentuer les barres d’outils du volet avec la couleur de la page
zen-settings-window-toolbar-tint-description = En vue fractionnée, la barre d'outils de chaque panneau prend la couleur de sa page.
zen-settings-window-backdrop-header = Fenêtre
zen-settings-window-backdrop = Arrière-plan des fenêtres
zen-settings-window-backdrop-description = L'arrière-plan que Windows affiche derrière les fenêtres de { -brand-short-name }
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Mica Alt
zen-settings-window-backdrop-acrylic = 
    .label = Acrylique

## Tabs

zen-settings-window-tabs-header = Comportement
zen-settings-window-tabs-links-in-tabs = Ouvrir les liens dans des onglets au lieu de nouvelles fenêtres
zen-settings-window-tabs-switch-to-new = Lors de l'ouverture de liens ou de médias dans un nouvel onglet, basculez vers lui immédiatement
zen-settings-window-tabs-app-links-next-to-active = Ouvrir les liens depuis les applications à côté de votre onglet actif
zen-settings-window-tabs-recently-used-on-close = Aller à l'onglet le plus récemment utilisé lors de la fermeture d'un onglet
zen-settings-window-tabs-close-on-back = Fermer un onglet lorsque vous retournez en arrière sans historique
zen-settings-window-tabs-warn-on-close = Demander avant de fermer plusieurs onglets
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Avertir avant de quitter avec ⌘Q
        [windows] Avertir avant de quitter avec Ctrl+Maj+Q
       *[other] Avertir avant de quitter avec Ctrl+Q
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = Parcourir les onglets dans l'ordre récemment utilisé
zen-settings-window-tabs-ctrl-tab-ignore-pending = Ignorer les onglets qui ne sont pas chargés
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Ignorer les Essentials
zen-settings-window-pinned-header = Onglets épinglés
zen-settings-window-pinned-restore = Au démarrage, restaurer les onglets épinglés à leur URL d’origine
zen-settings-window-pinned-separate-essentials = Garder les Essentials séparés pour chaque conteneur
zen-settings-window-integrations-description = Survolez un onglet épinglé ou un Essential pour voir ce qui est nouveau, lisez avec la session de cet onglet. Rien n'est envoyé ailleurs.
zen-settings-window-integrations-enabled = Afficher les aperçus en direct lors du survol des onglets épinglés et des Essentials
zen-settings-window-integrations-services-header = Services
zen-settings-window-integrations-calendar = Événements d'aujourd'hui sur les onglets Google Agenda
zen-settings-window-integrations-gmail = Messages non lus sur les onglets Gmail
zen-settings-window-integrations-notion = Pages récentes sur les onglets Notion
zen-settings-window-integrations-figma = Fichiers récents sur les onglets Figma
zen-settings-window-spaces-header = Espaces
zen-settings-window-spaces-sync-pinned-only = Synchroniser uniquement les onglets épinglés entre les fenêtres
zen-settings-window-spaces-force-container = À l'ouverture des onglets du conteneur, basculer vers l’espace de travail où le conteneur est défini par défaut
zen-settings-window-spaces-hide-default-container = Masquer l'indicateur du conteneur pour le conteneur par défaut d'un espace

## Containers

zen-settings-window-containers-description = Les conteneurs gardent les cookies et les identifiants séparés. Faites glisser pour les réorganiser.
zen-settings-window-containers-add = Ajouter un conteneur…
zen-settings-window-containers-edit = 
    .title = Modifier
zen-settings-window-containers-remove = 
    .title = Supprimer
zen-settings-window-containers-remove-title = Supprimer ce conteneur ?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] La suppression de ce conteneur ferme l'onglet conteneur { $count }.
       *[other] La suppression de ce conteneur fermera { $count } onglets conteneur.
    }
zen-settings-window-containers-remove-confirm = Supprimer
zen-settings-window-containers-remove-cancel = Annuler

## Links

zen-settings-window-little-header = Little { -brand-short-name }
zen-settings-window-little-description = Little { -brand-short-name } est une fenêtre { -brand-short-name } plus petite et plus simple, parfaite pour les liens d'autres applications ou les liens temporaires que vous ne voulez pas dans la fenêtre principale { -brand-short-name }.
zen-settings-window-little-global-shortcut = Ouvrir Little { -brand-short-name } avec son raccourci depuis n'importe quelle application
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Ouvrir Little { -brand-short-name } quand j'appuie sur { $shortcut } dans n'importe quelle application
zen-settings-window-little-external-links = Les liens d'autres applications s'ouvrent dans Little { -brand-short-name }
zen-settings-window-glance-header = Glance
zen-settings-window-glance-description = Glance ouvre un lien dans un aperçu au-dessus de l'onglet actuel. Il est parfait pour des recherches rapides.
zen-settings-window-glance-trigger = Ouvrir Glance en cliquant sur les liens avec { $shortcut } maintenu
zen-settings-window-glance-external-links = Ouvrir Glance en cliquant sur les liens vers d'autres sites
zen-settings-window-glance-external-links-note = Cela n'affecte que les Essentials et les onglets épinglés
zen-settings-window-space-routing = Choisissez où les liens s'ouvrent dans { -brand-short-name }.
zen-settings-window-space-routing-button = Routage des espaces…

## Search

zen-settings-window-search-engine = Moteur de recherche par défaut
zen-settings-window-search-suggestions = Afficher les suggestions de recherche
zen-settings-window-search-suggestions-private = Afficher les suggestions de recherche dans les fenêtres privées
zen-settings-window-site-search-key = Touche qui lance une recherche d'un site
zen-settings-window-site-search-key-description = Appuyez dessus après avoir tapé un site ou son mot clé dans la barre d'adresse.
zen-settings-window-site-search-key-tab = 
    .label = Tab
zen-settings-window-site-search-key-tab-or-space = 
    .label = Tab ou Espace
zen-settings-window-search-engines-header = Moteurs de recherche
zen-settings-window-search-engines-description = Tapez le mot clé d'un moteur dans la barre d'adresse pour effectuer une recherche. Désactivez un moteur pour le cacher de la recherche.
zen-settings-window-search-keyword = 
    .placeholder = Mot-clé
    .aria-label = Mot-clé
zen-settings-window-search-engine-remove = 
    .title = Supprimer
zen-settings-window-search-add = Ajouter un moteur de recherche…
zen-settings-window-search-restore = Rétablir les paramètres par défaut

## Language

zen-settings-window-language = Langue de { -brand-short-name }
zen-settings-window-language-note = Si vous la modifiez, il peut être plus facile pour des sites Web de vous traquer.
zen-settings-window-language-more = 
    .label = Plus de langues…
zen-settings-window-website-languages = Langues préférées pour les sites Web
zen-settings-window-website-languages-button = Choisir…
zen-settings-window-translations-header = Traductions
zen-settings-window-translations-enabled = Traduire les pages Web
zen-settings-window-translations-offer = Proposer de traduire les pages dans d'autres langues
zen-settings-window-translations-languages = Langues à toujours ou jamais traduire
zen-settings-window-translations-button = Paramètres de traduction
zen-settings-window-spelling-header = Correcteur orthographique
zen-settings-window-spellcheck = Vérifier votre orthographe pendant que vous tapez
zen-settings-window-dictionaries = Dictionnaires
zen-settings-window-dictionaries-download = Téléchargement des dictionnaires

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = Tapez un nom de caractéristique ou un raccourci
zen-settings-window-shortcuts-header = Raccourcis clavier
zen-settings-window-shortcuts-description = Sélectionnez un raccourci, puis cliquez sur ses touches pour en enregistrer de nouvelles. Appuyez sur Suppr pour le supprimer ou Échap pour annuler.
zen-settings-window-shortcuts-customized = Vos raccourcis
zen-settings-window-shortcuts-conflict = 
    .aria-label = Quand un site Web utilise le même raccourci
zen-settings-window-shortcuts-conflict-both = 
    .label = Utiliser les deux
zen-settings-window-shortcuts-conflict-zen = 
    .label = Préférer { -brand-short-name }
zen-settings-window-shortcuts-conflict-website = 
    .label = Préférer le site Web
zen-settings-window-shortcuts-conflict-both-description = Appuyez une fois sur un raccourci pour utiliser le raccourci du site Web. Appuyez deux fois pour utiliser le raccourci de { -brand-short-name }.
zen-settings-window-shortcuts-conflict-zen-description = Lorsqu’un site Web utilise le même raccourci, le raccourci de { -brand-short-name } s’exécute toujours.
zen-settings-window-shortcuts-conflict-website-description = Lorsqu’un site utilise le même raccourci, le raccourci du site Web s’exécute toujours.
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } exécute toujours ce raccourci, donc les sites web ne peuvent pas le prendre en charge.
zen-settings-window-shortcuts-reset-one = Réinitialiser le raccourci par défaut
zen-settings-window-shortcuts-more = •••
    .title = Plus
zen-settings-window-shortcuts-menu-remove = 
    .label = Supprimer le raccourci
zen-settings-window-shortcuts-menu-reset-all = 
    .label = Réinitialiser tous les raccourcis
zen-settings-window-shortcuts-menu-extensions = 
    .label = Raccourcis d'extension…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Appuyez sur des touches…
zen-settings-window-shortcuts-no-window = Ouvrez une fenêtre { -brand-short-name } pour voir et modifier ses raccourcis.
zen-settings-window-shortcuts-no-results = Aucun raccourci ne correspond à votre recherche.

## Sync

zen-settings-window-sync-signed-out = Emportez { -brand-short-name } avec vous
zen-settings-window-sync-signed-out-description = Connectez-vous pour synchroniser vos espaces, signets, mots de passe et plus encore sur tous vos appareils.
zen-settings-window-sync-sign-in = Se connecter…
zen-settings-window-sync-account-header = Compte
zen-settings-window-sync-manage-account = Gérer Compte
zen-settings-window-sync-not-verified = Ce compte doit être vérifié
zen-settings-window-sync-login-failed = Connectez-vous à nouveau pour continuer à synchroniser
zen-settings-window-sync-sign-in-again = Se connecter à nouveau…
zen-settings-window-sync-header = Synchronisation
zen-settings-window-sync-settings = Paramètres de synchronisation
zen-settings-window-dialog-done = Terminé
zen-settings-window-dialog-close = 
    .title = Fermer
    .aria-label = Fermer
zen-settings-window-sync-off = La synchronisation est désactivée
zen-settings-window-sync-turn-on = Activer la synchronisation…
zen-settings-window-sync-status = Statut
zen-settings-window-sync-status-syncing = Synchronisation…
zen-settings-window-sync-status-never = Pas encore synchronisé
zen-settings-window-sync-status-just-now = Mis à jour à l'instant
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Mis à jour { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Synchroniser maintenant
zen-settings-window-sync-engine-spaces = Espaces
zen-settings-window-sync-spaces-unpinned = Inclure les onglets non épinglés
zen-settings-window-sync-spaces-unpinned-description = Synchroniser également les onglets habituels de chaque espace, et pas seulement vos onglets épinglés et vos dossiers.
zen-settings-window-sync-engine-bookmarks = Marque-pages
zen-settings-window-sync-engine-history = Historique
zen-settings-window-sync-engine-tabs = Ouvrir les onglets
zen-settings-window-sync-engine-passwords = Mots de passe
zen-settings-window-sync-engine-addons = Extensions
zen-settings-window-sync-engine-prefs = Paramètres
zen-settings-window-sync-note = Les données synchronisées sont chiffrées de bout en bout.
zen-settings-window-sync-connect-device = Connecter un autre appareil
zen-settings-window-sync-sign-out = Se déconnecter…
zen-settings-window-sync-more = Plus de paramètres de synchronisation…

## Advanced

zen-settings-window-browsing-header = Navigation
zen-settings-window-smooth-scroll = Utiliser le défilement doux
zen-settings-window-autoscroll = Utiliser le défilement automatique
zen-settings-window-caret-browsing = Toujours utiliser les touches du curseur pour naviguer dans les pages
zen-settings-window-find-as-you-type = Rechercher du texte lorsque vous commencez à taper
zen-settings-window-media-header = Médias
zen-settings-window-drm = Jouer du contenu contrôlé par DRM
zen-settings-window-pip-toggle = Afficher les commandes de l'incrustation vidéo
zen-settings-window-pip-auto = Activer l'incrustation vidéo lorsque vous quittez un onglet vidéo
zen-settings-window-window-header = Fenêtre
zen-settings-window-haptic-feedback = Retour haptique lors de la réorganisation des onglets
zen-settings-window-drag-from-content = Faites glisser la fenêtre depuis le haut de la page
zen-settings-window-compact-flash-popup = Afficher brièvement la barre d'outils lors des changements d'onglets en mode compact
zen-settings-window-performance-header = Performance
zen-settings-window-more-settings = Plus de paramètres…
