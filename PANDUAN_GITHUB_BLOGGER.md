# Panduan Deploy ke GitHub Pages & Blogger — Portal Asesmen SDN 011 Sangatta Selatan

Aplikasi sudah terhubung ke **Firebase Firestore (paket Spark / Gratis)** dan dioptimalkan agar mampu melayani **±300 siswa secara bersamaan** dengan tetap menjaga seluruh desain, 6 tipe soal TKA, import Word `.docx`, rumus/Arab/grafik, koreksi otomatis, dan export Excel.

## 1. Optimasi Kuota Spark (~300 Siswa Bersamaan)
Batas gratis harian Firebase Spark / Enterprise: **50.000 read**, **40.000 write**, dan **50.000 real-time update**.
Aplikasi ini sudah diatur agar hemat kuota:
- **Zero listener `onSnapshot`**: tidak ada koneksi live yang menguras kuota pada 300 perangkat.
- **1 dokumen roster per kelas (`rosters/3A`–`6B`)**: 1 siswa hanya butuh **1 read** untuk memuat seluruh nama satu kelas.
- **Cache lokal 5 menit**: daftar kelas & paket soal aktif disimpan di `localStorage` perangkat siswa (bisa klik **Segarkan** jika guru baru mengaktifkan soal).
- **Draf jawaban disimpan lokal (0 write saat mengerjakan)**: jika Wi-Fi putus atau halaman ter-refresh, jawaban tetap aman di perangkat.
- **1 write per siswa saat mengumpulkan**: 300 siswa selesai ujian ≈ **300 write** (< 1% kuota harian). Jika sinyal putus saat kirim, tersedia tombol **Kirim Ulang ke Server**.

## 2. Langkah Memasang ke GitHub Pages
1. Tekan tombol **GitHub** di chat untuk menyinkronkan proyek ke repositori GitHub Anda (atau unggah file `public/assets/aistudio/SAS-SDN011-TKA-Standalone__1__59c84682.html` ke repo baru dan ganti namanya menjadi `index.html`).
2. Di GitHub: buka **Settings → Pages → Branch: `main` / `/ (root)` → Save**.
3. Tunggu ±1–2 menit hingga tautan GitHub Pages aktif: `https://USERNAME.github.io/NAMA-REPO/`.
4. Jika Anda memakai **proyek Firebase Spark milik sendiri** (berbeda dari proyek AI Studio):
   - Buka **Firebase Console → Project Settings → Your apps → Web**, salin objek `firebaseConfig`.
   - Ganti `DEFAULT_FIREBASE_CONFIG` dan `ADMIN_EMAIL` di bagian bawah file HTML.
   - Di **Firestore Database → Rules**, tempel isi file `firestore.rules` lalu klik **Publish**.
   - Di **Authentication → Sign-in method**, aktifkan **Google**.
5. **Wajib**: di **Firebase Console → Authentication → Settings → Authorized domains**, tambahkan:
   - `USERNAME.github.io`
   - domain Blogger Anda (mis. `namasekolah.blogspot.com`)

## 3. Cara Memasang (Embed) di Blogger
1. Buka **Blogger → Halaman → Halaman Baru**.
2. Ubah mode editor ke **Tampilan HTML** (`</>`).
3. Tempel kode berikut (ganti URL dengan alamat GitHub Pages Anda):

```html
<div style="position:relative;width:100%;height:92vh;min-height:680px;border-radius:12px;overflow:hidden;border:1px solid #b2c8c0;">
  <iframe
    src="https://USERNAME.github.io/NAMA-REPO/"
    title="Portal Resmi Asesmen SDN 011 Sangatta Selatan"
    style="width:100%;height:100%;border:0;display:block;"
    allow="fullscreen"
    loading="lazy"
  ></iframe>
</div>
```

4. Klik **Publikasikan**.

## 4. Langkah Pertama Admin Setelah Online
1. Buka portal → klik **Login Admin / Guru** → klik **Masuk dengan Google** memakai email admin (`nanang.robiyanto41@admin.sd.belajar.id`).
2. Di Dashboard, klik **Unggah Data Awal** satu kali untuk mengirim roster 3A–6B, paket soal awal, dan konfigurasi ke Firestore.
3. Buka menu **Roster & PIN → Akses Login Google Guru** untuk mendaftarkan email Google Wali Kelas (3A–6B) dan Guru Mapel.

## 5. Catatan Keamanan Penting
- File `firestore.rules` membatasi akses tulis guru/admin hanya pada email Google terverifikasi, memisahkan NIP wali kelas ke koleksi `rosterPrivate`, mengunci `config/staffPins` khusus Admin, dan melarang siswa membaca/mengubah nilai siapa pun (`results` hanya tulis 1× saat submit).
- Karena paket **Firebase Spark** tidak mendukung Cloud Functions (server-side), pemeriksaan kunci jawaban dan skor berjalan di browser siswa. Untuk ujian berisiko tinggi yang memerlukan koreksi di sisi server, pertimbangkan peningkatan ke paket Blaze + Cloud Functions dan lakukan peninjauan ulang aturan `firestore.rules` sebelum digunakan secara luas.
