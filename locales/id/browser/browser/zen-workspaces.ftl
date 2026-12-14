# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

zen-panel-ui-workspaces-text = Ruang Kerja Lainnya
zen-panel-ui-spaces-label = 
    .label = Ruang
zen-panel-ui-workspaces-create = 
    .label = Buat Ruang
zen-panel-ui-folder-create = 
    .label = Buat Folder
zen-panel-ui-live-folder-create = 
    .label = Live Folder
zen-panel-ui-new-empty-split = 
    .label = Split Baru
zen-workspaces-panel-context-delete = 
    .label = Hapus Ruang
    .accesskey = D
zen-workspaces-panel-change-name = 
    .label = Ubah Nama
zen-workspaces-panel-change-icon = 
    .label = Ubah Ikon
zen-workspaces-panel-context-default-profile = 
    .label = Atur Profil
zen-workspaces-panel-unload = 
    .label = Lepaskan Ruang
zen-workspaces-panel-unload-others = 
    .label = Lepaskan Ruang Lainnya
zen-workspaces-change-theme = 
    .label = Edit Tema
zen-workspaces-panel-context-open = 
    .label = Buka Ruang Kerja
    .accesskey = O
zen-workspaces-panel-context-edit = 
    .label = Edit Ruang
    .accesskey = E
zen-bookmark-edit-panel-workspace-selector = 
    .value = Ruang
    .accesskey = W
zen-panel-ui-gradient-generator-algo-complementary = 
    .label = Komplementer
zen-panel-ui-gradient-generator-algo-splitComplementary = 
    .label = Pisahkan
zen-panel-ui-gradient-generator-algo-analogous = 
    .label = Analog
zen-panel-ui-gradient-generator-algo-triadic = 
    .label = Triadik
zen-panel-ui-gradient-generator-algo-floating = 
    .label = Melayang
zen-panel-ui-gradient-click-to-add = Klik untuk menambahkan warna
zen-panel-ui-gradient-generator-texture = 
    .tooltiptext = Click or swipe to change the texture style
zen-workspace-creation-name = 
    .placeholder = Nama Ruang
zen-move-tab-to-workspace-button = 
    .label = Pindahkan ke...
    .tooltiptext = Pindahkan semua tab di jendela ini ke sebuah Ruang
zen-workspaces-panel-context-manage = 
    .label = Manage Spaces…
zen-workspace-creation-profile = Profil
    .tooltiptext = Profil (Kontainer) digunakan untuk memisahkan cookie dan data situs antar Ruang.
zen-workspace-creation-header = Buat sebuah Ruang
zen-workspace-creation-label = Ruang digunakan untuk mengorganisasikan tab dan sesi Anda.
zen-workspace-default-profile = Default
zen-move-tab-profile = 
    .label = { $name } Profile
zen-move-tab-default-profile = 
    .label = Default Profile
zen-move-tab-pinned = 
    .label = Pinned
zen-move-tab-unpinned = 
    .label = Unpinned
zen-workspaces-delete-workspace-title = Hapus Ruang?
zen-workspaces-delete-workspace-body = Apakah Anda yakin ingin menghapus { $name }? Tindakan ini tidak bisa dibatalkan.
zen-workspaces-remote-delete-title = Delete Synced Space?
zen-workspaces-remote-delete-body = { $name } was deleted on another device. Delete it here too? Keeping it will restore it on your other devices.
# Note that the html tag MUST not be changed or removed, as it is used to better
# display the shortcut in the toast notification.
zen-workspaces-close-all-unpinned-tabs-toast = Tab Ditutup! Gunakan <span>{ $shortcut }</span> untuk membatalkan.
zen-workspaces-close-all-unpinned-tabs-title = 
    .label = Bersihkan
    .tooltiptext = Tutup semua tab yang tidak disematkan
zen-panel-ui-workspaces-change-forward = 
    .label = Ruang Selanjutnya
zen-panel-ui-workspaces-change-back = 
    .label = Ruang Sebelumnya

## Locking a space hides its tabs until the user verifies their identity with
## their computer's sign-in (Touch ID or password on macOS, Windows Hello or
## PIN on Windows).

zen-space-lock-menu = 
    .label = Lock Space
# Disabled menu item that explains what locking does. It sits at the top of the "Lock Space" submenu.
zen-space-lock-description = 
    .label = Hides this space until you confirm it’s you
zen-space-lock-toggle = 
    .label = Lock This Space
zen-space-lock-now = 
    .label = Lock Now
# Title of the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-caption = { -brand-full-name }
# This message is shown in the Windows authentication prompt when unlocking spaces.
zen-space-lock-os-auth-message-win = To unlock your locked spaces, enter your Windows sign-in details to confirm it’s you.
# This message is shown in the macOS authentication prompt when unlocking spaces.
# On macOS, only provide the reason that account verification is needed. Do not put a complete sentence here
# (the system adds “Zen is trying to…” before it).
zen-space-lock-os-auth-message-macosx = unlock your locked spaces
