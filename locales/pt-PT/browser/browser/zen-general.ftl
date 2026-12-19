# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = perfil atual
unified-extensions-description = As extensões são usadas para trazer funcionalidades adicionais para o { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Repor Separador Essencial
           *[false] Repor Separador Fixado
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essentials
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } espaços preenchidos
tab-context-zen-remove-essential = 
    .label = Remover dos Essenciais
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Editar URL Essencial
           *[false] Editar URL Fixo
        }
    .accesskey = P
tab-context-zen-replace-pinned-url-with-current = 
    .label = Substituir por URL atual
    .accesskey = C
tab-context-zen-edit-pinned-url = 
    .label = Editar…
    .accesskey = E
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Resetting the Essential returns it to this page.
           *[false] Resetting the tab returns it to this page.
        }
tab-context-zen-edit-title = 
    .label = Alterar etiqueta...
tab-context-zen-edit-icon = 
    .label = Alterar ícone...
zen-themes-corrupted = O seu ficheiro de modificações do { -brand-short-name } está corrompido. Elas foram redefinidas como iguais às do tema padrão.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    A nova barra de URL foi ativada, removendo a necessidade de páginas de novo separador.<br/><br/>
    Experimente abrir um novo separador para ver a nova barra de URL em ação!
zen-disable = Desativar
pictureinpicture-minimize-btn = 
    .aria-label = Minimizar
    .tooltip = Minimizar
zen-panel-ui-gradient-generator-custom-color = Cor personalizada
zen-copy-urls-confirmation =
    { $count ->
        [1] Copied current URL!
       *[other] Copied { $count } URLs!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Copied current URL as Markdown!
       *[other] Copied { $count } URLs as Markdown!
    }
zen-general-cancel-label = 
    .label = Cancelar
zen-general-confirm = 
    .label = Confirmar
zen-pinned-tab-replaced = O URL do separador fixado foi substituído pelo URL atual.
zen-pinned-tab-url-edited = O URL do separador fixado foi atualizado!
zen-pinned-tab-url-invalid = Isso não parece ser um URL válido.
zen-pinned-tab-edit-url-title = Editar URL Fixado
zen-pinned-tab-edit-url-label = Digite o URL que este separador fixo deve apontar para:
zen-tabs-renamed = Nome do separador alterado com sucesso!
zen-background-tab-opened-toast = Novo separador aberto em segundo plano!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Nome do espaço de trabalho alterado com sucesso!
zen-split-view-limit-toast = Não é possível adicionar mais painéis à vista dividida!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> again to { $action }
zen-shortcut-blocked-toast-default-action = use it in { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Sidebar hidden! Use <span>{ $shortcut }</span> to bring the sidebar back.
zen-toggle-compact-mode-button = 
    .label = Modo Compacto
    .tooltiptext = Alternar Modo Compacto

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Saber Mais
zen-close-label = Fechar
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Pesquisar...
zen-icons-picker-emoji = 
    .label = Emojis
zen-icons-picker-svg = 
    .label = Ícones
zen-emojis-picker-search = 
    .placeholder = Procurar emojis
urlbar-search-mode-zen_actions = Ações
urlbar-search-mode-workspaces = Spaces
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Search { $name }
zen-site-search-hint-key = Press Tab
zen-site-search-hint-key-or-space = Press Tab or Space
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Search { $name } for “{ $query }”
zen-site-data-settings = Definições
zen-generic-manage = Gerir
zen-generic-more = Mais
zen-generic-next = Seguinte
zen-essentials-promo-label = Adicionar aos Essenciais
zen-essentials-promo-sublabel = Mantenha os seus separadores favoritos a um clique de distância
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Permitido
zen-site-data-setting-block = Bloqueado
zen-site-data-protections-enabled = Ativado
zen-site-data-protections-disabled = Desativado
zen-site-data-security-info-extension = 
    .label = Extensão
zen-site-data-security-info-secure = 
    .label = Seguro
zen-site-data-security-info-not-secure = 
    .label = Não Seguro
zen-site-data-manage-addons = 
    .label = Gerir Extensões
zen-site-data-get-addons = 
    .label = Adicionar Extensões
zen-site-data-site-settings = 
    .label = Todas as Definições do Site
zen-site-data-header-share = 
    .tooltiptext = Partilhar Esta Página
zen-site-data-header-boost = 
    .tooltiptext = Create a Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Entrar no Modo Leitura
zen-site-data-header-screenshot = 
    .tooltiptext = Tirar uma Captura de Ecrã
zen-site-data-header-bookmark = 
    .tooltiptext = Adicionar esta Página aos Favoritos
zen-browser-toolbar = 
    .aria-label = Page toolbar
zen-browser-toolbar-url = 
    .tooltiptext = Edit address
zen-browser-toolbar-input = 
    .aria-label = Address
    .placeholder = Enter an address
zen-browser-toolbar-portrait = 
    .tooltiptext = Capture in Portrait Mode
zen-browser-toolbar-screenshot = 
    .tooltiptext = Take a screenshot
zen-browser-toolbar-capture = 
    .aria-label = Portrait capture
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Plain background
zen-browser-toolbar-capture-hue = 
    .aria-label = Background color
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Desktop background
zen-browser-toolbar-capture-copy = 
    .label = Capture in Portrait Mode
zen-browser-toolbar-capture-copied-toast = Screenshot copied to the clipboard!
zen-browser-toolbar-menu-copy-url = 
    .label = Copy URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Manage Extensions…
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Show Full URL
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Hide Full URL
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Open Web Console
zen-browser-toolbar-network = 
    .tooltiptext = Open Network panel
zen-browser-toolbar-inspector = 
    .tooltiptext = Open Inspector
zen-browser-toolbar-site-info = 
    .tooltiptext = Site information
zen-browser-toolbar-rearrange = 
    .tooltiptext = Drag to rearrange
zen-browser-toolbar-layout = 
    .tooltiptext = Split view layout
zen-browser-toolbar-unsplit = 
    .tooltiptext = Close Tab
zen-urlbar-copy-url-button = 
    .tooltiptext = Copiar URL
zen-site-data-setting-site-protection = Proteção contra rastreio
zen-site-data-setting-developer-mode = Developer Mode

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Uma nova casa para extensões, permissões e mais
zen-site-data-panel-feature-callout-subtitle = Clique no ícone para gerir definições do site, ver informações de segurança, extensões de acesso e executar ações comuns.
zen-developer-mode-callout-title = Developer Mode is on for this site
zen-developer-mode-callout-subtitle = Local sites get this toolbar. You can turn it off for any site from its site info panel.
zen-developer-mode-callout-disable = Turn Off for This Site
zen-developer-mode-callout-keep = Keep It On
zen-open-link-in-glance = 
    .label = Abrir Link no Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Atualização Concluída!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = O que há de novo no { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Ver Notas de Lançamento
zen-sidebar-notification-donate-label = Apoie o { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Doe para o projeto
zen-sidebar-notification-restart-safe-mode-label = Falhou alguma coisa?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Reiniciar em Modo de Segurança
zen-window-sync-migration-dialog-title = Mantenha As Suas Janelas Sincronizadas
zen-window-sync-migration-dialog-message = Agora, o Zen sincroniza as janelas no dispositivo, pelo que alterações numa janela são refletidas instantaneamente nas outras.
zen-window-sync-migration-dialog-learn-more = Saber Mais
zen-window-sync-migration-dialog-accept = Entendido
zen-appmenu-new-blank-window = 
    .label = Nova janela sem sincronização
zen-appmenu-new-little-window = 
    .label = New Little Window
zen-little-window-open-in-space = Open in <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Open in { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Choose a Space
zen-little-window-title = Little Zen
zen-little-window-intro-title = Opened in <i data-l10n-name="name">Little Zen</i>
zen-little-window-intro-description = Click “Open in” to move this page to a full window, or { $shortcut } to close
zen-little-window-shortcut-notice-title = 
    .value = This shortcut opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } opens Little { -brand-short-name } from any app.
zen-little-window-shortcut-notice-description = 
    .value = You can turn it off here, or later in Settings.
zen-little-window-shortcut-notice-turn-off = 
    .label = Turn Off
zen-little-window-shortcut-notice-dismiss = 
    .label = Dismiss
zen-little-window-download-source = 
    .value = From { $host }
