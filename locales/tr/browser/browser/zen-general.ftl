# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-current-profile-text = mevcut profil
unified-extensions-description = Uzantılar { -brand-short-name }'e daha fazla ek işlevsellik kazandırmak için kullanılır.
tab-context-zen-reset-pinned-tab = 
    .label =
        { $isEssential ->
            [true] Temel sekmeyi sıfırla
           *[false] Sabitlenmiş sekmeyi sıfırla
        }
    .accesskey = R
tab-context-zen-move-to-essentials = 
    .label = Temel sekmeler
    .accesskey = T
tab-context-zen-add-essential-badge = { $num } / { $max }
tab-context-zen-remove-essential = 
    .label = Temel sekmelerden kaldır
    .accesskey = R
tab-context-zen-edit-pinned-page = 
    .label =
        { $isEssential ->
            [true] Temel sekme adresini düzenle
           *[false] Sabitlenmiş sekme adresini düzenle
        }
    .accesskey = S
tab-context-zen-replace-pinned-url-with-current = 
    .label = Mevcut adresle değiştir
    .accesskey = M
tab-context-zen-edit-pinned-url = 
    .label = Düzenle…
    .accesskey = D
tab-context-zen-pinned-url-description = 
    .label =
        { $isEssential ->
            [true] Temel sekmeyi sıfırlamak onu bu sayfaya döndürür.
           *[false] Sekmeyi sıfırlamak onu bu sayfaya döndürür.
        }
tab-context-zen-edit-title = 
    .label = Etiketi değiştir…
tab-context-zen-edit-icon = 
    .label = Simgeyi değiştir…
zen-themes-corrupted = { -brand-short-name } adlı modun dosyaları hatalı. Varsayılan temaya sıfırlandılar.
# note: Do not translate the "<br/>" tags in the following string
zen-new-urlbar-notification =
    Yeni adres çubuğu etkinleştirildi ve yeni sekme sayfalarına olan ihtiyaç ortadan kalktı.<br/><br/>
    Yeni adres çubuğunu çalışırken görmek için yeni bir sekme açmayı dene!
zen-disable = Devre dışı bırak
pictureinpicture-minimize-btn = 
    .aria-label = Küçült
    .tooltip = Küçült
zen-panel-ui-gradient-generator-custom-color = Özel renk
zen-copy-urls-confirmation =
    { $count ->
        [1] Geçerli URL kopyalandı!
       *[other] { $count } URL kopyalandı!
    }
zen-copy-urls-as-markdown-confirmation =
    { $count ->
        [1] Geçerli URL Markdown olarak kopyalandı!
       *[other] { $count } URL Markdown olarak kopyalandı!
    }
zen-general-cancel-label = 
    .label = İptal
zen-general-confirm = 
    .label = Onayla
zen-pinned-tab-replaced = Sabitlenmiş sekmenin URL’si, mevcut URL ile değiştirildi!
zen-pinned-tab-url-edited = Sabitlenmiş sekme adresi güncellendi!
zen-pinned-tab-url-invalid = Bu geçerli bir adres gibi görünmüyor.
zen-pinned-tab-edit-url-title = Sabitlenmiş sekme adresini düzenle
zen-pinned-tab-edit-url-label = Bu sabitlenmiş sekmenin yönlendirileceği adresi girin:
zen-tabs-renamed = Sekme başarıyla yeniden adlandırıldı!
zen-background-tab-opened-toast = Yeni arka plan sekmesi açıldı!
zen-zoom-changed-toast = { NUMBER($percentage, style: "percent") }
zen-workspace-renamed-toast = Çalışma alanı başarıyla yeniden adlandırıldı!
zen-split-view-limit-toast = Bölünmüş görünüme daha fazla panel eklenemiyor!
zen-shortcut-blocked-toast = <span>{ $shortcut }</span> tekrar basarak {$action }
zen-shortcut-blocked-toast-default-action = { -brand-short-name } içinde kullan
zen-sidebar-drag-collapsed-toast = Kenar çubuğu gizlendi! Kenar çubuğunu yeniden açmak için <span>{ $shortcut }</span> tuşunu kullanın.
zen-toggle-compact-mode-button = 
    .label = Kompakt mod
    .tooltiptext = Kompakt modu aç/kapat

# note: Do not translate the "<br/>" tags in the following string

zen-learn-more-text = Daha fazla bilgi
zen-close-label = Kapat
zen-singletoolbar-urlbar-placeholder-with-name = 
    .placeholder = Ara...
zen-icons-picker-emoji = 
    .label = Emojiler
zen-icons-picker-svg = 
    .label = Simgeler
zen-emojis-picker-search = 
    .placeholder = Emojilerde ara
urlbar-search-mode-zen_actions = Eylemler
urlbar-search-mode-workspaces = Alanlar
# Shown at the end of the address bar, next to the name of the key that starts
# a search on the website.
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
zen-site-search-hint = { $name } içinde ara
zen-site-search-hint-key = Tab tuşuna bas
zen-site-search-hint-key-or-space = Tab veya boşluk tuşuna bas
# Variables:
#   $name (String) - The name of the website, e.g. "YouTube".
#   $query (String) - What the user typed.
zen-site-search-result = { $name } içinde “{ $query }” araması yap
zen-site-data-settings = Ayarlar
zen-generic-manage = Yönet
zen-generic-more = Daha
zen-generic-next = Sonraki
zen-essentials-promo-label = Temel sekmelere ekle
zen-essentials-promo-sublabel = Favori sekmelerinize tek tıkla erişin
# These labels will be used for the site data panel settings
zen-site-data-setting-allow = İzin verildi
zen-site-data-setting-block = Engellendi
zen-site-data-protections-enabled = Etkinleştirildi
zen-site-data-protections-disabled = Devre dışı bırakıldı
zen-site-data-security-info-extension = 
    .label = Uzantı
zen-site-data-security-info-secure = 
    .label = Güvenli
zen-site-data-security-info-not-secure = 
    .label = Güvenli değil
zen-site-data-manage-addons = 
    .label = Uzantıları yönet
zen-site-data-get-addons = 
    .label = Uzantı ekle
zen-site-data-site-settings = 
    .label = Tüm site ayarları
zen-site-data-header-share = 
    .tooltiptext = Bu sayfayı paylaş
zen-site-data-header-boost = 
    .tooltiptext = Bir Boost oluştur
zen-site-data-header-reader-mode = 
    .tooltiptext = Okuyucu moduna gir
zen-site-data-header-screenshot = 
    .tooltiptext = Ekran görüntüsü al
zen-site-data-header-bookmark = 
    .tooltiptext = Bu sayfayı yer imlerine ekle
zen-browser-toolbar = 
    .aria-label = Sayfa araç çubuğu
zen-browser-toolbar-url = 
    .tooltiptext = Adresi düzenle
zen-browser-toolbar-input = 
    .aria-label = Adres
    .placeholder = Bir adres girin
zen-browser-toolbar-portrait = 
    .tooltiptext = Dikey modda yakala
zen-browser-toolbar-screenshot = 
    .tooltiptext = Ekran görüntüsü al
zen-browser-toolbar-capture = 
    .aria-label = Dikey yakalama
zen-browser-toolbar-capture-plain = 
    .tooltiptext = Düz arka plan
zen-browser-toolbar-capture-hue = 
    .aria-label = Arka plan rengi
zen-browser-toolbar-capture-desktop = 
    .tooltiptext = Masaüstü arka planı
zen-browser-toolbar-capture-copy = 
    .label = Dikey modda yakala
zen-browser-toolbar-capture-copied-toast = Ekran görüntüsü panoya kopyalandı!
zen-browser-toolbar-menu-copy-url = 
    .label = URL'yi kopyala
    .accesskey = K
zen-browser-toolbar-menu-manage-extensions = 
    .label = Eklentileri yönet…
    .accesskey = Y
zen-browser-toolbar-menu-show-full-url = 
    .label = Tam URL'yi göster
    .accesskey = G
zen-browser-toolbar-menu-hide-full-url = 
    .label = Tam URL'yi gizle
    .accesskey = T
zen-browser-toolbar-console = 
    .tooltiptext = Web Konsolunu aç
zen-browser-toolbar-network = 
    .tooltiptext = Ağ panelini aç
zen-browser-toolbar-inspector = 
    .tooltiptext = İnceleyiciyi aç
zen-browser-toolbar-site-info = 
    .tooltiptext = Site bilgileri
zen-browser-toolbar-rearrange = 
    .tooltiptext = Yeniden düzenlemek için sürükleyin
zen-browser-toolbar-layout = 
    .tooltiptext = Bölünmüş görünüm düzeni
zen-browser-toolbar-unsplit = 
    .tooltiptext = Sekmeyi kapat
zen-urlbar-copy-url-button = 
    .tooltiptext = URL'yi kopyala
zen-site-data-setting-site-protection = İzleme koruması
zen-site-data-setting-developer-mode = Geliştirici modu

# Section: Feature callouts

zen-site-data-panel-feature-callout-title = Eklentiler, izinler ve daha fazlası için yeni bir alan
zen-site-data-panel-feature-callout-subtitle = Site ayarlarını yönetmek, güvenlik bilgilerini görüntülemek, uzantılara erişmek ve yaygın işlemleri gerçekleştirmek için simgeye tıklayın.
zen-developer-mode-callout-title = Bu site için Geliştirici Modu açık
zen-developer-mode-callout-subtitle = Yerel siteler bu araç çubuğunu alır. İstediğiniz site için bunu site bilgi panelinden kapatabilirsiniz.
zen-developer-mode-callout-disable = Bu site için kapat
zen-developer-mode-callout-keep = Açık tut
zen-open-link-in-glance = 
    .label = Bağlantıyı hızlı görünümde aç
    .accesskey = G
zen-sidebar-notification-updated-heading = Güncelleme tamamlandı!

# See ZenSidebarNotification.mjs to see how these would be used

zen-sidebar-notification-updated-label = { -brand-short-name }'de neler yeni
zen-sidebar-notification-updated-tooltip = 
    .title = Sürüm Notlarını Görüntüle
zen-sidebar-notification-donate-label = { -brand-short-name } uygulamasını destekle
zen-sidebar-notification-donate-tooltip = 
    .title = Projeye bağış yap
zen-sidebar-notification-restart-safe-mode-label = Bir sorun mu oluştu?
zen-sidebar-notification-restart-safe-mode-tooltip = 
    .title = Güvenli Modda Yeniden Başlat
zen-window-sync-migration-dialog-title = Pencerelerinizi Senkronize Tutun
zen-window-sync-migration-dialog-message = Zen artık aynı cihazdaki pencereleri senkronize ediyor; böylece bir pencerede yapılan değişiklikler anında diğer pencerelere yansıyor.
zen-window-sync-migration-dialog-learn-more = Daha fazla bilgi
zen-window-sync-migration-dialog-accept = Anladım
zen-appmenu-new-blank-window = 
    .label = Yeni boş pencere
zen-appmenu-new-little-window = 
    .label = Yeni küçük pencere
zen-little-window-open-in-space = <b data-l10n-name="space">{ $space }</b> içinde aç
zen-little-window-open-in-new-window = { -brand-short-name } içinde aç
zen-little-window-choose-space = 
    .tooltiptext = Bir alan seçin
zen-little-window-title = Küçük Zen
zen-little-window-intro-title = <i data-l10n-name="name">Küçük Zen</i> içinde açıldı
zen-little-window-intro-description = Bu sayfayı tam pencereye taşımak için sol üstteki “...içinde aç” sekmesine tıklayın veya kapatmak için { $shortcut } tuşlarına basın
zen-little-window-shortcut-notice-title = 
    .value = Bu kısayol, herhangi bir uygulamadan Küçük { -brand-short-name } penceresini açar.
zen-little-window-shortcut-notice-title-key = 
    .value = { $shortcut }, herhangi bir uygulamadan Küçük { -brand-short-name } penceresini açar.
zen-little-window-shortcut-notice-description = 
    .value = Buradan ya da daha sonra Ayarlar'dan kapatabilirsiniz.
zen-little-window-shortcut-notice-turn-off = 
    .label = Kapat
zen-little-window-shortcut-notice-dismiss = 
    .label = Bir daha gösterme
zen-little-window-download-source = 
    .value = { $host } kaynağından
