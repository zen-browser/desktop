# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-settings-window-title = 
    .title = Configurações
zen-settings-window-restart-note = Terá efeito após reiniciar o { -brand-short-name }

## Sidebar

zen-settings-window-pane-general = Geral
zen-settings-window-pane-appearance = Aparência
zen-settings-window-pane-tabs = Abas
zen-settings-window-pane-integrations = Integrações
zen-settings-window-pane-containers = Contêineres
zen-settings-window-pane-links = Links
zen-settings-window-pane-search = Pesquisa
zen-settings-window-pane-language = Idioma
zen-settings-window-pane-shortcuts = Atalhos
zen-settings-window-pane-advanced = Avançado
zen-settings-window-filter = 
    .placeholder = Pesquisa
zen-settings-window-filter-results = Resultados da Pesquisa
zen-settings-window-filter-no-results = Nenhuma configuração corresponde a sua busca.
zen-settings-window-filter-more = Pesquisar em Mais Configurações
zen-settings-window-link-privacy = Privacidade e Segurança
zen-settings-window-link-passwords = Senhas e Preenchimento automático
zen-settings-window-link-permissions = Permissões
zen-settings-window-link-accessibility = Acessibilidade
zen-settings-window-link-mods = Mods
zen-settings-window-link-more = Mais Configurações
zen-settings-window-link-donate = Doar
zen-settings-window-link-about = Sobre { -brand-short-name }

## General

zen-settings-window-default-browser = { -brand-short-name } funciona melhor como seu navegador padrão
zen-settings-window-default-browser-button = Definir { -brand-short-name } como seu navegador padrão
zen-settings-window-startup-header = Inicializar
zen-settings-window-launch-on-login = Abrir o { -brand-short-name } automaticamente quando o seu computador iniciar
zen-settings-window-restore-session = Abrir janelas e abas anteriores
zen-settings-window-continue-where-left-off = Continuar de onde você parou
zen-settings-window-check-default-browser = Sempre verifique se { -brand-short-name } é o seu navegador padrão
zen-settings-window-downloads-header = Downloads
zen-settings-window-download-location = Local de download
zen-settings-window-download-location-other = 
    .label = Outros…
zen-settings-window-download-location-ask = 
    .label = Perguntar sempre
zen-settings-window-download-location-picker = Escolher pasta de download
zen-settings-window-updates-header = Atualizações
zen-settings-window-update-version = Versão { $version }
zen-settings-window-update-check = Procurar por atualizações...
zen-settings-window-update-history = Histórico de atualizações
zen-settings-window-update-history-button = Mostrar…

## Appearance

zen-settings-window-layout-header = Layout
zen-settings-window-layout = Layout da Barra Lateral
zen-settings-window-layout-single = Barra lateral única
zen-settings-window-layout-multiple = Múltiplas Barras
zen-settings-window-layout-collapsed = Barra Lateral colapsada
zen-settings-window-tabs-right = Mostrar abas na direita
zen-settings-window-newtab-button = Mostrar o botão de nova aba na lista de abas
zen-settings-window-newtab-button-top = Manter o botão de nova acima das abas
zen-settings-window-toolbar-tint = Pintar barras de ferramentas do painel com a cor da página
zen-settings-window-toolbar-tint-description = Na visão dividida, a barra de ferramentas de cada painel pega a cor da sua página.
zen-settings-window-backdrop-header = Janela
zen-settings-window-backdrop = Fundo da janela
zen-settings-window-backdrop-description = O material que o Windows desenha atrás das janelas do { -brand-short-name }
zen-settings-window-backdrop-mica = 
    .label = Mica
zen-settings-window-backdrop-mica-alt = 
    .label = Alt Mica
zen-settings-window-backdrop-acrylic = 
    .label = Acrílico

## Tabs

zen-settings-window-tabs-header = Funcionamento
zen-settings-window-tabs-links-in-tabs = Abrir links em abas ao invés de novas janelas
zen-settings-window-tabs-switch-to-new = Ao abrir links ou mídia em uma nova aba, alternar imediatamente para ela
zen-settings-window-tabs-app-links-next-to-active = Abrir links de apps próximo à sua aba ativa
zen-settings-window-tabs-recently-used-on-close = Ir para a aba usada mais recentemente ao fechar uma aba
zen-settings-window-tabs-close-on-back = Fechar uma aba quando voltar sem histórico
zen-settings-window-tabs-warn-on-close = Perguntar antes de fechar várias abas
zen-settings-window-tabs-warn-on-quit =
    { PLATFORM() ->
        [macos] Avisar antes de sair com ⌘Q
        [windows] Avisar antes de sair com Ctrl+Shift+Q
       *[other] Avisar antes de sair com Ctrl+Q
    }
zen-settings-window-ctrl-tab-header = Ctrl+Tab
zen-settings-window-tabs-ctrl-tab-recent = Alternar entre as abas na ordem usada recentemente
zen-settings-window-tabs-ctrl-tab-ignore-pending = Pular abas que não estão carregadas
zen-settings-window-tabs-ctrl-tab-ignore-essentials = Pular abas essenciais
zen-settings-window-pinned-header = Abas Fixadas
zen-settings-window-pinned-restore = Restaurar abas fixadas para sua URL original fixada na inicialização
zen-settings-window-pinned-separate-essentials = Manter os Essenciais separados para cada contêiner
zen-settings-window-integrations-description = Passe o mouse sobre uma aba fixada ou Essencial para ver o que há de novo nela, leia-a com a própria sessão. Nada é enviado em qualquer outro lugar.
zen-settings-window-integrations-enabled = Mostrar pré-visualizações dinâmicas ao passar o mouse sobre abas fixadas e essenciais
zen-settings-window-integrations-services-header = Serviços
zen-settings-window-integrations-calendar = Os eventos de hoje nas abas do Google Agenda
zen-settings-window-integrations-gmail = E-mail não lido nas abas do Gmail
zen-settings-window-integrations-notion = Páginas recentes nas abas do Notion
zen-settings-window-integrations-figma = Arquivos recentes nas abas do Figma
zen-settings-window-spaces-header = Espaços
zen-settings-window-spaces-sync-pinned-only = Sincronizar apenas abas fixadas entre janelas
zen-settings-window-spaces-force-container = Alternar para o espaço onde um contêiner é definido como padrão ao abrir abas de contêiner
zen-settings-window-spaces-hide-default-container = Ocultar o indicador de contêiner padrão de um espaço

## Containers

zen-settings-window-containers-description = Os contêineres mantêm cookies e logins separados. Arraste para reordená-los.
zen-settings-window-containers-add = Adicionar Contêiner...
zen-settings-window-containers-edit = 
    .title = Editar
zen-settings-window-containers-remove = 
    .title = Excluir
zen-settings-window-containers-remove-title = Remover este contêiner?
# Variables:
#   $count (Number): number of tabs that will be closed
zen-settings-window-containers-remove-body =
    { $count ->
        [one] Remover este contêiner fecha { $count } abas.
       *[other] Remover este contêiner fecha { $count } abas.
    }
zen-settings-window-containers-remove-confirm = Excluir
zen-settings-window-containers-remove-cancel = Cancelar

## Links

zen-settings-window-little-header = Mini { -brand-short-name }
zen-settings-window-little-description = Mini { -brand-short-name } é uma janela do { -brand-short-name } menor e mais simples, perfeita para links de outros aplicativos ou links temporários que você não quer na janela principal do { -brand-short-name }.
zen-settings-window-little-global-shortcut = Abra o Mini { -brand-short-name } com seu atalho a partir de qualquer app
# Variables:
#   $shortcut (String): the keyboard shortcut, e.g. ⌥⌘N
zen-settings-window-little-global-shortcut-key = Abra o Mini { -brand-short-name } com seu { $shortcut } a partir de qualquer app
zen-settings-window-little-external-links = Links de outros aplicativos abrem no Mini { -brand-short-name }
zen-settings-window-glance-header = Glance
zen-settings-window-glance-description = Glance abre um link em uma pré-visualização no topo da aba atual. É perfeito para pesquisas rápidas.
zen-settings-window-glance-trigger = Abra o Glance ao clicar em links com { $shortcut } mantido
zen-settings-window-glance-external-links = Abrir Glance quando clicar em links para outros sites
zen-settings-window-glance-external-links-note = Isto só afeta as abas Essenciais e fixadas
zen-settings-window-space-routing = Escolha onde links abrem dentro de { -brand-short-name }.
zen-settings-window-space-routing-button = Roteamento de Espaço...

## Search

zen-settings-window-search-engine = Mecanismo de pesquisa padrão
zen-settings-window-search-suggestions = Mostrar sugestões de pesquisa
zen-settings-window-search-suggestions-private = Mostrar sugestões de pesquisa em janelas privadas
zen-settings-window-site-search-key = Tecla que começa a pesquisar um site
zen-settings-window-site-search-key-description = Pressione após digitar um site ou sua palavra-chave na barra de endereço.
zen-settings-window-site-search-key-tab = 
    .label = Tab
zen-settings-window-site-search-key-tab-or-space = 
    .label = Tab ou Espaço
zen-settings-window-search-engines-header = Motores de Busca
zen-settings-window-search-engines-description = Digite a palavra-chave de um motor na barra de endereços para pesquisar com ele. Desligue um motor para ocultá-lo da pesquisa.
zen-settings-window-search-keyword = 
    .placeholder = Palavra-chave
    .aria-label = Palavra-chave
zen-settings-window-search-engine-remove = 
    .title = Excluir
zen-settings-window-search-add = Adicionar Mecanismo de Pesquisa…
zen-settings-window-search-restore = Restaurar Padrões

## Language

zen-settings-window-language = Idioma do { -brand-short-name }
zen-settings-window-language-note = Mudar isso poderia tornar mais fácil para sites rastrearem você.
zen-settings-window-language-more = 
    .label = Mais idiomas...
zen-settings-window-website-languages = Idiomas preferidos para sites
zen-settings-window-website-languages-button = Escolher…
zen-settings-window-translations-header = Traduções
zen-settings-window-translations-enabled = Traduzir páginas da web
zen-settings-window-translations-offer = Oferecer para traduzir páginas em outras línguas
zen-settings-window-translations-languages = Idiomas para sempre ou nunca serem traduzidos
zen-settings-window-translations-button = Configurações de Tradução...
zen-settings-window-spelling-header = Verificar ortografia
zen-settings-window-spellcheck = Verificar sua ortografia enquanto digita
zen-settings-window-dictionaries = Dicionários
zen-settings-window-dictionaries-download = Baixar Dicionários…

## Shortcuts

zen-settings-window-shortcuts-search = 
    .placeholder = Digite o nome de uma funcionalidade ou atalho
zen-settings-window-shortcuts-header = Atalhos do Teclado
zen-settings-window-shortcuts-description = Selecione um atalho, e em seguida, clique nas teclas para gravar novos. Pressione Delete para remover ou Escape para cancelar.
zen-settings-window-shortcuts-customized = Seus Atalhos
zen-settings-window-shortcuts-conflict = 
    .aria-label = Quando um site usa o mesmo atalho
zen-settings-window-shortcuts-conflict-both = 
    .label = Usar Ambos
zen-settings-window-shortcuts-conflict-zen = 
    .label = Preferir { -brand-short-name }
zen-settings-window-shortcuts-conflict-website = 
    .label = Preferir website
zen-settings-window-shortcuts-conflict-both-description = Pressione o atalho uma vez para usar o atalho do site. Pressione duas vezes para usar o atalho do { -brand-short-name }.
zen-settings-window-shortcuts-conflict-zen-description = Quando um site usa o mesmo atalho, o atalho do { -brand-short-name } sempre é executado.
zen-settings-window-shortcuts-conflict-website-description = Quando um site usa o mesmo atalho, o atalho do site sempre é executado.
zen-settings-window-shortcuts-conflict-reserved-description = { -brand-short-name } sempre executa este atalho, então os sites não podem assumí-lo.
zen-settings-window-shortcuts-reset-one = Redefinir Atalho para Padrão
zen-settings-window-shortcuts-more = •••
    .title = Mais
zen-settings-window-shortcuts-menu-remove = 
    .label = Remover Atalho
zen-settings-window-shortcuts-menu-reset-all = 
    .label = Redefinir Todos os Atalhos
zen-settings-window-shortcuts-menu-extensions = 
    .label = Atalhos de Extensão…
zen-settings-window-shortcuts-unassigned = ---
zen-settings-window-shortcuts-recording = Pressionar as teclas…
zen-settings-window-shortcuts-no-window = Abrir uma janela do { -brand-short-name } para ver e alterar seus atalhos.
zen-settings-window-shortcuts-no-results = Nenhum atalho corresponde à sua pesquisa.

## Sync

zen-settings-window-sync-signed-out = Leve { -brand-short-name } com você
zen-settings-window-sync-signed-out-description = Faça login para sincronizar seus espaços, favoritos, senhas e muito mais entre os dispositivos.
zen-settings-window-sync-sign-in = Iniciar Sessão…
zen-settings-window-sync-account-header = Conta
zen-settings-window-sync-manage-account = Gerenciar Conta
zen-settings-window-sync-not-verified = Esta conta precisa ser verificada
zen-settings-window-sync-login-failed = Entre novamente para continuar sincronizando
zen-settings-window-sync-sign-in-again = Entre novamente...
zen-settings-window-sync-header = Sincronizar
zen-settings-window-sync-settings = Configurações de Sincronização...
zen-settings-window-dialog-done = Pronto
zen-settings-window-dialog-close = 
    .title = Fechar
    .aria-label = Fechar
zen-settings-window-sync-off = A sincronização está desativada
zen-settings-window-sync-turn-on = Ativar sincronização…
zen-settings-window-sync-status = Status
zen-settings-window-sync-status-syncing = Sincronizando…
zen-settings-window-sync-status-never = Não está sincronizado ainda
zen-settings-window-sync-status-just-now = Atualizado agora mesmo
# Variables:
#   $date (Date): when the last sync finished
zen-settings-window-sync-status-date = Atualizado em { DATETIME($date, dateStyle: "medium", timeStyle: "short") }
zen-settings-window-sync-now = Sincronizar Agora
zen-settings-window-sync-engine-spaces = Espaços
zen-settings-window-sync-spaces-unpinned = Incluir abas não fixadas
zen-settings-window-sync-spaces-unpinned-description = Também sincronize as abas normais de cada espaço, não apenas suas abas fixadas e pastas.
zen-settings-window-sync-engine-bookmarks = Favoritos
zen-settings-window-sync-engine-history = Histórico
zen-settings-window-sync-engine-tabs = Abrir abas
zen-settings-window-sync-engine-passwords = Senhas
zen-settings-window-sync-engine-addons = Extensões
zen-settings-window-sync-engine-prefs = Configurações
zen-settings-window-sync-note = Os dados sincronizados são criptografados de ponta a ponta.
zen-settings-window-sync-connect-device = Conecte outro Dispositivo…
zen-settings-window-sync-sign-out = Encerrar Sessão…
zen-settings-window-sync-more = Mais Configurações de Sincronização…

## Advanced

zen-settings-window-browsing-header = Navegando
zen-settings-window-smooth-scroll = Usar rolagem suave
zen-settings-window-autoscroll = Usar auto-rolagem
zen-settings-window-caret-browsing = Sempre use as teclas do cursor para navegar nas páginas
zen-settings-window-find-as-you-type = Procurar texto quando você começar a digitar
zen-settings-window-media-header = Mídia
zen-settings-window-drm = Reproduzir conteúdo controlado por DRM
zen-settings-window-pip-toggle = Exibir controles de vídeo do picture-in-picture
zen-settings-window-pip-auto = Ativar picture-in-picture quando você sair de uma aba de vídeo
zen-settings-window-window-header = Janela
zen-settings-window-haptic-feedback = Retorno tátil ao reordenar as abas
zen-settings-window-drag-from-content = Arraste a janela a partir do topo da página
zen-settings-window-compact-flash-popup = Mostrar brevemente a barra de ferramentas ao alternar abas no modo compacto
zen-settings-window-performance-header = Desempenho
zen-settings-window-more-settings = Mais Configurações…
