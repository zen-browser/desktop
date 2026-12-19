# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = perfil atual
unified-extensions-description = As extensões são usadas para trazer mais recursos adicionais para o { -brand-short-name }.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Reiniciar Aba Essencial
           *[false] Reiniciar Aba Fixada
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Essenciais
    .accesskey = E
tab-context-zen-add-essential-badge = { $num } / { $max } Espaços preenchidos
tab-context-zen-remove-essential = 
    .label = Remover dos Essenciais
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Editar URL Essencial
           *[false] Editar URL Fixada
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
            [true] Redefinir aba essencial o retorna para esta página.
           *[false] Redefinir a aba o retorna para esta página.
        }
tab-context-zen-edit-title = 
    .label = Alterar Rótulo...
tab-context-zen-edit-icon = 
    .label = Alterar Ícone...
zen-themes-corrupted = Seu arquivo de modificações { -brand-short-name } está corrompido. Eles foram redefinidos para o tema padrão.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification = A nova barra de URL foi ativada, removendo a necessidade de novas páginas de guia.<br/><br/>Tente abrir uma nova guia para ver a nova barra de URL em ação!
zen-disable = Desativar
pictureinpicture-minimize-btn = 
    .aria-label = Minimizar
    .tooltip = Minimizar
zen-panel-ui-gradient-generator-custom-color = Cor Personalizada
zen-copy-urls-confirmation =
    { $count ->
        [1] URL atual copiada!
       *[other] { $count } URLs copiadas!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] URL atual copiada como Markdown!
       *[other] { $count } URLs copiadas como Markdown!
    }
zen-general-cancel-label = 
    .label = Cancelar
zen-general-confirm = 
    .label = Confirmar
zen-pinned-tab-replaced = A URL da aba fixada foi substituída pela URL atual!
zen-pinned-tab-url-edited = A URL da aba fixada foi atualizada!
zen-pinned-tab-url-invalid = Isso não parece ser uma URL válida.
zen-pinned-tab-edit-url-title = Editar URL Fixada
zen-pinned-tab-edit-url-label = Digite a URL que esta aba fixada deve apontar para:
zen-tabs-renamed = A aba foi renomeada com sucesso!
zen-background-tab-opened-toast = Nova aba em segundo plano aberta!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = A área de trabalho foi renomeada com sucesso!
zen-split-view-limit-toast = Não é possível adicionar mais painéis à visualização dividida!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> novamente para { $action }
zen-shortcut-blocked-toast-default-action = usar em { -brand-short-name }
zen-sidebar-drag-collapsed-toast = Barra lateral oculta! Use <span>{ $shortcut }</span> para trazer a barra lateral de volta.
zen-toggle-compact-mode-button = 
    .label = Modo Compacto
    .tooltiptext = Alternar Modo Compacto

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Saiba Mais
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
urlbar-search-mode-workspaces = Espaços
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = Pesquisar { $name }
zen-site-search-hint-key = Pressione Tab
zen-site-search-hint-key-or-space = Pressione Tab ou Espaço
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = Pesquisar { $name } por “{ $query }”
zen-site-data-settings = Configurações
zen-generic-manage = Gerenciar
zen-generic-more = Mais
zen-generic-next = Próximo
zen-essentials-promo-label = Adicionar aos Essenciais
zen-essentials-promo-sublabel = Mantenha suas abas favoritas a um clique de distância
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = Permitido
zen-site-data-setting-block = Bloqueado
zen-site-data-protections-enabled = Habilitado
zen-site-data-protections-disabled = Desabilitado
zen-site-data-security-info-extension = 
    .label = Extensão
zen-site-data-security-info-secure = 
    .label = Seguro
zen-site-data-security-info-not-secure = 
    .label = Não seguro
zen-site-data-manage-addons = 
    .label = Gerenciar Extensões
zen-site-data-get-addons = 
    .label = Adicionar Extensões
zen-site-data-site-settings = 
    .label = Todas as Configurações do Site
zen-site-data-header-share = 
    .tooltiptext = Compartilhar Esta Página
zen-site-data-header-boost = 
    .tooltiptext = Criar um Boost
zen-site-data-header-reader-mode = 
    .tooltiptext = Entrar no Modo Leitura
zen-site-data-header-screenshot = 
    .tooltiptext = Tirar Captura de Tela
zen-site-data-header-bookmark = 
    .tooltiptext = Marcar Esta Página
zen-browser-toolbar = 
    .aria-label = Barra de página
zen-browser-toolbar-url = 
    .tooltiptext = Editar endereço
zen-browser-toolbar-input = 
    .aria-label = Endereço
    .placeholder = Insira um endereço
zen-browser-toolbar-portrait = 
    .tooltiptext = Capturar em Modo Retrato
zen-browser-toolbar-screenshot = 
    .tooltiptext = Faça uma captura de tela
zen-browser-toolbar-capture = 
    .aria-label = Captura em retrato
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Fundo sólido
zen-browser-toolbar-capture-hue = 
    .aria-label = Cor de fundo
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Fundo da Área de Trabalho
zen-browser-toolbar-capture-copy = 
    .label = Capturar em Modo Retrato
zen-browser-toolbar-capture-copied-toast = Captura de tela copiada para a área de transferência!
zen-browser-toolbar-menu-copy-url = 
    .label = Copiar URL
    .accesskey = C
zen-browser-toolbar-menu-manage-extensions = 
    .label = Gerenciar Extensões...
    .accesskey = M
zen-browser-toolbar-menu-show-full-url = 
    .label = Exibir URL Completa
    .accesskey = S
zen-browser-toolbar-menu-hide-full-url = 
    .label = Ocultar URL Completa
    .accesskey = U
zen-browser-toolbar-console = 
    .tooltiptext = Abrir Console da Web
zen-browser-toolbar-network = 
    .tooltiptext = Abrir Painel de Rede
zen-browser-toolbar-inspector = 
    .tooltiptext = Abrir Inspetor
zen-browser-toolbar-site-info = 
    .tooltiptext = Informações do site
zen-browser-toolbar-rearrange = 
    .tooltiptext = Arraste para reorganizar
zen-browser-toolbar-layout = 
    .tooltiptext = Layout da visão dividida
zen-browser-toolbar-unsplit = 
    .tooltiptext = Fechar Aba
zen-urlbar-copy-url-button = 
    .tooltiptext = Copiar URL
zen-site-data-setting-site-protection = Proteção contra Rastreamento
zen-site-data-setting-developer-mode = Modo de Desenvolvedor

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Um novo lar para extensões, permissões e mais
zen-site-data-panel-feature-callout-subtitle = Clique no ícone para gerenciar configurações do site, visualizar informações de segurança, acessar extensões e realizar ações comuns.
zen-developer-mode-callout-title = O modo de desenvolvedor está ativado neste site
zen-developer-mode-callout-subtitle = Os sites locais obtêm esta barra de ferramentas. Você pode desativá-la para qualquer site no painel de informações do site.
zen-developer-mode-callout-disable = Desativar para este site
zen-developer-mode-callout-keep = Manter Ativado
zen-open-link-in-glance = 
    .label = Abrir Link no Glance
    .accesskey = G
zen-sidebar-notification-updated-heading = Atualização Completa!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = O que há de novo em { -brand-short-name }
zen-sidebar-notification-updated-tooltip = 
    .title = Ver Notas da Versão
zen-sidebar-notification-donate-label = Apoie { -brand-short-name }
zen-sidebar-notification-donate-tooltip = 
    .title = Doe para o projeto
zen-sidebar-notification-restart-safe-mode-label = Algo quebrou?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Reiniciar no Modo Seguro
zen-window-sync-migration-dialog-title = Mantenha Suas Janelas em Sincronia
zen-window-sync-migration-dialog-message = Zen agora sincroniza as janelas no mesmo dispositivo, assim as mudanças feitas em uma janela são refletidas para as outras instantaneamente.
zen-window-sync-migration-dialog-learn-more = Saiba Mais
zen-window-sync-migration-dialog-accept = Entendi
zen-appmenu-new-blank-window = 
    .label = Nova janela em branco
zen-appmenu-new-little-window = 
    .label = Nova Mini Janela
zen-little-window-open-in-space = Abrir em <b data-l10n-name="space">{ $space }</b>
zen-little-window-open-in-new-window = Abrir em { -brand-short-name }
zen-little-window-choose-space = 
    .tooltiptext = Escolha um Espaço
zen-little-window-title = Mini Zen
zen-little-window-intro-title = Aberto em <i data-l10n-name="name">Mini Zen</i>
zen-little-window-intro-description = Clique em "Abrir em" para mover esta página para uma janela completa, ou { $shortcut } para fechar
zen-little-window-shortcut-notice-title = 
    .value = Este atalho abre o Mini { -brand-short-name } a partir de qualquer aplicativo.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut } abre o Mini { -brand-short-name } a partir de qualquer aplicativo.
zen-little-window-shortcut-notice-description = 
    .value = Você pode desativá-lo aqui, ou mais tarde nas Configurações.
zen-little-window-shortcut-notice-turn-off = 
    .label = Desativar
zen-little-window-shortcut-notice-dismiss = 
    .label = Dispensar
zen-little-window-download-source = 
    .value = De { $host }
