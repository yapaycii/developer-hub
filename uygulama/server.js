// Developer Hub: yalnız bu bilgisayardan açılan yerel sunucu. Paket kurulumu gerektirmez.
// Her iş veri/ içinde bir JSON dosyasıdır; Claude da aynı dosyaları düzenler (biçimi README.md içinde).
'use strict';
const http = require('http'), os = require('os'), crypto = require('crypto'), fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const { klasorOku, simgeBul, yayin, yayinKaydi, tazele, sorulamadi } = require('./depo.js');

const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const PORT = +arg('port') || 4200, VERI = path.resolve(arg('veri') || path.join(__dirname, '..', 'veri')), UYG = path.join(__dirname, '..'), PUB = path.join(__dirname, 'public');
// Göreli yollar ve videolar/ nereden aranır: uygulama bir çalışma alanının uygulamalar/ klasöründeyse o alan, değilse uygulamanın kendi klasörü.
const ALAN = path.join(UYG, '..', '..'), KOK = path.resolve(arg('kok') || (['uygulamalar', 'videolar'].every(k => fs.existsSync(path.join(ALAN, k))) ? ALAN : UYG));
fs.mkdirSync(VERI, { recursive: true }); yayinKaydi(path.join(VERI, '_yayin.json'));
const studyo = require('./studyo.js')({ veri: VERI, kok: KOK });

// Kodun hali: güncellenmiş program açılınca arkada kalan eskisinin yerine geçer.
const KOD = fs.readdirSync(__dirname).filter(f => f.endsWith('.js')).map(f => fs.statSync(path.join(__dirname, f)).mtimeMs).join();

// Dil ve son görünüm. İlk açılışta paketin dili yazılır (İngilizce pakette 'en' olur, paketle.py).
const ILKDIL = 'tr';
const AYAR = path.join(VERI, '_ayar.json');
function ayarOku() { try { return JSON.parse(fs.readFileSync(AYAR, 'utf8')); } catch { return {}; } }
function ayarYaz(g) {
  const v = ayarOku(); if (['en', 'tr'].includes(g.dil)) v.dil = g.dil; if (['hepsi', 'ofis'].includes(g.gorunum)) v.gorunum = g.gorunum;
  fs.writeFileSync(AYAR + '.tmp', JSON.stringify(v) + '\n'); fs.renameSync(AYAR + '.tmp', AYAR);
}
if (!fs.existsSync(AYAR)) ayarYaz({ dil: ILKDIL });

const hata = (m, kod = 400) => Object.assign(new Error(m), { kod });
const ID = /^[a-z0-9-]{1,60}$/, dosya = id => { if (!ID.test(id)) throw hata('Bulunamadı', 404); return path.join(VERI, id + '.json'); };
const metin = x => typeof x === 'string' && x.trim() !== '', liste = x => Array.isArray(x) ? x : [];
function oku(id) {
  const f = dosya(id); if (!fs.existsSync(f)) throw hata('Bulunamadı', 404);
  let v; try { v = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { throw hata(`${id}.json okunamadı, yazımı bozuk.`); }
  if (!v || !metin(v.ad)) throw hata(`${id}.json okunamadı, adı yok.`);
  const is = x => ({ is: String(x.is), kim: x.kim === 'claude' ? 'claude' : 'sen' });
  return { ...v, sira: liste(v.sira).filter(x => metin(x?.is)).map(is), denenmedi: liste(v.denenmedi).filter(metin), biten: liste(v.biten).filter(x => metin(x?.is) && Number.isFinite(Date.parse(x.an))) };
}
const yaz = (id, v) => { const f = dosya(id); fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2) + '\n'); fs.renameSync(f + '.tmp', f); };
const idler = () => fs.readdirSync(VERI).filter(f => f.endsWith('.json') && ID.test(f.slice(0, -5))).map(f => f.slice(0, -5));
// "klasor" bir yol ya da yol listesi: adı değişecek klasörün iki adı da yazılabilir, var olan ilki kullanılır.
const klasorBul = v => [].concat(v.klasor || []).filter(metin).map(k => path.resolve(KOK, k)).find(k => fs.existsSync(k)) || null;

// Klasörü git'e sormak yarım saniyeyi geçiyor. Düğmeye basınca klasör değişmediği için son bilgi kullanılır, ekran beklemez.
const okunan = new Map();
function klasor(k, yas) { const e = okunan.get(k); if (e && Date.now() - e.t < yas) return e.p; const p = klasorOku(k); okunan.set(k, { t: Date.now(), p }); return p; }
async function birIs(id, yas) {
  let v; try { v = oku(id); } catch (e) { return { id, ad: id, hata: e.message, sira: [], denenmedi: [], yapilan: [] }; }
  if (v.gizli) return null;
  const k = klasorBul(v), g = k ? await klasor(k, yas) : null;
  // "bolumler": ayrı klasörde duran ama bu uygulamanın parçası olan işler (ör. bir uygulamanın eklentisi).
  const bolum = (await Promise.all(liste(v.bolumler).filter(metin).map(b => path.resolve(KOK, b)).filter(b => fs.existsSync(b)).map(b => klasor(b, yas)))).flatMap(b => b.isler);
  const yapilan = [...(g ? g.isler : []), ...bolum, ...v.biten.map(x => ({ an: Date.parse(x.an), is: x.is, elle: x.an }))].sort((a, b) => b.an - a.an);
  return {
    id, ad: v.ad, sira: v.sira, denenmedi: v.denenmedi, yapilan, klasor: !!k, klasorYok: metin([].concat(v.klasor || [])[0]) && !k, simge: !!(k && simgeBul(k)),
    baglanti: metin(v.baglanti) && /^https:\/\//.test(v.baglanti) ? v.baglanti : g?.github ? `https://github.com/${g.github}` : '',
    surum: g?.surum || '', yayinSurum: g?.yayinSurum || '', kirli: g?.kirli || 0, durum: g?.durum || { tur: metin(v.durum) ? 'elle' : 'yok', yazi: v.durum || '', bekleyen: 0 }
  };
}
const hepsi = async (yas = 5e3) => (await Promise.all(idler().map(id => birIs(id, yas)))).filter(Boolean).sort((a, b) => (b.yapilan[0]?.an || 0) - (a.yapilan[0]?.an || 0));

const kimlik = ad => ad.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => 'cgiosu'['çğıöşü'.indexOf(c)]).normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'is';
const altlar = d => { try { return fs.readdirSync(path.join(KOK, d), { withFileTypes: true }).filter(e => e.isDirectory() && !/^[_.]/.test(e.name)).map(e => `${d}/${e.name}`); } catch { return []; } };
function adaylar() {
  const var_ = new Set(idler().flatMap(id => { try { const v = oku(id); return v.gizli ? [] : [].concat(v.klasor || [], liste(v.bolumler).filter(metin)).map(k => path.resolve(KOK, k).toLowerCase()); } catch { return []; } }));
  return [...altlar('uygulamalar'), 'site', ...altlar('videolar')].filter(k => fs.existsSync(path.join(KOK, k)) && !var_.has(path.resolve(KOK, k).toLowerCase()));
}
function ekle({ klasor, ad }) {
  let k = klasor;
  if (k) { if (!adaylar().includes(k)) throw hata('Bu klasör listede yok.'); }
  else { if (!metin(ad)) throw hata('Bir ad yaz.'); ad = ad.trim().replace(/^"|"$/g, '').slice(0, 200); if (/^([a-z]:)?[\\/]/i.test(ad)) { if (!fs.existsSync(ad) || !fs.statSync(ad).isDirectory()) throw hata('Klasör bulunamadı.'); k = ad; } }
  const yol = k && path.resolve(KOK, k).toLowerCase();
  // Listeden çıkarılan iş aynı klasörle ya da adla geri eklenirse notlarıyla döner.
  for (const id of idler()) { let v; try { v = oku(id); } catch { continue; } if (k ? [].concat(v.klasor || []).some(x => path.resolve(KOK, x).toLowerCase() === yol) : v.ad === ad) { if (!v.gizli) throw hata('Bu zaten listede.'); delete v.gizli; yaz(id, v); return id; } }
  const isim = k ? path.basename(k).replace(/^\d{4}-\d\d-\d\d_/, '').replace(/[-_]+/g, ' ').replace(/(^|\s)\S/g, c => c.toLocaleUpperCase('tr')) : ad;
  const t = kimlik(isim); let id = t, n = 2; while (['hepsi', 'studyo', 'ofis', 'ayarlar'].includes(id) || fs.existsSync(dosya(id))) id = `${t}-${n++}`;
  yaz(id, { ad: isim, ...(k ? { klasor: k } : {}), sira: [], denenmedi: [], biten: [] }); return id;
}
// İşler sırasıyla değil metniyle bulunur: Claude dosyayı aynı anda değiştirmiş olabilir.
function degistir(g) {
  const v = oku(g.id), is = metin(g.is) ? g.is.trim().slice(0, 300) : '', i = v.sira.findIndex(x => x.is === g.is), bul = () => { if (i < 0) throw hata('Bu iş değişmiş. Liste yenilendi.', 409); };
  switch (g.islem) {
    case 'yaz': if (!is) throw hata('Bir iş yaz.'); if (v.sira.some(x => x.is === is)) throw hata('Bu iş zaten sırada.'); v.sira.push({ is, kim: 'sen' }); break;
    case 'kim': bul(); v.sira[i].kim = v.sira[i].kim === 'claude' ? 'sen' : 'claude'; break;
    case 'bitir': bul(); v.biten.push({ is: v.sira[i].is, kim: v.sira[i].kim, yer: i, an: new Date().toISOString() }); v.sira.splice(i, 1); break;
    case 'geri': { const j = v.biten.findLastIndex(x => x.is === g.is); if (j < 0) throw hata('Geri alınamadı.', 409); const [b] = v.biten.splice(j, 1); v.sira.splice(b.yer ?? v.sira.length, 0, { is: b.is, kim: b.kim === 'claude' ? 'claude' : 'sen' }); break; }
    case 'cikar': v.gizli = true; break;
    case 'gerikoy': delete v.gizli; break;
    default: throw hata('Bozuk istek');
  }
  yaz(g.id, v);
}

/* ---------- güncelleme ve kaldırma: paket yalnız bu deponun sürüm sayfasından iner ---------- */
const SURUM = JSON.parse(fs.readFileSync(path.join(__dirname, 'surum.json'), 'utf8')).surum, DEPO = 'yapaycii/developer-hub', ZIP = 'Developer-Hub.zip', EXE = path.join(UYG, 'Developer Hub.exe');
const TEST = process.env.YAPAYCI_TEST, WIN = process.platform === 'win32'; // YAPAYCI_TEST: denemede kısayollar ve pencere kaydı o klasördedir
const yeniMi = (a, b) => { const [x, y] = [a, b].map(s => String(s).split('.').map(Number)); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
// Git deposundan çalışan geliştirme kopyası kendini güncellemez ve kaldırmaz.
const kurulu = () => WIN && fs.existsSync(EXE) && !fs.existsSync(path.join(UYG, '.git'));
async function guncellemeBak(taze) {
  if (!kurulu()) return { surum: SURUM, kurulu: false, yeni: null };
  if (taze) tazele(); const y = await yayin(DEPO); if (taze && sorulamadi(DEPO)) throw hata('Güncelleme bilgisi alınamadı. İnternet bağlantını kontrol et ya da bir saat sonra yeniden dene.', 502);
  return { surum: SURUM, kurulu: true, yeni: y && /^\d+\.\d+\.\d+$/.test(y.surum) && yeniMi(y.surum, SURUM) ? { surum: y.surum, notlar: (ayarOku().dil === 'en' && y.notEn) || y.not || '' } : null };
}
// Betik uygulamayla birlikte kapanmasın diye Start-Process ile ayrı açılır; yollar ortam değişkeninden gelir.
const betik = (ps, ek, env) => new Promise((tamam, red) => spawn('powershell.exe', ['-NoProfile', '-Command', `Start-Process powershell.exe -WindowStyle Hidden -ErrorAction Stop -WorkingDirectory $env:TEMP -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "{0}" -Kok "{1}" -Port ${PORT}${ek}' -f $env:DH_PS, $env:DH_KOK, $env:DH_A, $env:DH_B)`], { stdio: 'ignore', windowsHide: true, env: { ...process.env, DH_PS: ps, DH_KOK: path.resolve(UYG), ...env } })
  .on('error', red).on('exit', k => k ? red(hata('Başlatılamadı. Yeniden dene.', 500)) : tamam()));
async function guncelle() {
  if (!kurulu()) throw hata('Bu kopya güncellenemez.');
  const al = async (u, sure) => { const r = await fetch(u, { headers: { 'User-Agent': 'developer-hub' }, signal: AbortSignal.timeout(sure) }); if (!r.ok) throw new Error(r.status); return r; };
  let p, b; try {
    const m = await (await al(`https://api.github.com/repos/${DEPO}/releases/latest`, 8e3)).json(); p = m.assets.find(x => x.name === ZIP);
    if (!yeniMi(String(m.tag_name).replace(/^v/, ''), SURUM) || !p.browser_download_url.startsWith(`https://github.com/${DEPO}/releases/download/`)) throw new Error('paket');
    b = Buffer.from(await (await al(p.browser_download_url, 180e3)).arrayBuffer());
  } catch (e) { console.error(e); throw hata('Güncelleme indirilemedi. Yeniden dene.', 502); }
  if (p.digest !== 'sha256:' + crypto.createHash('sha256').update(b).digest('hex')) throw hata('İnen güncelleme dosyası bozuk. Yeniden dene.', 502);
  const kl = path.join(VERI, 'guncelleme'), zip = path.join(kl, ZIP), ps = path.join(kl, 'guncelle.ps1'); fs.mkdirSync(kl, { recursive: true }); fs.writeFileSync(zip, b); fs.copyFileSync(path.join(__dirname, 'guncelle.ps1'), ps);
  await betik(ps, ' -Zip "{2}"', { DH_A: zip });
}
async function kaldir(veriDe) {
  if (!kurulu()) throw hata('Bu kopya kaldırılamaz.');
  const ps = path.join(os.tmpdir(), `developer-hub-kaldir-${process.pid}.ps1`); fs.copyFileSync(path.join(__dirname, 'kaldir.ps1'), ps);
  await betik(ps, ` -Kayit "{2}"${veriDe ? ' -VeriDe' : ''}${TEST ? ' -Test "{3}"' : ''}`, { DH_A: path.join(TEST || process.env.LOCALAPPDATA || '', 'Yapayci', 'developer-hub'), DH_B: TEST || '' });
}

const ofis = new (require('./ofis.js').Ofis)(); let ofisAn = 0, ofisSon = [];
// Listedeki her iş bir odadır; klasörleri (bolumler dahil) kimin hangi odada olduğunu bulmaya yarar.
const odaListesi = () => idler().flatMap(id => { try { const v = oku(id); return v.gizli ? [] : [{ id, ad: v.ad, klasor: [].concat(v.klasor || [], liste(v.bolumler)).filter(metin) }]; } catch { return []; } });
const kisiler = () => { if (Date.now() - ofisAn > 900) { ofisSon = ofis.kisiler(odaListesi()); ofisAn = Date.now(); } return ofisSon; };

const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json; charset=utf-8' };
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'";
const izinli = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const govde = (req, sinir = 1e4) => new Promise((res, rej) => { let s = ''; req.setEncoding('utf8'); req.on('data', d => { s += d; if (s.length > sinir) { rej(hata('Çok uzun.', 413)); req.destroy(); } }); req.on('end', () => { try { const o = JSON.parse(s); if (!o || typeof o !== 'object') throw 0; res(o); } catch { rej(hata('Bozuk istek')); } }); req.on('error', rej); });
// Klasörü ya da dosyayı bilgisayarın kendi programıyla açar. goster: dosyayı açmaz, klasöründe seçili gösterir (Windows).
// Windows'ta yol hep tırnaklı gider, explorer virgülden böler.
const ac = (k, m, goster) => { if (!k) throw hata(m, 404); if (process.platform === 'win32') k = `${goster ? '/select,' : ''}"${k}"`; else if (goster) k = path.dirname(k); spawn(process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open', [k], { stdio: 'ignore', detached: true, windowsVerbatimArguments: true }).on('error', () => { }).unref(); };
const sunucu = http.createServer(async (req, res) => {
  const json = (o, k = 200) => { res.writeHead(k, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  try {
    // Başka sitelerin bu sunucuya istek atmasını engelle.
    if (!izinli.has(req.headers.host)) throw hata('Yasak', 403);
    if (req.method !== 'GET' && !izinli.has((req.headers.origin || '').replace(/^http:\/\//, ''))) throw hata('Yasak', 403);
    const yol = new URL(req.url, 'http://x').pathname;
    switch (`${req.method} ${yol}`) {
      case 'GET /api/ben': return json({ uygulama: 'developer-hub', kod: KOD, surum: SURUM });
      case 'GET /api/guncelleme': return json(await guncellemeBak(req.url.endsWith('?taze')));
      case 'POST /api/guncelle': await guncelle(); return json({});
      case 'POST /api/kaldir': await kaldir((await govde(req)).veriDe === true); json({}); return setTimeout(() => process.exit(0), 200);
      case 'POST /api/kapan': json({}); return setTimeout(() => process.exit(0), 200);
      case 'GET /ofis/api/ofis': return json(kisiler());
      case 'GET /ofis/api/odalar': return json(odaListesi().map(({ id, ad }) => ({ id, ad })).sort((a, b) => a.id < b.id ? -1 : 1));
      case 'GET /api/isler': if (req.url.endsWith('?taze')) { tazele(); return json(await hepsi(0)); } return json(await hepsi());
      case 'GET /api/adaylar': return json(adaylar());
      case 'POST /api/ekle': { const id = ekle(await govde(req)); return json({ id, isler: await hepsi(6e4) }); }
      case 'POST /api/is': degistir(await govde(req)); return json({ isler: await hepsi(6e4) });
      case 'POST /api/klasor': ac(klasorBul(oku((await govde(req)).id)), 'Klasör bulunamadı.'); return json({});
      case 'POST /api/ayar': ayarYaz(await govde(req)); return json({});
      case 'GET /api/studyo': return json(studyo.oku());
      case 'POST /api/studyo': { const s = studyo.yap(await govde(req, 1e6)); return json({ ...s, studyo: studyo.oku() }); }
      case 'POST /api/studyo/klasor': ac(studyo.klasor((await govde(req)).id), 'Klasör bulunamadı.'); return json({});
      case 'POST /api/studyo/film': { const g = await govde(req); ac(studyo.film(g.id), 'Video bulunamadı.', g.goster === true); return json({}); }
    }
    if (req.method !== 'GET') throw hata('Bulunamadı', 404);
    let f = path.join(PUB, yol === '/' ? 'index.html' : path.basename(yol));
    if (yol.startsWith('/ofis/')) f = path.join(PUB, 'ofis', yol === '/ofis/' ? 'index.html' : path.basename(yol));
    if (yol.startsWith('/simge/')) { const k = klasorBul(oku(yol.slice(7))); f = k && simgeBul(k); }
    if (yol.startsWith('/kapak/')) f = studyo.kapak(decodeURIComponent(yol.slice(7)));
    if (!f || !TUR[path.extname(f).toLowerCase()] || !fs.existsSync(f)) throw hata('Bulunamadı', 404);
    res.writeHead(200, { 'Content-Type': TUR[path.extname(f).toLowerCase()], 'Cache-Control': 'no-cache', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' });
    // Sayfa ilk çizimden doğru dilde açılsın diye ayar sayfanın içine yazılır.
    if (!f.endsWith('index.html')) return res.end(fs.readFileSync(f)); const y = ayarOku();
    res.end(fs.readFileSync(f, 'utf8').replace('<html lang="tr"', `<html lang="${y.dil === 'en' ? 'en' : 'tr'}" data-gorunum="${y.gorunum === 'ofis' ? 'ofis' : 'hepsi'}"`));
  } catch (e) {
    if (res.headersSent || res.destroyed) return;
    if (!e.kod || typeof e.kod !== 'number') console.error(e); json({ hata: typeof e.kod === 'number' ? e.message : 'Bir şey ters gitti. Yeniden dene.', simdi: e.simdi }, typeof e.kod === 'number' ? e.kod : 500);
  }
});

function pencereAc() {
  if (!process.argv.includes('--ac') || process.env.YAPAYCI_PENCERE) return; const adres = `http://127.0.0.1:${PORT}`;
  (process.platform === 'win32' ? spawn('cmd.exe', ['/c', 'start', '', 'msedge', `--app=${adres}`], { windowsHide: true, stdio: 'ignore' }) : spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [adres], { stdio: 'ignore' })).on('error', () => console.log('Tarayıcıda aç:', adres));
}
function kapiDolu() {
  const m = ayarOku().dil === 'tr' ? `Developer Hub açılamadı: ${PORT} numaralı kapıyı başka bir program kullanıyor. O programı kapatıp yeniden dene.` : `Developer Hub could not start: another program is using port ${PORT}. Close that program and try again.`; console.error(m);
  if (process.platform === 'win32' && process.argv.includes('--ac')) spawnSync('powershell.exe', ['-NoProfile', '-Command', "Add-Type -AssemblyName System.Windows.Forms; [void][Windows.Forms.MessageBox]::Show($env:DH_M, 'Developer Hub')"], { stdio: 'ignore', windowsHide: true, env: { ...process.env, DH_M: m } });
  process.exit(1);
}
// Zaten açıksa yalnız penceresi açılır; açık olan eski kodsa yerine geçilir.
let denendi = false;
sunucu.on('error', e => {
  if (e.code !== 'EADDRINUSE') throw e;
  fetch(`http://127.0.0.1:${PORT}/api/ben`, { signal: AbortSignal.timeout(4000) }).then(r => r.json()).then(b => { if (b.uygulama !== 'developer-hub') return kapiDolu();
    if (b.kod && b.kod !== KOD && !denendi) { denendi = true; return fetch(`http://127.0.0.1:${PORT}/api/kapan`, { method: 'POST', headers: { Origin: `http://127.0.0.1:${PORT}` } }).then(() => setTimeout(dinle, 1000)); }
    pencereAc(); setTimeout(() => process.exit(0), 1500); }).catch(kapiDolu);
});
const dinle = () => sunucu.listen(PORT, '127.0.0.1');
sunucu.on('listening', () => { console.log(`http://127.0.0.1:${PORT}`); pencereAc(); });
dinle();
