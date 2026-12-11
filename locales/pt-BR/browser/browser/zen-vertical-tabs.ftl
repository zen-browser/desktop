# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-toolbar-context-tabs-right = 
    .label = Abas à direita
    .accesskey = R
zen-toolbar-context-compact-mode = 
    .label = Modo compacto
zen-toolbar-context-compact-mode-enable = 
    .label = Ativar modo compacto
    .accesskey = D
zen-toolbar-context-compact-mode-just-tabs = 
    .label = Ocultar barra lateral
zen-toolbar-context-compact-mode-just-toolbar = 
    .label = Ocultar barra de ferramentas
zen-toolbar-context-compact-mode-hide-both = 
    .label = Esconder os dois
    .accesskey = A
zen-toolbar-context-move-to-folder = 
    .label = Mover para Pasta...
    .accesskey = M
zen-toolbar-context-new-folder = 
    .label = Nova Pasta
    .accesskey = N
zen-tabs-newtab-paste-and-search = 
    .label = Colar e Pesquisar
zen-scroll-to-selected-tab = 
    .tooltiptext = Rolar até a aba selecionada
    .aria-label = Rolar até a aba selecionada
zen-scroll-to-selected-tab-label = 
    .value = Scroll to tab
sidebar-zen-expand = 
    .label = Expandir barra lateral
sidebar-zen-create-new = 
    .label = Criar Novo...
tabbrowser-unload-tab-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Suspender e alternar para a aba
           *[other] Suspender { $tabCount } abas e alternar para a primeira
        }
tabbrowser-reset-pin-button = 
    .tooltiptext =
        { $tabCount ->
            [one] Redefinir e fixar aba
           *[other] Redefinir e fixar { $tabCount } abas
        }
zen-tab-sublabel =
    { $tabSubtitle ->
        [zen-default-pinned] Voltar para url fixada
        [zen-default-pinned-cmd] Separar da aba fixada
       *[other] { $tabSubtitle }
    }
