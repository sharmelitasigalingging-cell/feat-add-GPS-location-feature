# 👤 ProfileCard — Native Power App

Aplikasi kartu profil yang memakai fitur native HP: kamera, galeri, dan GPS,
lengkap dengan permission flow yang benar dan penanganan penolakan izin
yang graceful (tanpa crash).

## Fitur Native yang Dipakai
- 📸 Kamera (`expo-image-picker`)
- 🖼️ Galeri (`expo-image-picker`)
- 📍 GPS / Lokasi (`expo-location`)

## Daftar Fitur

### Level 1 — Core
- Permission flow: request izin → cek `status === 'granted'` → akses fitur
- Penolakan izin ditangani dengan `Alert`, tanpa crash
- Foto ditampilkan via `Image` dengan `width`/`height` benar
- Koordinat lokasi (latitude/longitude) ditampilkan di UI

### Level 2 (✅ tercapai 4 dari minimal 2)
- ✅ **Kamera + Galeri** — satu tombol "Ubah Foto" memunculkan pilihan sumber
- ✅ **Persistensi** — foto/nama/lokasi disimpan ke `AsyncStorage`, dimuat ulang saat app dibuka
- ✅ **Buka di Maps** — tombol yang membuka koordinat lewat `Linking` ke Google Maps
- ✅ **Tombol Settings** — saat izin ditolak, ada tombol "Buka Pengaturan" via `Linking.openSettings()`

### Level 3 — Bonus
- 🔴 Reverse geocoding — koordinat diubah jadi nama tempat (`Location.reverseGeocodeAsync`)
- 🔴 `app.json` lengkap — usage description untuk kamera, galeri, dan lokasi (iOS & Android)
- 🔴 Hapus foto — tombol reset foto profil ke placeholder

## Tech Stack
- React Native (Expo, blank template)
- expo-image-picker
- expo-location
- @react-native-async-storage/async-storage

## Cara Menjalankan

```bash
npx create-expo-app@latest profile-card --template blank
cd profile-card
npx expo install expo-image-picker expo-location @react-native-async-storage/async-storage
```

Ganti isi `App.js` dan `app.json` dengan file di repo ini, lalu:

```bash
npx expo start
```

Scan QR code dengan aplikasi **Expo Go** di HP fisik (pastikan GPS/Lokasi aktif di HP).

## Link Expo Snack
https://snack.expo.dev/@arin_its06/tugas13
## Screenshot
> Tempel minimal 3 screenshot di sini:
> <img width="738" height="1600" alt="WhatsApp Image 2026-07-13 at 21 16 33 (1)" src="https://github.com/user-attachments/assets/c0367649-1d1e-4bd2-8558-1049c775aeaa" />

> <img width="738" height="1600" alt="WhatsApp Image 2026-07-13 at 21 16 33" src="https://github.com/user-attachments/assets/c7f4ad1b-47d8-49a3-a352-c28624c1b5af" />
<img width="738" height="1600" alt="WhatsApp Image 2026-07-13 at 21 16 33 (2)" src="https://github.com/user-attachments/assets/0d25f05a-1761-4d8d-847e-aa7e399611e9" />

> 1. Hasil foto profil
> 2. Koordinat lokasi tampil
> 3. Dialog izin / penanganan penolakan izin
