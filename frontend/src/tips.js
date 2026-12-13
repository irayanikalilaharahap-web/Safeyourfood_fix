/* Halaman Tips */
import { $, esc, buildNav, bindPhotos, go } from './common.js';
import { api } from './api.js';
import { DEFAULT_FEATURE, DEFAULT_TIPS } from './tipsdata.js';

/* Isi bisa diubah admin (tersimpan di browser); kalau belum pernah diubah, pakai isi bawaan */
let cfg = null;
try { cfg = await api('GET', '/tips'); } catch { /* pakai bawaan */ }
const F = { ...DEFAULT_FEATURE, ...(cfg && cfg.feature) };
const TIPS = cfg && Array.isArray(cfg.list) ? cfg.list : DEFAULT_TIPS;
/* Foto per kotak: teks = alamat foto, '' = tanpa foto, tidak ada/null = foto bawaan dari src/photos.js */
const PH = { 'tips-utama': F.photo };
TIPS.forEach((t, i) => { PH['tips-' + (i + 1)] = t[3]; });
$('#app').innerHTML = `<h1 class="pg">Tips anti food waste</h1><p class="sub">Biar bahan awet dan tidak terbuang sia-sia.</p>
<section class="feature"><div class="photo" data-photo="tips-utama" data-label="Tips utama">Ilustrasi tips</div><div><h2>${esc(F.t)}</h2><p>${esc(F.p)}</p><button class="btn" id="coba" type="button">Coba masak dari sisa</button></div></section>
<section class="tips">${TIPS.map(([t, p, b], i) => `<article class="tip ${b ? 'alt' : ''}"><div class="photo" data-photo="tips-${i + 1}" data-label="${esc(t)}">Ilustrasi</div><div class="tb"><h3>${esc(t)}</h3><p>${esc(p)}</p></div></article>`).join('')}</section>`;
document.querySelectorAll('.photo[data-photo]').forEach(slot => {
  const v = PH[slot.dataset.photo];
  if (typeof v !== 'string') return;
  if (v) slot._src = v; else slot.dataset.nophoto = 1;
});
buildNav(); bindPhotos();
/* Kotak tanpa foto dihilangkan supaya kartu tidak berisi tulisan "Ilustrasi" kosong */
document.querySelectorAll('.photo[data-nophoto]').forEach(slot => { const f = slot.closest('.feature'); if (f) f.classList.add('nop'); slot.remove(); });
/* Foto Tips ditampilkan utuh (tidak dipotong); sisi kosong diisi versi buram dari foto yang sama */
document.querySelectorAll('.photo[data-photo]').forEach(slot => {
  const im = slot.querySelector('img'); if (!im) return;
  slot.classList.add('fit'); slot.style.setProperty('--bg', `url("${im.src}")`);
});
$('#coba').onclick = () => go('Bahan');
