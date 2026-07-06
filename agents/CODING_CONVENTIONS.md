# Coding Conventions

## Kamera X Generative Art — Standar Penulisan Kode untuk Konsistensi AI (TypeScript & React)

> Dokumen ini memastikan kode TypeScript & React yang di-generate AI di sesi berbeda tetap konsisten, rapi, dan mengikuti kaidah pemrograman web modern.

---

## 1. Penamaan File & Folder

| Jenis | Konvensi | Contoh |
|---|---|---|
| Komponen UI React | PascalCase, berkas `.tsx` | `CameraView.tsx`, `ProfileView.tsx` |
| Fungsi helper / Service | camelCase atau kebab-case, berkas `.ts` | `data.ts`, `types.ts`, `canvasHelper.ts` |
| Style Sheets | kebab-case, berkas `.css` | `index.css` |
| Konfigurasi | kebab-case / camelCase | `vite.config.ts`, `capacitor.config.ts` |
| Folder fitur / komponen | camelCase atau kebab-case | `src/components/`, `src/assets/` |

---

## 2. Penamaan Variabel & Fungsi

- **Variabel & fungsi**: `camelCase`, deskriptif, hindari singkatan ambigu.
  - Baik: `selectedFilterId`, `isProcessingAI`, `handleSelectFilter()`
  - Hindari: `selFilt`, `flag1`, `doStuff()`
- **Boolean**: awali dengan `is`, `has`, `should`, `can`.
  - Contoh: `isPremium`, `hasPermission`, `shouldShowPaywall`
- **Konstanta**: `UPPER_SNAKE_CASE` untuk nilai global konstan.
  - Contoh: `INITIAL_FILTERS`, `MOCK_SCENES`
- **ID string** (filter ID, achievement ID, error code): `snake_case`, karena ini juga dipakai lintas platform (API, JSON) — lihat `DATA_MODELS.md` untuk daftar ID yang sudah ada. **Jangan buat format ID baru yang beda gaya.**

---

## 3. Struktur Arsitektur (Wajib Diikuti)

Mengikuti pola **Component & Callback / Service Pattern**:

```
App.tsx (Root State Holder)
   ├── View Components (UI rendering & bindings)
   └── Helper / Service Modules (Murni modul logis TS, API access, localStorage)
```

**Aturan tegas:**
- Letakkan state global (seperti status premium, daftar karya hasil jepretan) di `App.tsx` atau React Context.
- View component yang menerima props parameter harus ditipe dengan interface TypeScript secara eksplisit (gunakan `interface Props` atau tipe props bawaan).
- Pisahkan mock data atau inisialisasi static ke berkas `data.ts` agar berkas logika komponen tidak terlalu padat.

---

## 4. Error Handling

- Gunakan blok `try/catch` untuk async-await operations (seperti pengambilan kamera atau panggilan API backend).
- Definisikan tipe/interface Error secara terpadu (lihat `DATA_MODELS.md` §4).
- Jangan abaikan error secara diam-diam (`catch (e) {}` kosong) — berikan umpan balik visual menggunakan toast banner atau alert banner (lihat implementasi `simulatedError` di `App.tsx`).

---

## 5. Async/Concurrency

- Gunakan standard **ES6 Async/Await** untuk operasi asinkron (misalnya webcam initialization atau image processing API call).
- Hindari nesting promises (callback hell).
- Untuk render canvas atau WebGL yang intensif, jalankan operasi non-blocking atau bagi proses rendering agar frame rate UI tidak terganggu (< 15 FPS).

---

## 6. Komentar & Dokumentasi Kode

- Gunakan dokumentasi standard JSDoc (`/** ... */`) untuk mendokumentasikan fungsi helper penting, properti props komponen, atau metode API.
  ```typescript
  /**
   * Mengubah intensitas filter dan meng-update state parameter filter terkait.
   * @param index Indeks parameter di dalam array filter.
   * @param val Nilai intensitas baru yang dimasukkan (0-100).
   */
  const handleParamChange = (index: number, val: number) => { ... }
  ```
- Komentar dalam kode sebaiknya berfokus menjelaskan **mengapa** (rationale) suatu baris kode ditulis, bukan menjelaskan **apa** (yang sudah jelas dari pembacaan sintaks).

---

## 7. Git Commit Convention

Gunakan format **Conventional Commits**:

```
<type>(<scope>): <deskripsi singkat>

Contoh:
feat(camera): tambah integrasi Capacitor Camera plugin
fix(paywall): perbaiki event modal close pada android back button
docs(data-models): ubah data model menjadi tipe data TypeScript
test(canvas): tambah unit test untuk rendering filter Basquiat
```

| Type | Kapan Dipakai |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Perubahan dokumentasi (termasuk file `.md`) |
| `test` | Menambah/mengubah test |
| `refactor` | Perubahan struktur kode tanpa mengubah perilaku |
| `perf` | Optimasi performa (mis. rendering canvas, kompresi aset) |
