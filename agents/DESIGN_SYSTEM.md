# Design System

## Kamera X Generative Art — Token Desain Lengkap untuk Konsistensi AI-Generated UI

> Dokumen ini melengkapi palet warna di `FRONTEND_ARCHITECTURE.md` §1 dengan token yang lebih granular (spacing, radius, tipografi, elevation, ukuran ikon), agar AI yang men-generate komponen UI baru menghasilkan tampilan yang konsisten tanpa menebak angka sendiri.

---

## 1. Warna (Referensi Lengkap dari FRONTEND_ARCHITECTURE.md §1)

| Token | Hex | Penggunaan |
|---|---|---|
| `color.background.primary` | `#E9EAFB` | Background utama layar |
| `color.surface.card` | `#FFFFFF` | Kartu putih |
| `color.accent.primary` | `#B4B6F0` | Tombol aktif, tab terpilih |
| `color.accent.warm` | `#F5A947` | Streak, achievement, progress |
| `color.surface.dark` | `#1B1B24` | Kartu kontras tinggi (profil) |
| `color.text.primary` | `#1B1B24` | Teks utama |
| `color.text.onDark` | `#FFFFFF` | Teks di atas surface gelap |
| `color.text.muted` | `#8A8AA3` | Label sekunder |
| `color.border.subtle` | `#DADCF5` | Garis pemisah |
| `color.status.error` | `#E5484D` | Pesan error, validasi gagal |
| `color.status.success` | `#3DB87A` | Konfirmasi berhasil (mis. "Tersimpan ke galeri") |
| `color.overlay.scrim` | `rgba(27, 27, 36, 0.6)` | Overlay gelap di atas preview kamera (mis. saat modal terbuka) |

---

## 2. Spacing Scale

Gunakan skala berbasis kelipatan 4px — konsisten dipakai di semua padding, margin, dan gap antar-elemen.

| Token | Nilai | Contoh Penggunaan |
|---|---|---|
| `spacing.xs` | 4px | Jarak antar ikon kecil dan label |
| `spacing.sm` | 8px | Padding internal badge/pill |
| `spacing.md` | 16px | Padding standar kartu, jarak antar elemen form |
| `spacing.lg` | 24px | Jarak antar section dalam satu layar |
| `spacing.xl` | 32px | Margin atas/bawah layar utama |
| `spacing.xxl` | 48px | Jarak sebelum/sesudah elemen hero (mis. CTA utama) |

---

## 3. Border Radius

| Token | Nilai | Contoh Penggunaan |
|---|---|---|
| `radius.sm` | 8px | Badge, chip filter kecil |
| `radius.md` | 16px | Kartu standar (stats card, achievement card) |
| `radius.lg` | 24px | Kartu besar (profile header card, streak card) |
| `radius.pill` | 999px (full round) | Tombol pill, tab selector, achievement badge |
| `radius.circle` | 50% | Avatar, tombol shutter kamera |

---

## 4. Tipografi

Font utama: **rounded sans-serif** (Inter Rounded atau system-rounded pada CSS web).

| Token | Ukuran | Weight | Penggunaan |
|---|---|---|---|
| `font.display` | 32px | Bold | Angka besar (mis. "12 days" di streak card) |
| `font.heading` | 22px | Semibold | Judul layar (mis. "Profile", "My Works") |
| `font.subheading` | 17px | Medium | Judul kartu/section |
| `font.body` | 15px | Regular | Teks paragraf, deskripsi filter |
| `font.label` | 13px | Medium | Label tombol, tab bar text |
| `font.caption` | 11px | Regular | Timestamp, metadata kecil |

**Font sekunder** untuk nama filter fine-art (Basquiat, Kubisme, dll): font tegas/monospace (mis. `JetBrains Mono` atau `Courier New`) khusus di **judul kategori filter** saja, agar terasa "editorial art" — tidak dipakai di UI chrome lain (lihat rasional di `FRONTEND_ARCHITECTURE.md` §1).

---

## 5. Elevation / Shadow

| Token | Nilai (CSS / Tailwind Shadow) | Penggunaan |
|---|---|---|
| `elevation.none` | tidak ada shadow | Elemen flat di background |
| `elevation.low` | `box-shadow: 0 2px 8px rgba(27, 27, 36, 0.08)` | Kartu di dalam list (stats card) |
| `elevation.medium` | `box-shadow: 0 4px 16px rgba(27, 27, 36, 0.12)` | Kartu mengambang di atas preview kamera (Filter Selector Bar) |
| `elevation.high` | `box-shadow: 0 8px 24px rgba(27, 27, 36, 0.16)` | Modal, bottom sheet (mis. paywall langganan) |

---

## 6. Ukuran Ikon

| Token | Nilai | Penggunaan |
|---|---|---|
| `icon.sm` | 16px | Ikon inline di teks/label |
| `icon.md` | 24px | Ikon tab bar, ikon tombol standar |
| `icon.lg` | 32px | Ikon achievement badge |
| `icon.xl` | 56px | Tombol shutter kamera (lingkaran utama) |

---

## 7. Komponen Standar & Spesifikasi

### 7.1 Tombol Shutter (Kamera)
- Diameter: `icon.xl` (56px) untuk ikon dalam, total tap area lingkaran luar 72px (memenuhi standar minimum touch target 48x48px Google Material Design / Web Accessibility Guidelines).
- Warna: `color.surface.card` (putih) dengan border `color.accent.primary`, tebal 3px.
- State pressed: scale 0.95 + haptic feedback (Capacitor Haptics API / `vibrate` API).

### 7.2 Filter Selector Chip (Thumbnail Live-Preview)
- Ukuran: 64×64px, `radius.md`.
- Jarak antar chip: `spacing.sm`.
- State terpilih: border 2px `color.accent.primary` + scale 1.05 dengan animasi spring.
- Label nama filter di bawah thumbnail: `font.caption`, `color.text.onDark` jika di atas preview kamera (butuh scrim tipis agar tetap terbaca).

### 7.3 Slider Intensitas Efek
- Track height: 4px, warna track kosong `color.border.subtle`, track terisi `color.accent.primary`.
- Thumb: lingkaran 20px, warna `color.surface.card` dengan shadow `elevation.low`.
- Label value ditampilkan di atas thumb saat drag aktif (mis. "0.65"), `font.caption`.

### 7.4 Kartu Achievement/Streak (mengikuti referensi Dribbble)
- Padding internal: `spacing.md`.
- Radius: `radius.lg`.
- Background gradient opsional untuk streak card: dari `color.accent.warm` ke variant lebih terang (`#F7C078`), sudut 135°.
- Ikon di kiri (`icon.lg`), angka besar di kanan (`font.display`).

### 7.5 Bottom Tab Bar
- Tinggi: 56px + safe area bottom inset.
- Background: `color.surface.card` dengan `elevation.medium` di atasnya (mengapung di atas konten).
- Ikon: `icon.md`, state aktif memakai `color.accent.primary`, state tidak aktif `color.text.muted`.

---

## 8. Motion / Animasi

| Token | Durasi | Easing | Penggunaan |
|---|---|---|---|
| `motion.fast` | 150ms | ease-out | Feedback tap tombol, toggle state |
| `motion.standard` | 250ms | ease-in-out | Transisi ganti tab, buka/tutup panel slider |
| `motion.slow` | 400ms | spring (damping 0.8) | Transisi ganti filter di preview kamera (agar terasa halus, bukan patah) |

**Prinsip khusus:** transisi ganti filter di preview kamera **tidak boleh menyebabkan flicker/hitam sesaat** — gunakan crossfade antara frame shader lama dan baru selama `motion.slow`, bukan cut langsung.

---

## 9. Aksesibilitas (Wajib Diperhatikan AI Saat Generate UI)

- Kontras teks minimum: rasio 4.5:1 untuk teks body (`color.text.primary` di atas `color.background.primary` sudah memenuhi ini — jangan turunkan opacity teks di bawah 90% tanpa cek ulang kontras).
- Semua tombol ikon tanpa label teks wajib punya `aria-label` (mis. tombol shutter → `aria-label="Ambil foto"`).
- Slider intensitas efek wajib mendukung screen readers (TalkBack/VoiceOver) dengan `aria-valuenow`, `aria-valuemin`, dan `aria-valuemax` yang merepresentasikan nilai persen saat ini.
- Dukung **responsive font size (rem/em)** untuk `font.body` dan `font.label` agar mengikuti skala ukuran font sistem Android — kecuali `font.display` di streak card yang boleh fixed size karena bagian dari elemen dekoratif.

---

## Instruksi untuk AI

Saat generate komponen UI baru, **selalu rujuk token di dokumen ini** (bukan nilai hardcode baru seperti `padding: 13px` atau warna hex acak). Jika suatu kebutuhan desain belum ada tokennya, tambahkan token baru ke dokumen ini dulu dengan penamaan konsisten (`kategori.nama`), baru pakai di kode.
