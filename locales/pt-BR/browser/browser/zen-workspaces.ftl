# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Espaços
zen-panel-ui-spaces-label = 
    .label = Espaços
zen-panel-ui-workspaces-create = 
    .label = Criar Espaço
zen-panel-ui-folder-create = 
    .label = Criar Pasta
zen-panel-ui-live-folder-create = 
    .label = Pasta Dinâmica
zen-panel-ui-new-empty-split = 
    .label = Nova Divisão
zen-workspaces-panel-context-delete = 
    .label = Excluir Espaço
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Alterar Nome
zen-workspaces-panel-change-icon = 
    .label = Alterar Ícone
zen-workspaces-panel-context-default-profile = 
    .label = Definir Perfil
zen-workspaces-panel-unload = 
    .label = Descarregar Espaço
zen-workspaces-panel-unload-others = 
    .label = Descarregar Todos os Outros Espaços
zen-workspaces-change-theme = 
    .label = Editar Tema
zen-workspaces-panel-context-open = 
    .label = Abrir Área de Trabalho
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Editar Espaço
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Espaços
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Complementar
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Dividida
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Análogas
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triádica
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Flutuante
zen-panel-ui-gradient-click-to-add = Clique para adicionar uma cor
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Clique ou deslize para mudar o estilo da textura
zen-workspace-creation-name = 
    .placeholder = Nome do Espaço
zen-move-tab-to-workspace-button = 
    .label = Mover Para...
    .tooltiptext = Move todas as guias nesta janela para um Espaço
zen-workspaces-panel-context-manage = 
    .label = Gerenciar Espaços...
zen-workspace-creation-profile = Perfil
    .tooltiptext = Perfis são usados para separar cookies e dados de sites entre os espaços.
zen-workspace-creation-header = Crie um Espaço
zen-workspace-creation-label = Espaços são usados para organizar suas guias e sessões.
zen-workspace-default-profile = Padrão
zen-move-tab-profile = 
    .label = { $name } Perfil
zen-move-tab-default-profile = 
    .label = Perfil Padrão
zen-move-tab-pinned = 
    .label = Fixado
zen-move-tab-unpinned = 
    .label = Desafixado
zen-workspaces-delete-workspace-title = Excluir Espaço?
zen-workspaces-delete-workspace-body = Tem certeza que deseja excluir { $name }? Esta ação não pode ser desfeita.
zen-workspaces-remote-delete-title = Excluir Espaço Sincronizado?
zen-workspaces-remote-delete-body = { $name } foi excluído em outro dispositivo. Excluir aqui também? Mantê-lo restaurará em seus outros dispositivos.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Abas Fechadas! Use <span>{ $shortcut }</span> para desfazer.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Limpar
    .tooltiptext = Fechar todas as abas não fixadas
zen-panel-ui-workspaces-change-forward = 
    .label = Próximo Espaço
zen-panel-ui-workspaces-change-back = 
    .label = Espaço Anterior

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Bloquear Espaço
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Oculta este espaço até você confirmar que é você
zen-space-lock-toggle = 
    .label = Bloquear este espaço
zen-space-lock-now = 
    .label = Bloquear Agora
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Para desbloquear seus espaços bloqueados, digite seus detalhes de login do Windows para confirmar que é você.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = desbloquear seus espaços bloqueados
