# Backend Safe Your Food

REST API memakai **Node.js + Express** dan database **PostgreSQL (Supabase)**.

```
Safe_your_food/
├─ frontend/            tampilan (Vite). Memanggil API lewat src/api.js
└─ backend/
   ├─ server.js         pintu masuk: middleware, rute, file foto
   ├─ db.js             koneksi PostgreSQL
   ├─ routes/           daftar alamat API
   ├─ controllers/      isi tiap fitur (auth, resep, stok, simpanan, tips, admin)
   ├─ middleware/       sesi login, pembatas login, penanganan error
   ├─ utils/            validasi, penyimpanan foto, akses data resep
   ├─ uploads/          foto resep dan tips (dibuat otomatis)
   ├─ sql/schema.sql    9 tabel (bisa dijalankan manual di pgAdmin)
   ├─ scripts/          init-db.js, set-admin-code.js
   ├─ tests/smoke.js    uji otomatis semua API
   └─ postman/          koleksi Postman siap impor
```

## 1. Siapkan database

**Pilihan A, Supabase (online)**
1. Buat project di https://supabase.com, lalu buka *Project Settings → Database → Connection string → URI*. Salin dan ganti `[YOUR-PASSWORD]` dengan password databasemu.
2. Di `.env` isi `DATABASE_URL=` dengan URI itu dan `DATABASE_SSL=true`.

**Pilihan B, PostgreSQL di komputer sendiri (pgAdmin)**
1. Di pgAdmin: klik kanan *Databases → Create → Database…*, beri nama `safeyourfood`.
2. Di `.env`: `DATABASE_URL=postgresql://postgres:PASSWORDMU@localhost:5432/safeyourfood` dan `DATABASE_SSL=false`.

Kedua pilihan bisa dibuka di pgAdmin: *Register → Server*, isi host/port/user/password dari connection string Supabase.

## 2. Jalankan backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env  → lalu isi nilainya
npm run db:init             # membuat 9 tabel + kode admin awal
npm run dev                 # server di http://localhost:3000
```
Cek: buka http://localhost:3000/api/health, harus muncul `{"ok":true,...}`.

Isi `JWT_SECRET` dengan teks acak panjang:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Kode admin awal: `Safeyours15` (dari `ADMIN_CODE` di `.env`). Ganti: `npm run admin:set -- "kode-baru-yang-panjang"`.
Di web, login admin tetap hanya meminta kode (kotak kode di halaman Masuk atau `admin.html`).

## 3. Jalankan frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173  (permintaan /api diteruskan ke backend)
```
Backend harus sudah berjalan lebih dulu.

## 4. Uji

**Otomatis:** `cd backend && npm test` menjalankan sekitar 70 pemeriksaan (daftar, login, CRUD, kepemilikan data, blokir, admin).

**Postman:** *Import* `backend/postman/SafeYourFood.postman_collection.json`. Variabel `base` = `http://localhost:3000/api`.
Postman menyimpan cookie sesi otomatis, jadi jalankan berurutan dari atas: *Daftar* → *Login* → request lain. Folder "6. Admin" mulai dari *Login admin*. ID resep, stok, dan tips terisi otomatis oleh skrip uji koleksi.

## Daftar API

| Fitur | Endpoint |
|---|---|
| Akun | `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` |
| Resep | `GET /recipes` (`?q=`) · `GET /recipes/:id` · `GET /recipes/mine` · `GET /recipes/recommend` · `POST /recipes` · `PUT /recipes/:id` · `DELETE /recipes/:id` |
| Stok kulkas | `GET /stok` · `POST /stok` · `PUT /stok/:id` · `PATCH /stok/:id/status` · `DELETE /stok/:id` |
| Simpanan | `GET /simpanan` · `POST /simpanan/:resepId` · `DELETE /simpanan/:resepId` |
| Stok + simpanan | `GET /me/data` · `PUT /me/data` (dipakai frontend) |
| Tips | `GET /tips` |
| Admin | `POST /admin/login` · `POST /admin/logout` · `GET /admin/me` · `GET /admin/stats` · `GET /admin/export` |
| Admin: tips | `GET/PUT/DELETE /admin/tips` · `GET /admin/tips/raw` · `POST /admin/tips` · `PUT/DELETE /admin/tips/:id` |
| Admin: resep | `GET/POST /admin/default-recipes` · `PUT/DELETE /admin/default-recipes/:id` · `GET /admin/recipes` · `PATCH/DELETE /admin/recipes/:id` |
| Admin: pengguna | `GET /admin/users` · `POST /admin/users/:key/ban` · `POST /admin/users/:key/unban` · `DELETE /admin/users/:key` |

Foto dikirim sebagai data URL base64 (`"photo": "data:image/png;base64,..."`, JPG/PNG/WEBP, maksimal ±1 MB). Server menyimpannya sebagai file di `uploads/` dan database hanya menyimpan alamatnya (`/uploads/xxxx.png`).

## Keamanan

- Kata sandi di-hash dengan **bcrypt**. Kode admin juga di-hash di tabel `admin`, tidak lagi ada di kode frontend.
- Sesi memakai JWT di **cookie httpOnly** (`SameSite=Lax`, `Secure` saat `NODE_ENV=production`). Admin otomatis keluar setelah 30 menit tidak aktif.
- Semua query memakai parameter (`$1`, `$2`), jadi aman dari SQL injection. Stok dan simpanan selalu difilter dengan `pengguna_id` dari sesi, sehingga pengguna hanya bisa mengakses datanya sendiri.
- Login dibatasi: 3 kali salah mengunci 30 detik (berlipat sampai 15 menit), ditambah pembatas per alamat IP.
- Pengguna yang diblokir langsung ditolak di permintaan berikutnya.

## Catatan

- Resep bawaan di kode frontend (`common.js`, `recipes-extra.js`) tetap di frontend. Di tabel `simpanan`, `resep_id` berupa teks tanpa foreign key supaya resep bawaan itu juga bisa disimpan.
- Untuk produksi: isi `NODE_ENV=production`, pakai HTTPS, dan isi `FRONTEND_ORIGIN` dengan alamat frontend. Setelah `npm run build` di frontend, backend ikut menyajikan folder `frontend/dist`.
