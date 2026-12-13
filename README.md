# Safe Your Food (versi frontend saja)

Aplikasi web untuk mengurangi food waste: catat stok bahan, dapatkan ide resep, bagikan resep, dan kelola isi lewat panel admin.

**Frontend** ada di `frontend/` dan **backend** (Express + PostgreSQL/Supabase) ada di `backend/`. Data akun, stok, resep, simpanan, dan tips tersimpan di database. Cara menjalankan lengkap ada di `backend/README.md`.

## Cara menjalankan
1. Pasang **Node.js 20.19 atau lebih baru** (https://nodejs.org, pilih LTS). Cek dengan `node -v`.
2. Buka terminal di folder proyek ini, lalu masuk ke folder `frontend` (tempat `package.json`):
   ```
   cd frontend
   npm install
   npm run dev
   ```
3. Buka **http://localhost:5173**. Berhenti dengan `Ctrl + C`.

Buka lewat `localhost` atau HTTPS. Kalau dibuka lewat alamat IP biasa (mis. `http://192.168.1.5:5173`), browser menonaktifkan enkripsi yang dipakai untuk kata sandi dan pendaftaran/login akan gagal.

## Perintah
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan aplikasi untuk mencoba/mengembangkan |
| `npm run build` | Membuat folder `dist/` (file statis siap diunggah ke hosting) |
| `npm run preview` | Mencoba hasil build di komputer sendiri |
| `npm run lint` | Memeriksa kode |

## Panel admin
Tidak ada tautannya di menu. Buka halaman **Masuk**, cari **titik kecil pucat di pojok kanan bawah**, klik, lalu ketik kode admin (tanpa nama). Detail, cara mengganti kode, dan cara memasukkannya ke database ada di **`ADMIN.md`**.

Kode awal untuk mencoba: `Safeyours15`. **Ganti sebelum dipublikasikan.**

## Cara kerja data
- Semua halaman memanggil fungsi `api()` di `frontend/src/api.js`, yang meneruskannya ke REST API backend (`/api`).
- Data **per browser**: akun yang dibuat di satu komputer tidak terlihat di komputer lain, dan admin hanya melihat data di browser yang sama.
- Mengosongkan data uji: buka DevTools (F12) → Application → Local Storage, hapus kunci berawalan `syf_` (atau pilih *Clear site data*).

## Menaruh di internet (hosting statis)
Jalankan `npm run build`, lalu unggah isi folder `dist/` ke hosting statis (Netlify, Vercel, Cloudflare Pages, GitHub Pages, dsb.). Ingat: data tetap tersimpan per browser pengunjung, bukan di satu tempat bersama.

## Struktur
```
frontend/              Seluruh bagian tampilan (halaman, kode, foto, skrip)
  src/api.js            Penghubung ke REST API backend
  src/common.js, masuk.js, bahan.js, resep.js, simpanan.js, tips.js, admin.js   Satu file per halaman
  scripts/hash-admin-code.mjs   Pembuat hash kode admin
  public/images/        Foto
```
