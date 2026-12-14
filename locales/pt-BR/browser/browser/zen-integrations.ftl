# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Novo evento
zen-integrations-compose-messages = 
    .title = Nova mensagem
zen-integrations-compose-pages = 
    .title = Nova página
zen-integrations-compose-files = 
    .title = Novo arquivo
zen-integrations-settings = 
    .title = Opções
zen-integrations-menu-refresh = 
    .label = Atualizar
zen-integrations-menu-updated-now = 
    .label = Atualizado agora mesmo
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Última atualização à { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = Abrir { $provider }
zen-integrations-menu-account = 
    .label = Conta
zen-integrations-menu-feedback = 
    .label = Enviar Sugestão...
zen-integrations-menu-meetings = 
    .label = Lembre-me das Reuniões
zen-integrations-menu-disable-events = 
    .label = Desativar Pré-visualizações do Calendário
zen-integrations-menu-disable-messages = 
    .label = Desativar pré-visualização da Caixa de Entrada
zen-integrations-menu-disable-pages = 
    .label = Desativar Pré-visualização de Páginas
zen-integrations-menu-disable-files = 
    .label = Desativar Pré-visualização de Arquivos
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Veja seus próximos eventos de { $provider } ao passar o mouse nesta aba.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Veja seu e-mail não lido de { $provider } ao passar o mouse nesta aba.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Veja suas próximas páginas do { $provider } ao passar o mouse nesta aba.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Veja os seus arquivos recentes do { $provider } ao passar o mouse nesta aba.
zen-integrations-prompt-enable = 
    .label = Ativar
zen-integrations-prompt-dismiss = 
    .label = Não perguntar novamente
zen-integrations-loading = Carregando…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Entre em { $provider } nesta aba para ver seus eventos aqui.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Entre em { $provider } nesta aba para ver seu e-mail aqui.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Entre em { $provider } nesta aba para ver suas páginas aqui.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Entre em { $provider } nesta aba para ver seus arquivos aqui.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = Abrir { $provider }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = Não foi possível ler seus eventos do { $provider }.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = Não foi possível ler seu e-mail do { $provider }.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = Não foi possível ler suas páginas do { $provider }.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = Não foi possível ler seus arquivos do { $provider}.
zen-integrations-retry = 
    .label = Tentar novamente
zen-integrations-empty-messages = Nenhum e-mail não lido
zen-integrations-empty-pages = Nenhuma página recente
zen-integrations-empty-files = Nenhum arquivo recente

## A pull request's state and checks

zen-integrations-pull-draft = Rascunho
zen-integrations-pull-open = Abrir
zen-integrations-pull-merged = Combinado
zen-integrations-pull-closed = Fechado
zen-integrations-mail-no-subject = (Sem assunto)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes }m
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours }h
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days }d
zen-integrations-age-just-now = Agora mesmo
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } minuto atrás
       *[other] { $minutes } minutos atrás
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } hora atrás
       *[other] { $hours } horas atrás
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } dia atrás
       *[other] { $days } dias atrás
    }
zen-integrations-context-pill = 
    .label = Mostrar hora para a próxima reunião

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $title } em { $minutes }m
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = { $title } agora
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = { $title } em { $time}
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } não lida
       *[other] { $count } não lidas
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = em { $minutes }m
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes }m atrás
zen-integrations-pill-now = agora
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = Juntar-se a { $title}
    .aria-label = Juntar-se a { $title }, a videoconferência prestes a começar
zen-integrations-meeting-join = Juntar-se
    .title = Junte-se à videoconferência
zen-integrations-meeting-dismiss = 
    .title = Dispensar
    .aria-label = Dispensar esta reunião
