# Admin

Kode admin sekarang disimpan sebagai hash bcrypt di tabel `admin` pada database dan diperiksa oleh backend. Tidak ada lagi hash di kode frontend.

- Kode awal dibuat oleh `npm run db:init` (dari `ADMIN_CODE` di `backend/.env`, bawaan `Safeyours15`).
- Mengganti kode: `cd backend && npm run admin:set -- "kode-baru-yang-panjang"` (8 karakter atau lebih).
- Masuk lewat halaman Masuk (titik admin) atau `admin.html`, cukup mengisi kode.
- Fitur: statistik, kelola Tips, resep bawaan, moderasi resep komunitas, blokir/hapus pengguna, ekspor data.

Detail API ada di `backend/README.md`.
