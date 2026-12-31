// Stüdyo: videoları videolar/ klasöründen okur. O klasöre yalnız "duzelt" işlemi (Kaydet düğmesi) ve onun geri alınması yazar.
// Fikirler, adımlar, tarihler ve kurallar veri/studyo/kayit.json içindedir. Adımların tanımı: adimlar.json.
'use strict';
const fs = require('fs'), path = require('path');
const PLAT = ['yt', 'shorts', 'ig', 'tt', 'x'], RESIM = /\.(png|jpe?g|webp)$/i, FILM = /\.(mp4|mov|mkv|webm|m4v)$/i;
const hata = (m, kod = 400) => Object.assign(new Error(m), { kod });
const metin = x => typeof x === 'string' && x.trim() !== '';
const dosyaOku = f => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'); } catch { return ''; } };
const icerik = d => { try { return fs.readdirSync(d); } catch { return []; } };

const kucuk = x => x.toLocaleLowerCase('tr');
// "## Kapak" başlığının altı, bir sonraki "## " başlığına kadar: [baş, son] ya da null. Okuma da yazma da bunu kullanır.
function bolumYeri(m, ad) {
  for (const b of m.matchAll(/^## +(.*)$/gm)) if (kucuk(b[1].trim()).startsWith(kucuk(ad))) { const i = b.index + b[0].length, j = m.slice(i).search(/\n## +/); return [i, j < 0 ? m.length : i + j]; }
  return null;
}
const bolum = (m, ad) => { const y = bolumYeri(m, ad); return y ? m.slice(...y) : ''; };
const ilk = (r, m) => (r.exec(m) || [])[1]?.trim() || '';

// Paket dosyalarındaki yazılar: nerede durur (dosya, bölüm, r) ve nasıl yazılır (kalip; e = eski hali).
const ALINTI = /^>.*(?:\n+>.*)*/m, alinti = m => (ALINTI.exec(m)?.[0] || '').split('\n').filter(l => l[0] === '>').map(l => l.replace(/^> ?/, '')).join('\n').trim();
const alintiAlan = (bolum, baslik = bolum) => ({ dosya: 'kisa-paket.md', bolum, baslik, r: ALINTI, kalip: x => x.split('\n').map(l => l ? '> ' + l : '>').join('\n') });
const ALAN = {
  baslik: { dosya: 'paket.md', bolum: 'Başlık', tek: true, r: /Önerim:\s*\*\*(.+?)\*\*/, kalip: x => `Önerim: **${x}**` },
  kapakYazi: { dosya: 'paket.md', bolum: 'Kapak', tek: true, r: /Yazı:\s*\*\*(.+?)\*\*/, kalip: x => `Yazı: **${x}**` },
  acik: {
    yt: { dosya: 'paket.md', bolum: 'Açıklama', r: /```[^\n]*\n([\s\S]*?)```/, kalip: (x, e = '```') => `${e.split('\n')[0]}\n${x}\n\`\`\`` },
    shorts: alintiAlan('YouTube Shorts'), ig: alintiAlan('Instagram', 'Instagram Reels'), tt: alintiAlan('TikTok'), x: alintiAlan('X')
  }
};
const deger = (a, m) => ilk(a.r, bolum(m, a.bolum));
function yerlestir(m, a, x) { // yazıyı bölümündeki yerine koyar; bölüm ya da yer yoksa açar, gerisine dokunmaz
  const y = bolumYeri(m, a.bolum); if (!y) return `${m.trimEnd()}\n\n## ${a.baslik || a.bolum}\n${a.kalip(x)}\n`.trimStart();
  const b = m.slice(...y), e = a.r.exec(b);
  return m.slice(0, y[0]) + (e ? b.slice(0, e.index) + a.kalip(x, e[0]) + b.slice(e.index + e[0].length) : `${b.trimEnd()}\n\n${a.kalip(x)}\n`) + m.slice(y[1]);
}
const SATIR = /^(\|\s*\d+\s*\|\s*)([^|\n]+?)(\s*\|.*)$/gm; // Shorts tablosu: | 1 | Kesit | ...
const shortsOku = m => [...bolum(m, 'Shorts').matchAll(SATIR)].map(e => e[2]), yedekOku = m => bolum(m, 'Başlık').split('\n').filter(l => /^- /.test(l)).map(l => l.slice(2).trim());
const bolumDegis = (m, ad, f) => { const y = bolumYeri(m, ad); return y ? m.slice(0, y[0]) + f(m.slice(...y)) + m.slice(y[1]) : `${m.trimEnd()}\n\n## ${ad}${f('')}`.trimStart(); };
const sonaEkle = (b, r, satir, bos) => { const L = [...b.matchAll(r)], e = L.at(-1); if (!e) return `${b.trimEnd()}\n\n${bos}\n`; const i = e.index + e[0].length; return b.slice(0, i) + '\n' + satir(e, L.length) + b.slice(i); };
const yedekEkle = (m, x) => bolumDegis(m, 'Başlık', b => sonaEkle(b, /^- .*$/gm, () => '- ' + x, 'Yedekler:\n- ' + x));
const shortsEkle = (m, x) => bolumDegis(m, 'Shorts', b => sonaEkle(b, SATIR, (e, n) => `| ${n + 1} | ${x} |` + '  |'.repeat(Math.max(0, e[3].split('|').length - 2)), `| # | Kesit |\n| --- | --- |\n| 1 | ${x} |`));

// Okunacak metin ilk "## " başlığından başlar; üstündeki durum ve notlar olduğu gibi kalır.
const metinBasi = m => { const i = m.search(/^## /m); return i < 0 ? (/^\s*# .*\n?/.exec(m)?.[0].length || 0) : i; };
function metinKoy(m, x) {
  if (!/^## /.test(x) && (/^## /m.test(m) || /^## /m.test(x))) x = '## Metin\n' + x; // yoksa başlıksız ilk satırlar notlardan sayılıp görünmezdi
  const bas = m.slice(0, metinBasi(m)); return (bas && !bas.endsWith('\n') ? bas + '\n\n' : bas) + x + (/\s+$/.exec(m)?.[0] || '\n');
}
// Kısa metin başlık ve durum satırından sonra başlar, ilk "## " başlığında biter.
const kisaYeri = m => { const i = /^\s*(?:# .*(?:\n+|$))?(?:(?:\*\*)?Durum:.*(?:\n+|$))?/.exec(m)[0].length, j = m.search(/^## /m); return [j < 0 ? i : Math.min(i, j), j < 0 ? m.length : j]; };
const kisaKoy = (m, x) => { const [i, j] = kisaYeri(m); return m.slice(0, i) + x + '\n' + (j < m.length ? '\n' : '') + m.slice(j); };

function paketOku({ metinMd, paket, kisaMetin, kisaPaket }) {
  const oneri = deger(ALAN.baslik, paket), A = ALAN.acik;
  const acik = { yt: deger(A.yt, paket), ...Object.fromEntries(['shorts', 'ig', 'tt', 'x'].map(p => [p, alinti(bolum(kisaPaket, A[p].bolum))])) };
  return {
    ad: oneri || ilk(/Çalışma başlığı:\*\*\s*(.+)/, metinMd) || ilk(/^# (?:Metin: )?(.+?)(?:: okunacak metin.*)?$/m, metinMd),
    basliklar: [oneri, ...yedekOku(paket)].filter(Boolean),
    kapakYazi: deger(ALAN.kapakYazi, paket),
    acik: Object.fromEntries(Object.entries(acik).filter(([, m]) => m)),
    shorts: shortsOku(paket),
    metin: metinMd.slice(metinBasi(metinMd)).trim(), kisaMetin: kisaMetin.slice(...kisaYeri(kisaMetin)).trim()
  };
}

module.exports = ({ veri, kok }) => {
  const KLASOR = path.join(veri, 'studyo'), DOSYA = path.join(KLASOR, 'kayit.json'), YEDEK = path.join(KLASOR, 'yedek'), VIDEO = path.join(kok, 'videolar');
  const adimlar = () => JSON.parse(dosyaOku(path.join(__dirname, 'adimlar.json')));
  let son = null; // son değişiklikten önceki ve sonraki hali, "Geri al" için

  function kayit() {
    const s = dosyaOku(DOSYA); let k = {};
    if (s) try { k = JSON.parse(s); } catch { throw hata('studyo/kayit.json okunamadı, yazımı bozuk.'); }
    return { ...k, videolar: k.videolar || {}, planlar: k.planlar || [], kurallar: { yasak: [], selam: '', plat: PLAT, ...k.kurallar } };
  }
  function yaz(s) { fs.mkdirSync(KLASOR, { recursive: true }); fs.writeFileSync(DOSYA + '.tmp', s); fs.renameSync(DOSYA + '.tmp', DOSYA); }

  // Video dosyasına yazma: önce eski hali veri/studyo/yedek/<video>/ içine kopyalanır, kopya olmazsa yazılmaz.
  function yedekle(y, b) {
    const d = path.join(YEDEK, path.basename(path.dirname(y))), z = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 23); let n = 1, f;
    fs.mkdirSync(d, { recursive: true }); do f = path.join(d, `${z}${n > 1 ? '-' + n : ''}_${path.basename(y)}`); while (fs.existsSync(f) && ++n);
    fs.writeFileSync(f, b, { flag: 'wx' });
  }
  const ham = y => { try { return fs.readFileSync(y); } catch (e) { if (e.code === 'ENOENT') return null; throw hata('Dosya okunamadı. Başka bir program kullanıyor olabilir.'); } };
  function koy(y, b) {
    try { fs.writeFileSync(y + '.tmp', b); fs.renameSync(y + '.tmp', y); } catch (e) { console.error(e); try { fs.unlinkSync(y + '.tmp'); } catch { } throw hata('Dosyaya yazılamadı. Başka bir program kullanıyor olabilir.'); }
  }
  function dosyaDegis(kl, ad, f) {
    const y = path.join(VIDEO, kl, ad), once = ham(y); let s;
    try { s = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(once || Buffer.alloc(0)); } catch { throw hata('Bu dosya UTF-8 değil, bozulmasın diye yazılmadı.'); }
    const bom = s[0] === '\uFEFF' ? '\uFEFF' : '', crlf = s.includes('\r\n'), m = f(s.slice(bom.length).replace(/\r\n/g, '\n')), sonra = Buffer.from(bom + (crlf ? m.replace(/\n/g, '\r\n') : m));
    if (once) { if (once.equals(sonra)) return null; yedekle(y, once); }
    koy(y, sonra); return { y, once, sonra };
  }
  function dosyaGeri({ y, once, sonra }) {
    if (!ham(y)?.equals(sonra)) throw hata('Geri alınamadı, dosya bu arada değişmiş.', 409);
    yedekle(y, sonra); if (once) koy(y, once); else fs.unlinkSync(y);
  }

  // Yalnız .gitkeep, README ya da calisma/ olan klasör video sayılmaz: metin.md, kisa-metin.md ya da ses/ gerekir.
  const klasorler = () => icerik(VIDEO).filter(a => /^\d{4}-\d\d-\d\d_/.test(a) && ['metin.md', 'kisa-metin.md', 'ses'].some(f => fs.existsSync(path.join(VIDEO, a, f)))).reverse(); // yeni olan önce
  const enYeni = (a, alt, tur) => icerik(path.join(VIDEO, a, alt)).filter(f => tur.test(f)).map(f => { const y = path.join(VIDEO, a, alt, f); return { y, t: fs.statSync(y).mtimeMs }; }).sort((x, y) => y.t - x.t)[0];
  const kapakBul = a => enYeni(a, 'thumbnail', RESIM), filmBul = a => enYeni(a, 'cikti', FILM); // bitmiş video cikti/ içindedir
  // Kısa videonun metni kisa-metin.md'dir. "kisa" ile başlayan dosyalar uzun videonun adımını ilerletmez.
  const bitti = (b, a, kisa) => !!b && (b.dosya ? fs.existsSync(path.join(VIDEO, a, (kisa ? 'kisa-' : '') + b.dosya)) : icerik(path.join(VIDEO, a, b.klasor)).some(f => (kisa || !/^kisa/i.test(f)) && b.uzanti.includes(path.extname(f).slice(1).toLowerCase())));

  function video(id, v, A) {
    const kl = v.klasor, yer = i => Math.max(0, A.findIndex(a => a.id === i));
    const o = d => dosyaOku(path.join(VIDEO, kl, d));
    const p = paketOku(kl ? { metinMd: o('metin.md'), paket: o('paket.md'), kisaMetin: o('kisa-metin.md'), kisaPaket: o('kisa-paket.md') } : { metinMd: '', paket: '', kisaMetin: '', kisaPaket: '' });
    const tur = v.tur || (p.metin && !p.kisaMetin ? 'uzun' : 'kisa'), film = kl && filmBul(kl); // seçilmediyse klasörde hangi metin varsa o
    const gor = kl ? Math.min(A.length - 1, A.findLastIndex(a => bitti(a.biter, kl, tur === 'kisa')) + 1) : 0;
    // Elle seçilen adım geçerlidir; sonradan klasöre yeni dosya gelirse adım kendiliğinden ilerler.
    const n = !A.some(a => a.id === v.adim) ? gor : gor > yer(v.gorulen) ? Math.max(gor, yer(v.adim)) : yer(v.adim), kapak = kl && kapakBul(kl);
    return {
      id, klasor: kl || '', tur, film: film ? path.basename(film.y) : '', gizli: !!v.gizli, fikir: v.fikir || '', adim: n, gorulen: A[gor].id, kim: (v.kimAdim === A[n].id ? v.kim : A[n].kim) === 'claude' ? 'claude' : 'sen',
      ad: v.baslik || p.ad || v.ad || (kl ? kl.slice(11).replace(/[-_]+/g, ' ') : 'Adsız'), secili: !!v.baslik, basliklar: [...new Set([...p.basliklar, ...(v.basliklar || [])])],
      metin: p.metin || v.metin || '', metinDosyada: !!p.metin, kisaMetin: p.kisaMetin, kapak: kapak ? Math.round(kapak.t) : 0, kapakYazi: p.kapakYazi || v.kapakYazi || '', kapakDosyada: !!p.kapakYazi,
      acik: { ...v.acik, ...p.acik }, acikDosyada: Object.keys(p.acik), tik: v.tik || {}, shorts: [...new Set([...p.shorts, ...(v.shorts || [])])]
    };
  }
  // Fikre "klasor" yazılınca fikir o klasörün videosu olur, ikinci kez listelenmez.
  function kayitlar(k) {
    const bagli = new Set(Object.values(k.videolar).map(v => v.klasor).filter(Boolean)), R = {};
    for (const a of klasorler()) if (!bagli.has(a) || k.videolar[a]) R[a] = { ...k.videolar[a], klasor: a };
    for (const [id, v] of Object.entries(k.videolar)) if (id.startsWith('f-')) R[id] = v;
    return R;
  }
  function oku() {
    const k = kayit(), A = adimlar(), videolar = Object.entries(kayitlar(k)).map(([id, v]) => video(id, v, A)), var_ = new Set(videolar.map(v => v.id));
    return { adimlar: A, videolar, planlar: k.planlar.filter(p => var_.has(p.v)), kurallar: k.kurallar };
  }

  const kisalt = (x, n) => { if (typeof x !== 'string') throw hata('Bozuk istek'); return x.trim().slice(0, n); };
  // Dosyanın düzenini bozacak yazı kaydedilmez.
  function temizMi(x, tek, tablo) {
    const y = tek && x.includes('\n') ? 'Alt satır' : tek && x.includes('**') ? '**' : tablo && x.includes('|') ? '|' : x.includes('```') ? '```' : /^## /m.test(x) ? 'Satır başında ##' : '';
    if (y) throw hata(`${y} burada kullanılamaz.`); return x;
  }
  // Ekrandaki bir yazıyı değiştirir. "once" kullanıcının gördüğü hali: dosyada artık başka bir şey yazıyorsa ezmez, şimdiki halini döndürür.
  function duzelt(k, id, w, o, g) {
    if (typeof g.deger !== 'string' || typeof g.once !== 'string') throw hata('Bozuk istek');
    const x = g.deger.replace(/\r\n?/g, '\n').trim(), once = g.once; if (!x) throw hata('Boş bırakma.'); if (x.length > 200000) throw hata('Çok uzun.');
    const degis = (ad, bos, f) => o.klasor ? dosyaDegis(o.klasor, ad, m => f(m || bos)) : null, cakisma = simdi => { throw Object.assign(hata('Bu yazı bu arada başka yerden değişmiş.', 409), { simdi }); };
    if (g.alan === 'baslik' || g.alan === 'shorts') {
      const L = g.alan === 'baslik' ? [...o.basliklar, o.ad] : o.shorts, kayitta = w[g.alan === 'baslik' ? 'basliklar' : 'shorts'] || []; let d = null;
      if (!L.includes(once)) cakisma(''); if (x === once) return null; if (L.includes(x)) throw hata('Bu zaten var.');
      temizMi(x, true, g.alan === 'shorts');
      if (o.klasor) { const m = dosyaOku(path.join(VIDEO, o.klasor, 'paket.md')), y = g.alan === 'baslik' ? yedekOku(m) : shortsOku(m);
        if (y.includes(once)) d = degis('paket.md', '', m => g.alan === 'baslik' ? bolumDegis(m, 'Başlık', b => b.split('\n').map(l => /^- /.test(l) && l.slice(2).trim() === once ? '- ' + x : l).join('\n')) : bolumDegis(m, 'Shorts', b => b.replace(SATIR, (h, a, s, c) => s === once ? a + x + c : h)));
        else if (g.alan === 'baslik' && !kayitta.includes(once)) d = degis('paket.md', `# Paket: ${x}\n`, m => yerlestir(m, ALAN.baslik, x)); }
      const i = kayitta.indexOf(once); if (i >= 0) kayitta[i] = x;
      if (g.alan === 'baslik') { if (w.baslik === once) w.baslik = x; else if (!o.klasor && i < 0) w.baslik = x; } else for (const p of k.planlar) if (p.v === id && p.ad === once) p.ad = x;
      return d;
    }
    if (!o.klasor) throw hata('Bozuk istek');
    const simdi = g.alan === 'acik' && Object.hasOwn(ALAN.acik, g.alt) ? o.acik[g.alt] || '' : ['metin', 'kisaMetin', 'kapakYazi'].includes(g.alan) ? o[g.alan] : null;
    if (simdi === null) throw hata('Bozuk istek'); if (simdi !== once) cakisma(simdi);
    if (g.alan === 'metin') return degis('metin.md', `# Metin: ${o.ad}\n\n`, m => metinKoy(m, x));
    if (g.alan === 'kisaMetin') return degis('kisa-metin.md', '# Kısa dikey video: okunacak metin\n\n', m => kisaKoy(m, temizMi(x)));
    const a = g.alan === 'acik' ? ALAN.acik[g.alt] : ALAN.kapakYazi; temizMi(x, a.tek); return degis(a.dosya, `# Paket: ${o.ad}\n`, m => yerlestir(m, a, x));
  }
  function yap(g) {
    if (g.islem === 'geri') { if (!son || dosyaOku(DOSYA) !== son.sonra) throw hata('Geri alınamadı, kayıt bu arada değişmiş.', 409); if (son.dosya) dosyaGeri(son.dosya); yaz(son.once); son = null; return {}; }
    const k = kayit(), once = JSON.stringify(k, null, 2) + '\n', R = kayitlar(k), A = adimlar(); let id = g.id, dosya = null;
    const v = () => { if (!Object.hasOwn(R, id)) throw hata('Bulunamadı', 404); if (id.startsWith('f-')) return k.videolar[id]; return k.videolar[id] ||= {}; };
    const dolu = (x, n) => { const s = kisalt(x, n); if (!s) throw hata('Boş bırakma.'); return s; };
    switch (g.islem) {
      case 'fikir': { const f = dolu(g.deger, 300); let n = 1; while (k.videolar[`f-${n}`]) n++; id = `f-${n}`; k.videolar[id] = { ad: f.length > 60 ? f.slice(0, 57).replace(/\s+\S*$/, '') + '…' : f, fikir: f }; break; }
      case 'adim': if (!A.some(a => a.id === g.deger)) throw hata('Bozuk istek'); Object.assign(v(), { adim: g.deger, gorulen: video(id, R[id], A).gorulen }); break;
      case 'kim': if (!['sen', 'claude'].includes(g.deger)) throw hata('Bozuk istek'); Object.assign(v(), { kim: g.deger, kimAdim: A[video(id, R[id], A).adim].id }); break;
      case 'tur': if (!['kisa', 'uzun'].includes(g.deger)) throw hata('Bozuk istek'); v().tur = g.deger; break;
      case 'not': v().fikir = kisalt(g.deger, 2000); break;
      case 'metin': v().metin = kisalt(g.deger, 60000); break;
      case 'kapakYazi': v().kapakYazi = kisalt(g.deger, 40); break;
      case 'acik': if (!PLAT.includes(g.alt)) throw hata('Bozuk istek'); (v().acik ||= {})[g.alt] = kisalt(g.deger, 5000); break;
      case 'tik': { const t = v().tik ||= {}, a = kisalt(g.alt, 200); if (!A.some(x => (x.kontrol || []).some(c => `${x.id}: ${c}` === a))) throw hata('Bozuk istek'); if (g.deger) t[a] = true; else delete t[a]; break; }
      case 'baslik': { const b = dolu(g.deger, 100), w = v(), o = video(id, R[id], A); if (o.klasor && !o.basliklar.includes(b) && b !== o.ad) dosya = dosyaDegis(o.klasor, 'paket.md', m => yedekEkle(m || `# Paket: ${o.ad}\n`, temizMi(b, true))); else if (!o.klasor && !o.basliklar.includes(b)) (w.basliklar ||= []).push(b); if (w.baslik && !o.basliklar.includes(w.baslik)) (w.basliklar ||= []).push(w.baslik); w.baslik = b; break; } // dosyada olmayan eski seçim listede kalır
      case 'shorts': { const w = v(), s = dolu(g.deger, 80), o = video(id, R[id], A); if (o.shorts.includes(s)) break; if (o.klasor) dosya = dosyaDegis(o.klasor, 'paket.md', m => shortsEkle(m || `# Paket: ${o.ad}\n`, temizMi(s, true, true))); else (w.shorts ||= []).push(s); break; }
      case 'duzelt': dosya = duzelt(k, id, v(), video(id, R[id], A), g); break;
      case 'gizle': v().gizli = true; break;
      case 'goster': delete v().gizli; break;
      case 'plan': {
        v(); const t = g.t; if (!PLAT.includes(g.p) || !/^\d{4}-\d\d-\d\d$/.test(t) || Number.isNaN(Date.parse(t))) throw hata('Tarihi kontrol et.');
        const p = k.planlar.find(p => p.id === g.plan); if (g.plan && !p) throw hata('Bu yayın değişmiş.', 409);
        if (p) Object.assign(p, { p: g.p, t }); else k.planlar.push({ id: `p-${Math.max(0, ...k.planlar.map(p => +p.id.slice(2) || 0)) + 1}`, v: id, p: g.p, t, ...(metin(g.ad) ? { ad: kisalt(g.ad, 80) } : {}) }); break;
      }
      case 'plansil': k.planlar = k.planlar.filter(p => p.id !== g.plan); break;
      case 'kural':
        if (g.alt === 'selam') k.kurallar.selam = kisalt(g.deger, 300);
        else if (g.alt === 'yasak') k.kurallar.yasak = [...new Set(kisalt(g.deger, 2000).split(',').map(s => s.trim()).filter(Boolean))];
        else if (g.alt === 'plat' && PLAT.includes(g.deger)) { const L = k.kurallar.plat, S = PLAT.filter(p => p === g.deger ? !L.includes(p) : L.includes(p)); if (!S.length) throw hata('En az bir yer kalsın.'); k.kurallar.plat = S; }
        else throw hata('Bozuk istek'); break;
      default: throw hata('Bozuk istek');
    }
    const sonra = JSON.stringify(k, null, 2) + '\n'; yaz(sonra); son = { once, sonra, dosya }; return { id };
  }
  const klasor = id => { const v = kayitlar(kayit())[id]; return v?.klasor && fs.existsSync(path.join(VIDEO, v.klasor)) ? path.join(VIDEO, v.klasor) : null; };
  return { oku, yap, klasor, film: id => { const k = klasor(id); return k && filmBul(path.basename(k))?.y; }, kapak: id => { const k = klasor(id); return k && kapakBul(path.basename(k))?.y; } };
};
module.exports.paketOku = paketOku;
