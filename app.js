/* Sewa Jas Tanjungpinang — data website
   Semua isi (model, unit, promo, testimoni) dibaca dari API Publik (Google Sheets).
   Ubah data lewat dashboard admin; website ikut berubah otomatis (maks. ±5 menit). */

const API_URL = 'https://script.google.com/macros/s/AKfycbzo1YzpXu2e_rCW3_-bSOVZRmAoiWkbj3F7mfDbqWv8T3TaDWtUhbRxsi1soP0Rmm4/exec';
const WA_NO = '628139786718';
const JEDA_LAUNDRY = 1; // hari
const TAMBAHAN_XL = 10000; // tambahan harga/hari untuk ukuran XL ke atas
const UKURAN_BESAR = ['XL', 'XXL', 'XXXL'];
const hargaUnit = (harga, ukuran) => harga + (UKURAN_BESAR.includes(String(ukuran).toUpperCase()) ? TAMBAHAN_XL : 0);
const MAPS_ULASAN = 'https://www.google.com/maps/place/Sewa+Jas+Tanjungpinang/@0.9063698,104.5067006,17z/data=!4m8!3m7!1s0x31d96d0065e9f351:0xc1dce02553b8b87f!8m2!3d0.9063698!4d104.5067006!9m1!1b1';
// Ulasan Google Maps yang tampil bila sheet Testimoni belum berisi ulasan
const ULASAN_GOOGLE = [
  { nama: 'Aliva Jesika', tanggal: '2026-09-13', bintang: 5, isi: 'Ga nyangka dateng ke toko mungil ini ternyata pilihan jas nya lengkap bangett, sampe ke dasi dan pantofel juga ada! Rekomen dehh buat yg nyari jas 😍' },
  { nama: 'Fadilla Madani', tanggal: '2026-09-13', bintang: 5, isi: 'Jujur ngebantu bangett sewajas tanjungpinang ini, soalnya emg agak susah cari sewa jas yg lengkap di pinang. Lengkap, sepatu ada, dasi, kemeja, jas, celana. Bahkan ada yg one set sekaligus. Jangan ragu, terpercaya dan terjangkau harganya 👍🏻👍🏻' },
  { nama: 'vicko yelickho', tanggal: '2026-09-13', bintang: 5, isi: 'Tempatnya nyaman, koleksi jasnya juga banyak. Adminnya ramah dan ngebantu banget buat milih ukuran yang pas. Jasnya bersih, rapi, dan harganya masih worth it. Recommended banget sih 😁' }
];
const tglPendek = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return d + '/' + m + '/' + y; };
function kartuUlasan(x) {
  return `<a href="${MAPS_ULASAN}" target="_blank" rel="noopener" style="display:flex;flex-direction:column;background:#FDFAF3;border:1px solid #EFE3C6;border-radius:16px;padding:28px;color:inherit;text-decoration:none;box-shadow:0 1px 2px rgba(30,20,18,0.04)">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><span style="color:#C9A04A;letter-spacing:3px;font-size:16px">${'★'.repeat(x.bintang || 5)}</span>
      <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border:1px solid #EFE3C6;border-radius:999px;font-size:12px;font-weight:600;color:#9E1530"><svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path fill="#9E1530" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>Ulasan Google</span></div>
    <blockquote style="margin:18px 0 22px;flex:1;font-size:16px;line-height:1.7;font-style:italic;color:#3A2A26">“${esc(x.isi)}”</blockquote>
    <div style="display:flex;align-items:center;gap:14px;border-top:1px solid #EFE3C6;padding-top:18px">
      <span style="flex:none;width:44px;height:44px;border-radius:50%;background:#9E1530;color:#F5D98B;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px">${esc((x.nama || '?').trim().charAt(0).toUpperCase())}</span>
      <span style="display:grid;gap:2px"><strong style="font-size:16px;color:#9E1530">${esc(x.nama)}</strong><span style="font-size:13px;color:#6B4A44">${tglPendek(x.tanggal)}</span></span></div></a>`;
}

const rp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const waLink = teks => 'https://wa.me/' + WA_NO + '?text=' + encodeURIComponent(teks);
const tglID = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][m - 1] + ' ' + y; };
const iso = d => d.toISOString().slice(0, 10);
const tambahHari = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };

function fotoModel(m) {
  if (m.foto) return m.foto;
  const n = (m.nama || '').toLowerCase();
  if (n.includes('jas') && n.includes('hitam')) return 'assets/jas-hitam.jpg';
  if (n.includes('jas') && n.includes('navy')) return 'assets/jas-navy.jpg';
  if (n.includes('jas') && n.includes('cream')) return 'assets/jas-cream.jpg';
  return '';
}
const kotakFoto = (m, rasio) => {
  const f = fotoModel(m);
  return f ? `<img src="${esc(f)}" alt="${esc(m.nama)}" loading="lazy" onerror="this.style.visibility='hidden'" style="display:block;width:100%;aspect-ratio:${rasio};object-fit:cover;background:#FDFAF3">`
           : `<div style="width:100%;aspect-ratio:${rasio};background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#6B4A44;font-size:14px">${esc(m.kategori || '')}</div>`;
};

/** Ambil data (disimpan sementara di browser 5 menit) */
async function ambilData() {
  try {
    const c = JSON.parse(sessionStorage.getItem('sj-data') || 'null');
    if (c && Date.now() - c.t < 5 * 60 * 1000) return c.d;
  } catch (e) {}
  const r = await fetch(API_URL);
  if (!r.ok) throw new Error('Gagal memuat data');
  const d = await r.json();
  try { sessionStorage.setItem('sj-data', JSON.stringify({ t: Date.now(), d })); } catch (e) {}
  return d;
}

/** Apakah unit kosong untuk rentang tanggal (termasuk jeda laundry) */
function unitKosong(u, ambil, kembali) {
  if (!ambil || !kembali) return u.status === 'Tersedia';
  const pakai = (u.terpakai || []).filter(([a, b]) => ambil <= tambahHari(b, JEDA_LAUNDRY) && a <= tambahHari(kembali, JEDA_LAUNDRY)).length;
  return pakai < (u.stok || 1);
}

/** Harga: hari pertama penuh, hari berikutnya sesuai tarif tambahan */
function hargaSewa(harga, hari, tarif) { return harga * (1 + (Math.max(1, hari) - 1) * (tarif ?? 0.5)); }

/* ============ MENU HP ============ */
function bukaMenu(paksa) {
  const m = document.getElementById('menu-hp'), b = document.getElementById('tombol-menu'); if (!m || !b) return;
  const buka = paksa === undefined ? m.hidden : paksa;
  m.hidden = !buka; b.setAttribute('aria-expanded', String(buka)); b.setAttribute('aria-label', buka ? 'Tutup menu' : 'Buka menu');
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#menu-hp a')) bukaMenu(false); });
addEventListener('resize', () => { if (innerWidth > 820) bukaMenu(false); });

/* ============ BERANDA ============ */
let posGeser = 0;
function geser(arah) {
  const t = document.getElementById('best-track'); if (!t) return;
  if (innerWidth <= 820) return; // di HP kartu digeser dengan jari
  const n = t.children.length, per = 4, max = Math.max(0, n - per);
  posGeser = posGeser + arah < 0 ? max : posGeser + arah > max ? 0 : posGeser + arah;
  t.style.transform = `translateX(calc(${-posGeser} * (100% + 24px) / ${per}))`;
}

async function halamanBeranda() {
  let d;
  try { d = await ambilData(); } catch (e) { const tb = document.getElementById('testi-box'); if (tb) tb.innerHTML = ULASAN_GOOGLE.map(kartuUlasan).join(''); return; }
  // Koleksi (maks. 6 model, jas didahulukan)
  const t = document.getElementById('best-track');
  if (t && d.model.length) {
    const urut = [...d.model].sort((a, b) => (b.kategori === 'Jas') - (a.kategori === 'Jas')).slice(0, 6);
    t.innerHTML = urut.map(m => {
      const us = d.unit.filter(u => u.model === m.nama), uk = [...new Set(us.map(u => u.ukuran).filter(x => x && x !== '-'))];
      return `<article style="flex:0 0 calc((100% - 72px) / 4);background:#FDFAF3;border:1px solid rgba(158,21,48,0.12);border-radius:0;overflow:hidden">
        <a href="detail.html?m=${encodeURIComponent(m.nama)}" style="color:inherit;text-decoration:none">${kotakFoto(m, '4 / 5')}
        <div style="padding:20px"><h3 style="margin:0;font-size:18px;font-weight:600">${esc(m.nama)}</h3>
        <p style="margin:6px 0 0;color:#4A3631;font-size:15px"><strong style="color:#9E1530;font-size:18px">${rp(m.harga)}</strong> / hari${uk.length ? ' · ' + esc(uk.join(', ')) : ''}</p></div></a></article>`;
    }).join('');
  }
  // Promo
  const sec = document.getElementById('promo'), box = document.getElementById('promo-box');
  if (sec && d.promo) {
    const p = d.promo;
    box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:56px;align-items:center">
      ${p.banner ? `<img src="${esc(p.banner)}" alt="${esc(p.judul)}" onerror="this.remove()" style="display:block;width:100%;aspect-ratio:16 / 9;object-fit:cover;border-radius:0">` : ''}
      <div><h2 style="margin:0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-weight:700;font-size:30px;line-height:1.25;color:#9E1530">${esc(p.judul)}</h2>
      <p style="margin:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.65;color:#4A3631">Berlaku ${tglID(p.mulai)} – ${tglID(p.selesai)}.${p.deskripsi ? ' ' + esc(p.deskripsi) : ''}</p>
      ${p.syarat.length ? `<p style="margin:20px 0 0;font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.65;color:#4A3631;font-weight:600;color:#1E1412">Syarat dan ketentuan</p>
        <ol style="margin:6px 0 0;padding-left:20px;font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.65;color:#4A3631">${p.syarat.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
      </div></div>`;
    sec.hidden = false;
  }
  // Testimoni (dari sheet; bila kosong pakai ulasan Google Maps)
  const tb = document.getElementById('testi-box');
  if (tb) {
    const daftar = (d && d.testimoni && d.testimoni.length) ? d.testimoni.slice(-6).reverse() : ULASAN_GOOGLE;
    tb.innerHTML = daftar.map(kartuUlasan).join('');
  }
}

/* ============ KATALOG ============ */
const UKURAN = { Pria: [[0,'S'],[96,'M'],[102,'L'],[108,'XL'],[114,'XXL'],[120,'XXXL']], Wanita: [[0,'S'],[90,'M'],[96,'L'],[102,'XL'],[108,'XXL'],[114,'XXXL']] };
const ukuranDariLD = (ld, pot) => { let r = 'S'; for (const [m, z] of UKURAN[pot] || UKURAN.Pria) if (ld >= m) r = z; return r; };

async function halamanKatalog() {
  const app = document.getElementById('katalog');
  const besok = tambahHari(iso(new Date()), 1);
  const S = { d1: besok, d2: tambahHari(besok, 1), mode: 'LD', pot: 'Pria', tb: '', bb: '', ld: '', kat: '' };
  let d;
  try { d = await ambilData(); } catch (e) { app.innerHTML = '<p>Data belum bisa dimuat. Coba muat ulang halaman, atau hubungi kami lewat WhatsApp.</p>'; return; }
  const kats = [...new Set(d.model.map(m => m.kategori))];
  const f = (lbl, html) => `<label style="display:grid;gap:6px;font-size:13px;font-weight:600;color:#6B4A44">${lbl}${html}</label>`;
  const inp = 'height:44px;border:1px solid rgba(158,21,48,0.25);border-radius:6px;padding:0 12px;font:inherit;font-size:15px;color:#1E1412;background:#FDFAF3';
  const tab = on => 'height:40px;padding:0 14px;border-radius:6px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;' + (on ? 'background:#9E1530;color:#FFFFFF;border:1px solid #9E1530' : 'background:#FDFAF3;color:#9E1530;border:1px solid rgba(158,21,48,0.3)');

  function render() {
    const hari = Math.max(1, Math.round((new Date(S.d2) - new Date(S.d1)) / 864e5));
    let body = null, basis = '';
    if (S.mode === 'LD' && +S.ld > 0) { body = +S.ld; basis = 'dari lingkar dada'; }
    if (S.mode === 'TB' && +S.tb > 0 && +S.bb > 0) { const bmi = S.bb / Math.pow(S.tb / 100, 2); body = Math.round(80 + (bmi - 18) * 2.5); basis = 'perkiraan dari tinggi & berat'; }
    const target = body ? body + (Number(d.pengaturan.kelonggaranCm) || 10) : 0;
    const tanggalOk = S.d2 > S.d1;

    const recs = body ? d.model.filter(m => m.kategori === 'Jas' && (m.potongan === S.pot || m.potongan === 'Unisex')).map(m => {
      const us = d.unit.filter(u => u.model === m.nama && u.ld).map(u => {
        const kosong = tanggalOk && unitKosong(u, S.d1, S.d2), selisih = u.ld - target;
        return { ...u, kosong, jarak: Math.abs(selisih), fit: Math.abs(selisih) <= 2 ? 'pas' : selisih < 0 ? 'agak sempit' : 'agak longgar' };
      }).sort((a, b) => (b.kosong - a.kosong) || (a.jarak - b.jarak));
      return { m, us };
    }).filter(r => r.us.length) : [];

    const daftar = d.model.filter(m => !S.kat || m.kategori === S.kat).map(m => {
      const us = d.unit.filter(u => u.model === m.nama);
      return { m, total: us.length, kosong: us.filter(u => tanggalOk && unitKosong(u, S.d1, S.d2)).length };
    });

    app.innerHTML = `
    <section aria-label="Cari jas yang pas" style="background:#FDFAF3;border:1px solid rgba(158,21,48,0.12);border-radius:8px;padding:24px;margin-top:28px">
      <div class="panel">
        <div><h2 style="margin:0 0 14px;font-size:17px">1 · Tanggal sewa</h2>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${f('Ambil', `<input type="date" id="d1" value="${S.d1}" min="${iso(new Date())}" style="${inp}">`)}${f('Kembali', `<input type="date" id="d2" value="${S.d2}" min="${S.d1}" style="${inp}">`)}</div>
          <p style="margin:10px 0 0;font-size:14px;color:#4A3631">${tanggalOk ? `${hari} hari · hari ke-2 dst. ${Math.round((d.pengaturan.tarifHariTambahan ?? .5) * 100)}% harga` : '<b style="color:#B3001B">Tanggal kembali harus setelah tanggal ambil.</b>'}</p></div>
        <div><h2 style="margin:0 0 14px;font-size:17px">2 · Data tubuh <span style="font-weight:400;color:#6B4A44;font-size:14px">(opsional, untuk jas)</span></h2>
          <div style="display:flex;gap:8px;margin-bottom:12px"><button type="button" data-mode="TB" style="${tab(S.mode === 'TB')}">Tinggi &amp; berat</button><button type="button" data-mode="LD" style="${tab(S.mode === 'LD')}">Lingkar dada (lebih akurat)</button></div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
            ${f('Potongan', `<select id="pot" style="${inp}"><option ${S.pot === 'Pria' ? 'selected' : ''}>Pria</option><option ${S.pot === 'Wanita' ? 'selected' : ''}>Wanita</option></select>`)}
            ${S.mode === 'TB' ? f('Tinggi (cm)', `<input type="number" inputmode="numeric" id="tb" value="${S.tb}" placeholder="170" style="${inp}">`) + f('Berat (kg)', `<input type="number" inputmode="numeric" id="bb" value="${S.bb}" placeholder="65" style="${inp}">`)
              : `<div style="grid-column:span 2">${f('Lingkar dada tubuh (cm)', `<input type="number" inputmode="numeric" id="ld" value="${S.ld}" placeholder="92" style="${inp}">`)}</div>`}
          </div></div>
      </div>
      ${body ? `<div style="margin-top:18px;background:#FFFFFF;border-radius:6px;padding:14px 16px;line-height:1.6"><strong style="color:#9E1530">Perkiraan ukuranmu: ${ukuranDariLD(target, S.pot)}</strong> · target lingkar dada jas ±${target} cm (${basis}).<br>Ini hanya perkiraan. <strong>Wajib fitting di toko sebelum melakukan pembayaran.</strong></div>` : ''}
    </section>
    ${recs.length ? `<h2 style="margin:40px 0 16px;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:26px">Rekomendasi untukmu</h2>
      ${recs.map(({ m, us }) => `<div style="margin-bottom:28px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap"><h3 style="margin:0;font-size:19px">${esc(m.nama)} <span style="font-weight:400;color:#6B4A44;font-size:15px">· ${rp(m.harga)}/hari</span></h3><span style="font-size:14px;color:#4A3631">${us.filter(u => u.kosong).length} dari ${us.length} unit kosong di tanggalmu</span></div>
        <div style="display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:12px 2px 6px">${us.map((u, i) => `<div style="flex:0 0 200px;scroll-snap-align:start;background:#FDFAF3;border:1px solid ${i === 0 && u.kosong ? '#9E1530' : 'rgba(158,21,48,0.15)'};border-radius:6px;padding:10px;${u.kosong ? '' : 'opacity:.5'}">
          <div style="position:relative">${kotakFoto(m, '1 / 1')}${i === 0 && u.kosong && u.jarak <= 3 ? '<span style="position:absolute;top:8px;left:8px;background:#9E1530;color:#FFFFFF;font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px">PALING PAS</span>' : ''}</div>
          <div style="display:flex;justify-content:space-between;margin-top:10px"><strong style="font-size:17px">#${esc(u.kode)}</strong><span style="font-weight:600">${esc(u.ukuran)}</span></div>
          <p style="margin:4px 0 8px;font-size:13px;color:#4A3631">LD jas ${u.ld} cm · ${u.fit}${hargaUnit(0, u.ukuran) ? ' · +' + rp(TAMBAHAN_XL) : ''}</p>
          ${u.kosong ? `<a href="${waLink(`Halo MinJas, saya mau booking ${m.nama} kode #${u.kode} (ukuran ${u.ukuran}) untuk ${tglID(S.d1)} – ${tglID(S.d2)}. Kapan saya bisa fitting?`)}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#9E1530;color:#FFFFFF;padding:9px;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none">Jadwalkan fitting</a>` : '<p style="margin:0;font-size:13px;font-weight:600;color:#B3001B">Disewa di tanggal ini</p>'}
        </div>`).join('')}</div></div>`).join('')}` : ''}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:40px 0 16px"><h2 style="margin:0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:26px">Semua koleksi</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-kat="" style="${tab(!S.kat)}">Semua</button>${kats.map(k => `<button type="button" data-kat="${esc(k)}" style="${tab(S.kat === k)}">${esc(k)}</button>`).join('')}</div></div>
    <div class="grid">${daftar.map(({ m, total, kosong }) => `<a href="detail.html?m=${encodeURIComponent(m.nama)}&d1=${S.d1}&d2=${S.d2}" style="display:block;background:#FDFAF3;border:1px solid rgba(158,21,48,0.12);border-radius:0;overflow:hidden;color:inherit;text-decoration:none">
      ${kotakFoto(m, '4 / 5')}<div style="padding:16px"><span style="font-size:11px;font-weight:600;letter-spacing:1.5px;color:#6B4A44">${esc((m.kategori || '').toUpperCase())} · ${esc((m.potongan || '').toUpperCase())}</span>
      <h3 style="margin:6px 0 0;font-size:17px">${esc(m.nama)}</h3><p style="margin:6px 0 0;font-size:14px;color:#4A3631"><strong style="color:#9E1530">${rp(m.harga)}</strong> / hari · ${kosong}/${total} unit kosong</p></div></a>`).join('')}</div>`;

    const on = (id, k) => { const e = document.getElementById(id); if (e) e.onchange = () => { S[k] = e.value; if (k === 'd1' && S.d2 <= S.d1) S.d2 = tambahHari(S.d1, 1); render(); }; };
    on('d1', 'd1'); on('d2', 'd2'); on('pot', 'pot'); on('tb', 'tb'); on('bb', 'bb'); on('ld', 'ld');
    app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; render(); });
    app.querySelectorAll('[data-kat]').forEach(b => b.onclick = () => { S.kat = b.dataset.kat; render(); });
  }
  render();
}

/* ============ DETAIL ============ */
async function halamanDetail() {
  const app = document.getElementById('detail');
  const q = new URLSearchParams(location.search);
  const besok = tambahHari(iso(new Date()), 1);
  const S = { d1: q.get('d1') || besok, d2: q.get('d2') || tambahHari(q.get('d1') || besok, 1), uk: '' };
  let d;
  try { d = await ambilData(); } catch (e) { app.innerHTML = '<p>Data belum bisa dimuat. Coba muat ulang halaman.</p>'; return; }
  const m = d.model.find(x => x.nama === q.get('m'));
  if (!m) { app.innerHTML = '<p>Produk tidak ditemukan. <a href="katalog.html">Kembali ke katalog</a></p>'; return; }
  document.title = m.nama + ' — Sewa Jas Tanjungpinang';
  const inp = 'height:44px;border:1px solid rgba(158,21,48,0.25);border-radius:6px;padding:0 12px;font:inherit;font-size:15px;background:#FDFAF3';
  const lain = d.model.filter(x => x.nama !== m.nama && x.kategori !== m.kategori).slice(0, 3);

  function render() {
    const ok = S.d2 > S.d1, hari = Math.max(1, Math.round((new Date(S.d2) - new Date(S.d1)) / 864e5));
    const us = d.unit.filter(u => u.model === m.nama).map(u => ({ ...u, kosong: ok && unitKosong(u, S.d1, S.d2) }));
    const uks = [...new Set(us.map(u => u.ukuran))];
    const pilih = us.filter(u => u.kosong && (!S.uk || u.ukuran === S.uk));
    const hrg = hargaUnit(m.harga, S.uk || (pilih[0] && pilih[0].ukuran) || '');
    const total = hargaSewa(hrg, hari, d.pengaturan.tarifHariTambahan);
    const pesan = `Halo MinJas, saya mau booking ${m.nama}${S.uk ? ' ukuran ' + S.uk : ''}${pilih[0] ? ' (kode #' + pilih[0].kode + ')' : ''} untuk ${tglID(S.d1)} – ${tglID(S.d2)}. Kapan saya bisa fitting?`;
    app.innerHTML = `<div class="two">
      <div style="border-radius:0;overflow:hidden;border:1px solid rgba(158,21,48,0.12)">${kotakFoto(m, '4 / 5')}</div>
      <div><span style="font-size:12px;font-weight:600;letter-spacing:2px;color:#9E1530">${esc((m.kategori || '').toUpperCase())} · ${esc((m.potongan || '').toUpperCase())}</span>
        <h1 style="margin:8px 0 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:40px;line-height:1.15">${esc(m.nama)}</h1>
        ${m.deskripsi ? `<p style="margin:12px 0 0;color:#4A3631;line-height:1.6">${esc(m.deskripsi)}</p>` : ''}
        <p style="margin:16px 0 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:30px;font-weight:700;color:#9E1530">${rp(m.harga)} <span style="font-size:16px;font-weight:500;color:#6B4A44">/ hari</span></p>
        <h2 style="margin:28px 0 10px;font-size:17px">Tanggal sewa</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><input type="date" id="d1" value="${S.d1}" min="${iso(new Date())}" style="${inp}"><input type="date" id="d2" value="${S.d2}" min="${S.d1}" style="${inp}"></div>
        <h2 style="margin:24px 0 10px;font-size:17px">Pilih ukuran</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${uks.map(z => { const ada = us.some(u => u.ukuran === z && u.kosong);
          return `<button type="button" data-uk="${esc(z)}" ${ada ? '' : 'disabled'} style="min-width:56px;height:44px;padding:0 12px;border-radius:6px;font:inherit;font-weight:600;cursor:${ada ? 'pointer' : 'not-allowed'};${S.uk === z ? 'background:#9E1530;color:#FFFFFF;border:1px solid #9E1530' : 'background:#FDFAF3;color:#1E1412;border:1px solid rgba(158,21,48,0.25)'};${ada ? '' : 'opacity:.4;text-decoration:line-through'}">${esc(z)}</button>`; }).join('')}</div>
        <p style="margin:10px 0 0;font-size:14px;color:#4A3631">${ok ? `${pilih.length} unit kosong di tanggal ini` : '<b style="color:#B3001B">Tanggal kembali harus setelah tanggal ambil.</b>'} · Ragu ukuran? <a href="katalog.html">Cek rekomendasi ukuran</a></p>
        <div style="margin-top:22px;background:#FDFAF3;border:1px solid rgba(158,21,48,0.12);border-radius:6px;padding:16px 18px;display:grid;gap:8px">
          <div style="display:flex;justify-content:space-between"><span>Hari pertama${hrg > m.harga ? ' (termasuk +' + rp(TAMBAHAN_XL) + ' ukuran besar)' : ''}</span><span>${rp(hrg)}</span></div>
          ${hari > 1 ? `<div style="display:flex;justify-content:space-between"><span>${hari - 1} hari tambahan × ${rp(hrg * (d.pengaturan.tarifHariTambahan ?? .5))}</span><span>${rp(total - hrg)}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;border-top:1px solid rgba(158,21,48,0.12);padding-top:10px;font-weight:700;font-size:18px"><span>Perkiraan total</span><span style="color:#9E1530">${rp(total)}</span></div></div>
        <a href="${waLink(pesan)}" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:16px;background:#9E1530;color:#FFFFFF;padding:16px;border-radius:6px;font-weight:600;text-decoration:none;${pilih.length ? '' : 'pointer-events:none;opacity:.5'}">Booking via WhatsApp</a>
        <p style="margin:12px 0 0;font-size:14px;color:#4A3631;line-height:1.6">Wajib fitting di toko sebelum pembayaran. DP minimal 50%, sisa dibayar saat pengambilan. Ukuran XL ke atas +${rp(TAMBAHAN_XL)}/hari.${d.pengaturan.minimalDiskon ? ` Diskon ${Math.round(d.pengaturan.diskonOtomatis * 100)}% untuk total sewa ≥ ${rp(d.pengaturan.minimalDiskon)}.` : ''}</p>
      </div></div>
      ${lain.length ? `<h2 style="margin:56px 0 18px;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:26px">Lengkapi jadi satu set</h2>
      <div class="g3">${lain.map(x => `<a href="detail.html?m=${encodeURIComponent(x.nama)}&d1=${S.d1}&d2=${S.d2}" style="display:flex;gap:14px;align-items:center;background:#FDFAF3;border:1px solid rgba(158,21,48,0.12);border-radius:6px;padding:12px;color:inherit;text-decoration:none"><div style="width:72px;flex:none;border-radius:0;overflow:hidden">${kotakFoto(x, '1 / 1')}</div><div><strong style="display:block">${esc(x.nama)}</strong><span style="font-size:14px;color:#4A3631">${rp(x.harga)} / hari</span></div></a>`).join('')}</div>` : ''}`;
    const on = (id, k) => { const e = document.getElementById(id); e.onchange = () => { S[k] = e.value; if (k === 'd1' && S.d2 <= S.d1) S.d2 = tambahHari(S.d1, 1); render(); }; };
    on('d1', 'd1'); on('d2', 'd2');
    app.querySelectorAll('[data-uk]').forEach(b => b.onclick = () => { S.uk = S.uk === b.dataset.uk ? '' : b.dataset.uk; render(); });
  }
  render();
}
