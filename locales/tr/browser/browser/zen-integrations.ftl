# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## The panel that opens when a pinned tab with a live preview is hovered

zen-integrations-compose-events = 
    .title = Yeni etkinlik
zen-integrations-compose-messages = 
    .title = Yeni ileti
zen-integrations-compose-pages = 
    .title = Yeni sayfa
zen-integrations-compose-files = 
    .title = Yeni dosya
zen-integrations-settings = 
    .title = Seçenekler
zen-integrations-menu-refresh = 
    .label = Yenile
zen-integrations-menu-updated-now = 
    .label = Az önce güncellendi
# Variables:
#   $age (String): how long ago, for example "5 minutes ago"
zen-integrations-menu-updated = 
    .label = Son güncelleme: { $age }
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-menu-open = 
    .label = { $provider } uygulamasını aç
zen-integrations-menu-account = 
    .label = Hesap
zen-integrations-menu-feedback = 
    .label = Geri bildirim gönder…
zen-integrations-menu-meetings = 
    .label = Toplantıları bana hatırlat
zen-integrations-menu-disable-events = 
    .label = Takvim ön izlemelerini kapat
zen-integrations-menu-disable-messages = 
    .label = Gelen kutusu ön izlemelerini kapat
zen-integrations-menu-disable-pages = 
    .label = Sayfa ön izlemelerini kapat
zen-integrations-menu-disable-files = 
    .label = Dosya ön izlemelerini kapat
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-prompt-events = Bu sekmenin üzerine geldiğinizde yaklaşan { $provider } etkinliklerinizi görün.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-prompt-messages = Bu sekmenin üzerine geldiğinizde okunmamış { $provider } postalarınızı görün.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-prompt-pages = Bu sekmenin üzerine geldiğinizde son { $provider } sayfalarınızı görün.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-prompt-files = Bu sekmenin üzerine geldiğinizde son { $provider } dosyalarınızı görün.
zen-integrations-prompt-enable = 
    .label = Etkinleştir
zen-integrations-prompt-dismiss = 
    .label = Bir daha sorma
zen-integrations-loading = Yükleniyor…
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-sign-in-events = Etkinliklerinizi burada görmek için bu sekmede { $provider } hesabınıza giriş yapın.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-sign-in-messages = Postalarınızı burada görmek için bu sekmede { $provider } hesabınıza giriş yapın.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-sign-in-pages = Sayfalarınızı burada görmek için bu sekmede { $provider } hesabınızda oturum açın.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-sign-in-files = Dosyalarınızı burada görmek için bu sekmede { $provider } hesabınızda oturum açın.
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-open-button = 
    .label = { $provider } uygulamasını aç
# Variables:
#   $provider (String): the service, for example "Google Calendar"
zen-integrations-failed-events = { $provider } etkinlikleriniz okunamadı.
# Variables:
#   $provider (String): the service, for example "Gmail"
zen-integrations-failed-messages = { $provider } postalarınız okunamadı.
# Variables:
#   $provider (String): the service, for example "Notion"
zen-integrations-failed-pages = { $provider } sayfalarınız okunamadı.
# Variables:
#   $provider (String): the service, for example "Figma"
zen-integrations-failed-files = { $provider } dosyalarınız okunamadı.
zen-integrations-retry = 
    .label = Yeniden dene
zen-integrations-empty-messages = Okunmamış posta yok
zen-integrations-empty-pages = Son sayfa yok
zen-integrations-empty-files = Son dosya yok

## A pull request's state and checks

zen-integrations-pull-draft = Taslak
zen-integrations-pull-open = Aç
zen-integrations-pull-merged = Birleştirildi
zen-integrations-pull-closed = Kapatıldı
zen-integrations-mail-no-subject = (Konu yok)
# Variables:
#   $minutes (Number): minutes since the message arrived
zen-integrations-age-minutes = { $minutes } dk.
# Variables:
#   $hours (Number): hours since the message arrived
zen-integrations-age-hours = { $hours } sa.
# Variables:
#   $days (Number): days since the message arrived
zen-integrations-age-days = { $days } gün
zen-integrations-age-just-now = Az önce
# Variables:
#   $minutes (Number): minutes since the page was opened
zen-integrations-age-minutes-ago =
    { $minutes ->
        [one] { $minutes } dakika önce
       *[other] { $minutes } dakika önce
    }
# Variables:
#   $hours (Number): hours since the page was opened
zen-integrations-age-hours-ago =
    { $hours ->
        [one] { $hours } saat önce
       *[other] { $hours } saat önce
    }
# Variables:
#   $days (Number): days since the page was opened
zen-integrations-age-days-ago =
    { $days ->
        [one] { $days } gün önce
       *[other] { $days } gün önce
    }
zen-integrations-context-pill = 
    .label = Sonraki toplantıya kalan süreyi göster

## Under the title of a pinned tab

# Variables:
#   $title (String): the next event
#   $minutes (Number): minutes until it starts
zen-integrations-sublabel-in = { $minutes } dk. içinde { $title }
# Variables:
#   $title (String): the event under way
zen-integrations-sublabel-now = Şimdi: { $title }
# Variables:
#   $title (String): the next event
#   $time (String): when it starts, for example "3:30 PM"
zen-integrations-sublabel-at = Saat { $time } itibarıyla { $title }
# Variables:
#   $count (Number): unread messages in the inbox
zen-integrations-sublabel-unread =
    { $count ->
        [one] { $count } okunmamış
       *[other] { $count } okunmamış
    }

## The pill on an Essential for an event about to start or just started

# Variables:
#   $minutes (Number): minutes until the event starts
zen-integrations-pill-in = { $minutes } dk. içinde
# Variables:
#   $minutes (Number): minutes since the event started
zen-integrations-pill-ago = { $minutes } dk. önce
zen-integrations-pill-now = şimdi
# $title (String) - The meeting's name.
zen-integrations-join-meeting = 
    .label = { $title } toplantısına katıl
    .aria-label = Başlamak üzere olan { $title } görüntülü toplantısına katıl
zen-integrations-meeting-join = Katıl
    .title = Görüntülü toplantıya katıl
zen-integrations-meeting-dismiss = 
    .title = Kapat
    .aria-label = Bu toplantıyı kapat
