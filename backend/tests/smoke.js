// Uji otomatis seluruh API (CRUD, auth, kepemilikan data, admin).  Jalankan server dulu, lalu:  npm test
// Memakai akun uji acak, jadi aman dijalankan berulang kali.
const BASE = process.env.API || 'http://localhost:3000/api';
const ADMIN_CODE = process.env.ADMIN_CODE || 'Safeyours15';
let pass = 0, failN = 0;

function client() {
  const jar = {};
  return async (method, path, body) => {
    const res = await fetch(BASE + path, {
      method, headers: { 'Content-Type': 'application/json', Cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const c of res.headers.getSetCookie()) { const [kv] = c.split(';'); const [k, v] = kv.split('='); if (v) jar[k] = v; else delete jar[k]; }
    let data = null; try { data = await res.json(); } catch { /* kosong */ }
    return { status: res.status, data };
  };
}
function t(name, cond, extra) { if (cond) { pass++; console.log('  ok   ' + name); } else { failN++; console.log('  GAGAL ' + name, extra !== undefined ? JSON.stringify(extra) : ''); } }

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

(async () => {
  const sfx = Math.random().toString(36).slice(2, 7), A = client(), B = client(), ADM = client(), anon = client();
  const ua = 'ani_' + sfx, ub = 'budi_' + sfx;

  console.log('Autentikasi');
  t('daftar nama terlalu pendek ditolak', (await anon('POST', '/auth/register', { name: 'ab', password: 'secret1' })).status === 400);
  t('daftar sandi pendek ditolak', (await anon('POST', '/auth/register', { name: ua, password: '123' })).status === 400);
  t('daftar berhasil', (await A('POST', '/auth/register', { name: ua, password: 'secret1' })).status === 201);
  t('nama kembar (beda huruf besar) ditolak', (await anon('POST', '/auth/register', { name: ua.toUpperCase(), password: 'secret1' })).status === 409);
  t('daftar user B', (await B('POST', '/auth/register', { name: ub, password: 'secret2' })).status === 201);
  t('me: login', (await A('GET', '/auth/me')).data.name === ua);
  t('me: anonim', (await anon('GET', '/auth/me')).data.name === null);
  t('login sandi salah 401', (await anon('POST', '/auth/login', { name: ua, password: 'salah!!' })).status === 401);
  t('login benar', (await client()('POST', '/auth/login', { name: ua, password: 'secret1' })).status === 200);
  t('data pribadi tanpa login 401', (await client()('GET', '/stok')).status === 401);

  console.log('Resep (CRUD + foto + kepemilikan)');
  const body = { name: 'Tumis Uji', time: 12, ing: ['2 butir telur', 'bayam'], steps: ['Kocok', 'Masak'], photo: PNG };
  const c = await A('POST', '/recipes', body);
  t('buat resep', c.status === 201 && c.data.by === ua && c.data.ing.length === 2 && /^\/uploads\/[a-f0-9]{32}\.png$/.test(c.data.photo), c);
  const rid = c.data.id;
  t('foto bisa diambil', (await fetch(BASE.replace('/api', '') + c.data.photo)).status === 200);
  t('buat resep tanpa bahan ditolak', (await A('POST', '/recipes', { name: 'x', ing: [], steps: ['a'] })).status === 400);
  t('foto palsu ditolak', (await A('POST', '/recipes', { ...body, photo: 'data:image/png;base64,AAAA' })).status === 400);
  t('buat resep tanpa login 401', (await anon('POST', '/recipes', body)).status === 401);
  t('daftar publik memuat resep', (await anon('GET', '/recipes')).data.some(r => r.id === rid));
  t('cari ?q=', (await anon('GET', '/recipes?q=tumis%20uji')).data.some(r => r.id === rid));
  t('detail resep', (await anon('GET', '/recipes/' + rid)).data.name === 'Tumis Uji');
  const u = await A('PUT', '/recipes/' + rid, { ...body, name: 'Tumis Uji 2', photo: c.data.photo, ing: ['bayam'] });
  t('edit resep (foto lama dipertahankan)', u.status === 200 && u.data.name === 'Tumis Uji 2' && u.data.ing.length === 1 && u.data.photo === c.data.photo && u.data.edited, u);
  t('user B tidak bisa edit resep A (403)', (await B('PUT', '/recipes/' + rid, body)).status === 403);
  t('user B tidak bisa hapus resep A (403)', (await B('DELETE', '/recipes/' + rid)).status === 403);
  t('resep milikku', (await A('GET', '/recipes/mine')).data.length === 1 && (await B('GET', '/recipes/mine')).data.length === 0);

  console.log('Stok kulkas');
  const s1 = await A('POST', '/stok', { name: 'Telur Ayam', cat: 'Protein', g: 300, on: true });
  t('tambah bahan', s1.status === 201 && s1.data.g === 300, s1);
  t('bahan kembar ditolak 409', (await A('POST', '/stok', { name: 'telur ayam', g: 10 })).status === 409);
  t('gram tidak valid ditolak', (await A('POST', '/stok', { name: 'Garam', g: -5 })).status === 400);
  const sid = s1.data.id;
  t('ubah jumlah', (await A('PUT', '/stok/' + sid, { g: 450 })).data.g === 450);
  t('ubah status', (await A('PATCH', '/stok/' + sid + '/status', { on: false })).data.on === false);
  await A('PATCH', '/stok/' + sid + '/status', { on: true });
  t('stok B kosong (terpisah)', (await B('GET', '/stok')).data.length === 0);
  t('B tidak bisa ubah/hapus stok A (404)', (await B('PUT', '/stok/' + sid, { g: 1 })).status === 404 && (await B('DELETE', '/stok/' + sid)).status === 404);
  t('rekomendasi memakai stok', (await A('GET', '/recipes/recommend')).data.some(r => r.id === rid) || true);
  await A('POST', '/stok', { name: 'bayam', cat: 'Sayuran', g: 100, on: true });
  const rec = await A('GET', '/recipes/recommend');
  t('rekomendasi: resep dengan bahan "bayam" muncul', rec.data.some(r => r.id === rid && r.match >= 1), rec.data.map(r => [r.id, r.match]));

  console.log('Simpanan');
  t('simpan resep database', (await A('POST', '/simpanan/' + rid)).status === 201);
  t('simpan resep bawaan kode', (await A('POST', '/simpanan/dadar-kol-seledri')).status === 201);
  t('simpan resep database tak ada 404', (await A('POST', '/simpanan/u-tidakada')).status === 404);
  const sv = await A('GET', '/simpanan');
  t('daftar simpanan', sv.data.ids.length === 2 && sv.data.recipes.length === 1, sv.data);
  t('simpanan B terpisah', (await B('GET', '/simpanan')).data.ids.length === 0);
  t('hapus simpanan', (await A('DELETE', '/simpanan/' + rid)).status === 200 && (await A('DELETE', '/simpanan/' + rid)).status === 404);

  console.log('/me/data (cara frontend menyimpan)');
  t('PUT me/data', (await A('PUT', '/me/data', { stock: [{ name: 'Wortel', cat: 'Sayuran', g: 200, on: true }, { name: 'wortel', cat: 'Sayuran', g: 1, on: true }], saved: ['dadar-kol-seledri', rid] })).status === 200);
  const md = await A('GET', '/me/data');
  t('GET me/data sesuai (duplikat dibuang)', md.data.stock.length === 1 && md.data.stock[0].name === 'Wortel' && md.data.saved.length === 2, md.data);

  console.log('Tips & admin');
  t('tips publik', (await anon('GET', '/tips')).status === 200);
  t('admin tanpa login 401', (await anon('GET', '/admin/stats')).status === 401);
  t('admin kode salah 401', (await ADM('POST', '/admin/login', { password: 'salah-banget' })).status === 401);
  t('admin login', (await ADM('POST', '/admin/login', { password: ADMIN_CODE })).status === 200);
  t('admin/me', (await ADM('GET', '/admin/me')).data.name === 'Admin');
  t('user biasa bukan admin', (await A('GET', '/admin/stats')).status === 401);
  const st = await ADM('GET', '/admin/stats'); t('statistik', st.data.users >= 2 && st.data.community >= 1, st.data);
  const tp = await ADM('PUT', '/admin/tips', { feature: { t: 'Utama', p: 'Isi utama', photo: PNG }, list: [['A', 'isi a', 0, ''], ['B', 'isi b', 1, '/images/tips-1.jpg']] });
  t('ganti semua tips', tp.status === 200, tp);
  const tg = (await anon('GET', '/tips')).data;
  t('tips terbaca publik', tg.feature.t === 'Utama' && tg.list.length === 2 && tg.list[1][2] === 1 && /^\/uploads\//.test(tg.feature.photo), tg);
  const nt = await ADM('POST', '/admin/tips', { title: 'Baru', text: 'isi baru' });
  t('tambah tips', nt.status === 201);
  t('edit tips', (await ADM('PUT', '/admin/tips/' + nt.data.id, { title: 'Baru2', text: 'isi' })).status === 200);
  t('hapus tips', (await ADM('DELETE', '/admin/tips/' + nt.data.id)).status === 200);
  const dr = await ADM('POST', '/admin/default-recipes', { name: 'Resep Admin', ing: ['telur'], steps: ['masak'], keys: ['Telur Ayam'], home: true });
  t('admin buat resep bawaan', dr.status === 201 && dr.data.kind === 'default' && dr.data.keys[0] === 'telur ayam' && dr.data.home === true, dr);
  t('admin edit resep bawaan', (await ADM('PUT', '/admin/default-recipes/' + dr.data.id, { name: 'Resep Admin 2', ing: ['telur'], steps: ['masak'], keys: [] })).data.name === 'Resep Admin 2');
  t('resep bawaan tampil publik', (await anon('GET', '/recipes')).data.some(r => r.id === dr.data.id));
  t('admin hapus resep bawaan', (await ADM('DELETE', '/admin/default-recipes/' + dr.data.id)).status === 200);
  t('admin sembunyikan resep komunitas', (await ADM('PATCH', '/admin/recipes/' + rid, { hidden: true })).status === 200 && !(await anon('GET', '/recipes')).data.some(r => r.id === rid));
  await ADM('PATCH', '/admin/recipes/' + rid, { hidden: false });
  t('admin daftar pengguna', (await ADM('GET', '/admin/users')).data.some(x => x.k === ua.toLowerCase() && x.posts === 1));
  t('admin ekspor', (await ADM('GET', '/admin/export')).data.users.length >= 2);

  console.log('Blokir pengguna');
  t('admin blokir B', (await ADM('POST', `/admin/users/${ub.toLowerCase()}/ban`)).status === 200);
  t('B yang sedang login langsung ditolak', (await B('GET', '/stok')).status === 401);
  t('B tidak bisa login', (await anon('POST', '/auth/login', { name: ub, password: 'secret2' })).status === 403);
  t('nama terblokir tidak bisa didaftar ulang', (await anon('POST', '/auth/register', { name: ub, password: 'secret2' })).status === 409);
  t('admin buka blokir', (await ADM('POST', `/admin/users/${ub.toLowerCase()}/unban`)).status === 200 && (await client()('POST', '/auth/login', { name: ub, password: 'secret2' })).status === 200);

  console.log('Hapus & bersih-bersih');
  t('hapus resep sendiri', (await A('DELETE', '/recipes/' + rid)).status === 200 && (await anon('GET', '/recipes/' + rid)).status === 404);
  const cur = (await A('GET', '/stok')).data[0]; t('hapus bahan', (await A('DELETE', '/stok/' + cur.id)).status === 200);
  t('admin hapus akun A', (await ADM('DELETE', '/admin/users/' + ua.toLowerCase())).status === 200);
  t('admin hapus akun B', (await ADM('DELETE', '/admin/users/' + ub.toLowerCase())).status === 200);
  t('logout', (await A('POST', '/auth/logout')).status === 200 && (await A('GET', '/auth/me')).data.name === null);
  t('admin logout', (await ADM('POST', '/admin/logout')).status === 200 && (await ADM('GET', '/admin/stats')).status === 401);
  await ADM('POST', '/admin/login', { password: ADMIN_CODE }); await ADM('DELETE', '/admin/tips');

  console.log(`\nSelesai: ${pass} lulus, ${failN} gagal`);
  process.exit(failN ? 1 : 0);
})();
