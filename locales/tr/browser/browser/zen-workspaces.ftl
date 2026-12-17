# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Alanlar
zen-panel-ui-spaces-label = 
    .label = Alanlar
zen-panel-ui-workspaces-create = 
    .label = Alan oluştur
zen-panel-ui-folder-create = 
    .label = Klasör oluştur
zen-panel-ui-live-folder-create = 
    .label = Dinamik klasör
zen-panel-ui-new-empty-split = 
    .label = Yeni bölünmüş görünüm
zen-workspaces-panel-context-delete = 
    .label = Çalışma alanını sil
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Adı değiştir…
zen-workspaces-panel-change-icon = 
    .label = Simgeyi değiştir…
zen-workspaces-panel-context-default-profile = 
    .label = Profil ayarla
zen-workspaces-panel-unload = 
    .label = Alanı boşalt
zen-workspaces-panel-unload-others = 
    .label = Diğer tüm çalışma alanlarını uyut
zen-workspaces-change-theme = 
    .label = Temayı düzenle…
zen-workspaces-panel-context-open = 
    .label = Çalışma alanı aç
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Çalışma alanını düzenle
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Alanlar
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Tamamlayıcı
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Böl
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Benzer
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Üçlü
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Kayan
zen-panel-ui-gradient-click-to-add = Renk eklemek için tıkla
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Doku stilini değiştirmek için tıklayın veya kaydırın
zen-workspace-creation-name = 
    .placeholder = Alan adı
zen-move-tab-to-workspace-button = 
    .label = Şuraya taşı
    .tooltiptext = Bu penceredeki tüm sekmeleri bir Alana taşı
zen-workspaces-panel-context-manage = 
    .label = Çalışma alanlarını yönet…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profiller, alanlar arasındaki çerezleri ve site verilerini ayırmak için kullanılır.
zen-workspace-creation-header = Bir Alan Oluştur
zen-workspace-creation-label = Alanlar, sekme ve oturumlarınızı düzenlemek için kullanılır.
zen-workspace-default-profile = Varsayılan
zen-move-tab-profile = 
    .label = { $name } profili
zen-move-tab-default-profile = 
    .label = Varsayılan profil
zen-move-tab-pinned = 
    .label = Sabitlenmiş
zen-move-tab-unpinned = 
    .label = Sabitlenmemiş
zen-workspaces-delete-workspace-title = Alan Silinsin mi?
zen-workspaces-delete-workspace-body = { $name } ögesini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
zen-workspaces-remote-delete-title = Eşitlenmiş alan silinsin mi?
zen-workspaces-remote-delete-body = { $name } başka bir cihazda silindi. Buradan da silinsin mi? Saklarsanız diğer cihazlarınızda yeniden oluşturulur.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Sekmeler kapatıldı! Geri almak için <span>{ $shortcut }</span> tuşlarını kullan.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Temizle
    .tooltiptext = Sabitlenmemiş tüm sekmeleri kapat
zen-panel-ui-workspaces-change-forward = 
    .label = Sonraki alan
zen-panel-ui-workspaces-change-back = 
    .label = Önceki alan

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Alanı kilitle
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Siz olduğunuzu doğrulayana kadar bu alanı gizler
zen-space-lock-toggle = 
    .label = Bu alanı kilitle
zen-space-lock-now = 
    .label = Şimdi kilitle
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = Kilitli alanlarınızın kilidini açmak için siz olduğunuzu doğrulamak adına Windows oturum açma bilgilerinizi girin.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = Kilitli alanlarınızın kilidini açın

zen-wallpaper-title = Resim veya GIF seç
zen-wallpaper-choose =
    .label = { zen-wallpaper-title }
zen-wallpaper-remove =
    .label = Kaldır
