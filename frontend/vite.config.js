import { defineConfig } from 'vite';

// Multi-halaman: semua file .html di root harus didaftarkan agar ikut saat `npm run build`.
// Saat `npm run dev`, permintaan /api dan /uploads diteruskan ke backend (folder ../backend, port 3000).
const backend = 'http://localhost:3000';
export default defineConfig({
  server: { proxy: { '/api': backend, '/uploads': backend } },
  preview: { proxy: { '/api': backend, '/uploads': backend } },
  build: {
    rollupOptions: {
      input: {
        index: 'index.html', bahan: 'bahan.html', resep: 'resep.html',
        simpanan: 'simpanan.html', tips: 'tips.html', masuk: 'masuk.html', admin: 'admin.html'
      }
    }
  }
});
