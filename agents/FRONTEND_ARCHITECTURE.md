# Frontend Architecture

## Kamera X Generative Art — Panduan Arsitektur Mobile App

Dokumen ini menjelaskan bagaimana kode frontend (iOS, lanjut Android) diorganisasi agar tetap rapi, scalable, dan mudah dikembangkan tim di masa depan.

---

## 1. Design Language Reference (Palet Warna)

Referensi visual yang disukai: shot Dribbble *"Social Alarm Clock — Wake-Up Habit App"* oleh Karina Bondarenko. Nuansa yang diambil: lavender lembut sebagai warna dasar, oranye hangat sebagai aksen "hidup/aktif", kartu gelap kontras untuk profil, dan tipografi bersih rounded sans-serif.

Palet ini dijadikan **base design token**, bukan warna filter itu sendiri (filter tetap didominasi hasil visual kamera). Warna ini dipakai untuk chrome UI: tombol, kartu info, status bar dalam-app, dsb.

| Token | Hex (perkiraan) | Penggunaan |
|---|---|---|
| `color.background.primary` | `#E9EAFB` | Background utama layar (lavender pucat) |
| `color.surface.card` | `#FFFFFF` | Kartu putih (mis. kalender, chart) |
| `color.accent.primary` | `#B4B6F0` | Tombol aktif, tab terpilih, elemen highlight lembut |
| `color.accent.warm` | `#F5A947` | Streak/achievement, elemen "progress" atau "on fire" |
| `color.surface.dark` | `#1B1B24` | Kartu kontras tinggi (profil, CTA penting) |
| `color.text.primary` | `#1B1B24` | Teks utama di atas background terang |
| `color.text.onDark` | `#FFFFFF` | Teks di atas surface gelap |
| `color.text.muted` | `#8A8AA3` | Label sekunder, placeholder |
| `color.border.subtle` | `#DADCF5` | Garis pemisah lembut antar elemen |

> Catatan: karena aplikasi ini berbasis kamera & filter artistik, hindari warna UI yang terlalu ramai — biarkan hasil filter (Basquiat, Kubisme, dll) yang jadi pusat perhatian. Palet lavender + oranye ini dipakai secukupnya di elemen kontrol saja (tombol, badge, tab bar), bukan menutupi preview kamera.

### Tipografi
- Font rounded sans-serif (mis. SF Rounded / Inter Rounded) untuk angka & label (streak, waktu) — senada dengan gaya di referensi.
- Font tegas/monospace untuk nama filter (Basquiat, Kubisme) agar terasa "editorial" dan kontras dengan kelembutan UI chrome.

### Komponen Visual Khas dari Referensi yang Diadaptasi
- **Streak/Progress Pill** (oranye, rounded) → dipakai untuk menampilkan "filter favorit minggu ini" atau "hari berturut-turut pakai app".
- **Kartu Profil Gelap Kontras** → dipakai di halaman Profil pengguna / halaman "Karya Saya".
- **Achievement Badges (pill kecil)** → dipakai untuk gamifikasi eksplorasi filter (mis. "Basquiat Explorer", "5 Filter Dicoba").
- **Bottom Tab Bar 3 Ikon Minimalis** (Home / History / Profile) → pola serupa dipakai untuk (Kamera / Galeri Karya / Profil).

---

## 2. State Management

**Rekomendasi:** React State Hooks (`useState`, `useEffect`, `useContext`) karena basis kode dibangun di atas **React + Vite**. Interaksi dengan perangkat keras native menggunakan **Capacitor Plugins** (seperti `@capacitor/camera` dan `@capacitor/filesystem`).

### State yang Perlu Dikelola

| State | Deskripsi | Sifat |
|---|---|---|
| `CameraPermissionState` | Status izin kamera: granted, denied, prompt | React State, disinkronkan ke Capacitor |
| `SelectedFilterState` | Filter yang sedang aktif (`filter_basquiat`, `filter_retro_film`, dll) | React State, disalurkan ke CameraView |
| `EffectParametersState` | Nilai parameter slider per filter aktif (kecepatan grain, intensitas, dll) | React State lokal/global |
| `GalleryImportState` | URL foto yang sedang diimpor (dari file input browser/Capacitor) | React State lokal |
| `CapturedWorksState` | Array karya yang berhasil dijepret (`CapturedWork[]`) | React State global di App.tsx |
| `UserProfileState` | Data profil pengguna, streak pemakaian, status premium | React State disimulasikan dari `localStorage` |

### Pola Arsitektur

```
App.tsx  (Root Component & Global State Provider)
   │
   ├──> CameraView.tsx  (Menangani video stream & visual rendering)
   │       └──> Canvas / WebGL Context (Efek filter shader prosedural)
   ├──> FilterLab.tsx   (Katalog filter & pembelian premium)
   ├──> ProfileView.tsx (Galeri karya lokal & daftar streak)
   └──> PaywallSheet.tsx (Modal pembayaran langganan premium)
```

Alur contoh — ganti filter:
1. User tap thumbnail filter di `FilterSelectorBar` di dalam `CameraView`.
2. `CameraView` memanggil callback parent (`handleSelectFilter`) untuk memperbarui `SelectedFilterState`.
3. Komponen `CameraView` mendeteksi perubahan filter aktif via hook `useEffect`, memuat parameter bawaan filter baru, dan memperbarui rendering pada canvas/HTML5 video filter style tanpa me-restart video stream.

> Prinsip penting: **stream kamera (HTML5 video stream) tidak boleh terputus atau restart setiap kali ganti filter.** Hanya target filter CSS/WebGL context yang di-swap, untuk menjamin transisi instan tanpa lag/flicker.

---

## 3. UI/UX Component Tree

```
App (Root & state holder)
├── DemoPanel (Simulator control HUD)
├── PaywallSheet (Subscription bottom sheet modal)
├── WorkDetailModal (Art details polarization overlay)
├── ToastBanner (Success message toasts)
└── PhoneFrameContainer (Simulated iOS/Android mockup shell)
    ├── AppTabNavigationHeader (Dynamic title & premium activation trigger)
    ├── ActiveScreenViewport (Screen contents switcher)
    │   ├── CameraView (Camera stream preview canvas, slider panel, shutter triggers)
    │   ├── FilterLab (Grid list catalog of filters, pricing tags)
    │   └── ProfileView (User profile cards, statistics, grid list of captured works)
    └── AppBottomTabBar (Floating tab buttons: Kamera, Katalog, Karya)
```

### Prinsip UI/UX
- **Preview kamera selalu jadi elemen dominan layar** — kontrol (slider, tab filter) transparan/mengambang di atasnya, tidak memotong area preview.
- **Filter Selector Bar** menggunakan thumbnail live-preview kecil (bukan ikon statis) agar pengguna tahu persis efek sebelum memilih — konsisten dengan prinsip WYSIWYG.
- **Kategori filter** dikelompokkan sesuai PRD: *The Gallery/Fine Art*, *The Materials*, *The Cinematic* — ditampilkan sebagai tab horizontal di atas Filter Selector Bar.

---

## 4. Asset Management

### Kategori Aset Besar

| Jenis Aset | Contoh | Strategi Penyimpanan |
|---|---|---|
| Texture Atlas (Mozaik Buku) | 1 file besar berisi ratusan sampul buku kecil | Format `.webp`/`.png` terkompresi, disimpan di `public/textures/book_mosaic/`, dimuat sekali via canvas image lookup saat filter dipilih |
| Overlay Image (Light Leak, Film Grain) | PNG transparan untuk efek film analog | `public/overlays/film/`, ukuran dijaga ≤ 1080p resolusi untuk menghemat memori GPU WebView |
| ONNX / TFJS Model (fase 2, style transfer) | `.onnx` / `.json` model terkuantisasi | `public/models/`, dimuat on-demand per filter via dynamic import / fetch, di-unload dari memori setelah pindah filter |
| Font Custom | Font rounded untuk UI chrome | `src/assets/fonts/` (dimuat via `@font-face` di `index.css`) |

### Prinsip Pengelolaan
1. **Lazy Loading per Filter** — Texture Atlas atau model AI hanya dimuat ke memori saat filter terkait dipilih pengguna, bukan saat aplikasi dibuka. Ini penting karena memori browser webview di perangkat mobile memiliki batasan ketat.
2. **Dynamic Imports & Web Workers** — Gunakan dynamic `import()` untuk library pemrosesan gambar yang berat (misalnya jika menggunakan JS-based filters) dan jalankan pemrosesan AI di dalam Web Worker agar UI tidak freeze.
3. **Kompresi Gambar Agresif** — Gunakan format WebP dengan kompresi tinggi untuk texture atlas, dan manfaatkan SVG untuk ikon-ikon antarmuka.
4. **Capacitor Asset Caching** — Manfaatkan Web Caching standard (Service Worker atau Cache Storage API) agar aset-aset filter tidak perlu diunduh berulang kali jika dipanggil secara dinamis dari remote config.

### Struktur Folder Aset

```
src/assets/
├── fonts/
│   └── Inter-Rounded.woff2
└── icons/                      # SVG icons
public/
├── textures/
│   └── book_mosaic/
│       ├── atlas_diffuse.webp
│       └── atlas_metadata.json
└── overlays/
    ├── film/
    │   ├── grain_35mm.webp
    │   └── lightleak_vhs.webp
    └── basquiat/
        └── scribble_texture.png
```
