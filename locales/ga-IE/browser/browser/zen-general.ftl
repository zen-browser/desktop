# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = próifíl reatha
unified-extensions-description = Úsáidtear síntí chun níos mó feidhmiúlachta breise a thabhairt isteach i { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Athshocraigh an Cluaisín Riachtanach
           *[false] Athshocraigh an Cluaisín Priontáilte
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Bunriachtanais
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } sliotán líonta
tab-context-zen-remove-essential = 
    .label = Bain de na Bunriachtanais
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Cuir URL Riachtanach in Eagar
           *[false] Cuir URL Priontáilte in Eagar
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Ionadaigh leis an URL Reatha
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Cuir in eagar…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Má athshocraítear an bunriachtanach, cuirtear ar ais chuig an leathanach seo é.
           *[false] Má athshocraítear an cluaisín, cuirtear ar ais chuig an leathanach seo é.
        }
tab-context-zen-edit-title = 
    .label = Athraigh Lipéad...
tab-context-zen-edit-icon = 
    .label = Athraigh Deilbhín...
zen-themes-corrupted = Tá do chomhad mods { -brand-short-name } truaillithe. Tá siad athshocraithe chuig an téama réamhshocraithe.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Tá an barra URL nua cumasaithe, rud a fhágann nach bhfuil gá le leathanaigh cluaisín nua.<br/><br/>
    Bain triail as cluaisín nua a oscailt chun an barra URL nua i mbun oibre a fheiceáil!
zen-disable = Díchumasaigh
pictureinpicture-minimize-btn = 
    .aria-label = Íoslaghdaigh
    .tooltip = Íoslaghdaigh
zen-panel-ui-gradient-generator-custom-color = Dath Saincheaptha
zen-copy-urls-confirmation =
    { $count ->
        [1] Cóipeáladh an URL reatha! 
       *[other] Cóipeáladh { $count } URL!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Cóipeáladh an URL reatha mar Markdown!
       *[other] Cóipeáladh { $count } URL mar Markdown!
    }
zen-general-cancel-label = 
    .label = Cealaigh
zen-general-confirm = 
    .label = Deimhnigh
zen-pinned-tab-replaced = Tá URL an chluaisín phinnáilte curtha in ionad an URL reatha!
zen-pinned-tab-url-edited = Tá URL an chluaisín phinnáilte nuashonraithe!
zen-pinned-tab-url-invalid = Ní cosúil gur URL bailí é sin.
zen-pinned-tab-edit-url-title = Cuir URL bioráin in Eagar
zen-pinned-tab-edit-url-label = Cuir isteach an URL ar cheart don chluaisín bioráilte seo a bheith ag pointeáil chuige:
zen-tabs-renamed = Athainmníodh an cluaisín go rathúil!
zen-background-tab-opened-toast = Tá cluaisín cúlra nua oscailte!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Athainmníodh an spás oibre go rathúil!
zen-split-view-limit-toast = Ní féidir níos mó painéil a chur leis an radharc scoilte!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> arís chun { $action }
zen-shortcut-blocked-toast-default-action = úsáid é i { -brand-short-name }
zen-sidebar-drag-collapsed-toast = An barra taoibh i bhfolach! Bain úsáid as <span>{ $shortcut }</span> chun an barra taoibh a thabhairt ar ais.
zen-toggle-compact-mode-button = 
    .label = Mód Dlúth
    .tooltiptext = Mód Dlúth a Athrú

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Foghlaim Tuilleadh
zen-close-label = Dún
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Cuardaigh...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Deilbhíní
zen-emojis-picker-search = 
    .placeholder = Cuardaigh emojis
urlbar-search-mode-zen_actions = Gníomhartha
urlbar-search-mode-workspaces = Spásanna
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Cuardaigh { $name }
zen-site-search-hint-key = Brúigh Tab
zen-site-search-hint-key-or-space = Brúigh Tab nó Spás
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Cuardaigh “{ $query }” i { $name }
zen-site-data-settings = Socruithe
zen-generic-manage = Bainistigh
zen-generic-more = Tuilleadh
zen-generic-next = Ar Aghaidh
zen-essentials-promo-label = Cuir leis na Bunriachtanais
zen-essentials-promo-sublabel = Coinnigh do chluaisíní is fearr leat cliceáil amháin uait
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Ceadaithe
zen-site-data-setting-block = Blocáilte
zen-site-data-protections-enabled = Cumasaithe
zen-site-data-protections-disabled = Díchumasaithe
zen-site-data-security-info-extension = 
    .label = Síneadh
zen-site-data-security-info-secure = 
    .label = Slán
zen-site-data-security-info-not-secure = 
    .label = Ní Slán
zen-site-data-manage-addons = 
    .label = Bainistigh Síneadh
zen-site-data-get-addons = 
    .label = Cuir Síneadh leis
zen-site-data-site-settings = 
    .label = Gach Socrú Suímh
zen-site-data-header-share = 
    .tooltiptext = Comhroinn an Leathanach seo
zen-site-data-header-boost = 
    .tooltiptext = Cruthaigh Treisiú
zen-site-data-header-reader-mode = 
    .tooltiptext = Téigh isteach i Mód Léitheora
zen-site-data-header-screenshot = 
    .tooltiptext = Glac Seat scáileáin
zen-site-data-header-bookmark = 
    .tooltiptext = Leabharmharc an Leathanach seo
zen-browser-toolbar = 
    .aria-label = Barra uirlisí an leathanaigh
zen-browser-toolbar-url = 
    .tooltiptext = Cuir an seoladh in eagar
zen-browser-toolbar-input = 
    .aria-label = Seoladh
    .placeholder = Cuir isteach seoladh
zen-browser-toolbar-portrait = 
    .tooltiptext = Gabh i Mód Portráide
zen-browser-toolbar-screenshot = 
    .tooltiptext = Tóg seat scáileáin
zen-browser-toolbar-capture = 
    .aria-label = Gabháil portráide
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Cúlra simplí
zen-browser-toolbar-capture-hue = 
    .aria-label = Dath an chúlra
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Cúlra an deisce
zen-browser-toolbar-capture-copy = 
    .label = Gabh i Mód Portráide
zen-browser-toolbar-capture-copied-toast = Cóipeáladh an ghabháil scáileáin chuig an ngearrthaisce!
zen-browser-toolbar-menu-copy-url = 
    .label = Cóipeáil an URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Bainistigh Síneacháin…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Taispeáin an URL iomlán
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Folaigh an URL iomlán
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Oscail Consól Gréasáin
zen-browser-toolbar-network = 
    .tooltiptext = Oscail an painéal Líonra
zen-browser-toolbar-inspector = 
    .tooltiptext = Oscail an Cigire
zen-browser-toolbar-site-info = 
    .tooltiptext = Eolas faoin suíomh
zen-browser-toolbar-rearrange = 
    .tooltiptext = Tarraing chun athshocrú a dhéanamh
zen-browser-toolbar-layout = 
    .tooltiptext = Leagan amach scoilte
zen-browser-toolbar-unsplit = 
    .tooltiptext = Dún an Cluaisín
zen-urlbar-copy-url-button = 
    .tooltiptext = Cóipeáil URL
zen-site-data-setting-site-protection = Cosaint Rianaithe
zen-site-data-setting-developer-mode = Mód Forbróra

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Baile nua do bhreiseáin, ceadanna agus tuilleadh
zen-site-data-panel-feature-callout-subtitle = Cliceáil an deilbhín chun socruithe suímh a bhainistiú, faisnéis slándála a fheiceáil, rochtain a fháil ar shínteáin, agus gníomhartha coitianta a dhéanamh.
zen-developer-mode-callout-title = Tá Mód Forbróra gníomhach don suíomh seo
zen-developer-mode-callout-subtitle = Faigheann suíomhanna áitiúla an barra uirlisí seo. Is féidir leat é a mhúchadh d’aon suíomh trí phainéal eolais an tsuímh sin.
zen-developer-mode-callout-disable = Múch don suíomh seo
zen-developer-mode-callout-keep = Fág ar siúl é
zen-open-link-in-glance = 
    .label = Oscail an Nasc i Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Nuashonrú críochnaithe!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = Cad atá nua i { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Féach ar Nótaí Eisiúna
zen-sidebar-notification-donate-label = Tacaíocht { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Tabhair síntiús don tionscadal
zen-sidebar-notification-restart-safe-mode-label = Bhris rud éigin?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Atosaigh i Mód Sábháilte
zen-window-sync-migration-dialog-title = Coinnigh Do Windows Sioncrónaithe
zen-window-sync-migration-dialog-message = Déanann Zen sioncrónú ar fhuinneoga ar an ngléas céanna anois, mar sin léirítear athruithe i bhfuinneog amháin sna fuinneoga eile láithreach.
zen-window-sync-migration-dialog-learn-more = Foghlaim Tuilleadh
zen-window-sync-migration-dialog-accept = Tuigim é
zen-appmenu-new-blank-window = 
    .label = Fuinneog bán nua
zen-appmenu-new-little-window = 
    .label = Fuinneog Bheag Nua
zen-little-window-open-in-space = Oscail i <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Oscail i { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Roghnaigh Spás
zen-little-window-title = Zen Beag
zen-little-window-intro-title = Oscailte i <i data-l10n-name="name">Zen Beag</i>
zen-little-window-intro-description = Cliceáil “Oscail i” chun an leathanach seo a bhogadh go fuinneog iomlán, nó { $shortcut } chun é a dhúnadh
zen-little-window-shortcut-notice-title = 
    .value = Osclaíonn an aicearra seo Beag { -brand-short-name } ó aon aip.
zen-little-window-shortcut-notice-title-key = 
    .value = Osclaíonn { $shortcut } Beag { -brand-short-name } ó aon aip.
zen-little-window-shortcut-notice-description = 
    .value = Is féidir leat é a mhúchadh anseo, nó níos déanaí sna Socruithe.
zen-little-window-shortcut-notice-turn-off = 
    .label = Múch
zen-little-window-shortcut-notice-dismiss = 
    .label = Diúltaigh
zen-little-window-download-source = 
    .value = Ó { $host }
