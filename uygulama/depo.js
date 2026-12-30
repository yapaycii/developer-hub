// Bir klasörün durumunu git geçmişinden ve sürüm dosyasından okur. Klasörlere hiçbir şey yazmaz.
'use strict';
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');

const git = (k, ...a) => new Promise(r => execFile('git', ['--no-optional-locks', '-C', k, ...a], { windowsHide: true, timeout: 10e3, maxBuffer: 4e6 }, (e, o) => r(e ? null : o.trim())));
const oku = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

const SURUMLER = [['uygulama/surum.json', /"surum":\s*"([\d.]+)"/], ['kimlik.txt', /^surum=([\d.]+)/m], ['package.json', /"version":\s*"([\d.]+)/], ['uygulama/Program.cs', /AssemblyVersion\("(\d+\.\d+\.\d+)/]];
const surumBul = k => { for (const [f, r] of SURUMLER) { const m = r.exec(oku(path.join(k, f))); if (m) return m[1]; } return ''; };
const SIMGELER = ['uygulama/public/ikon-192.png', 'simge.png', 'uygulama/simge.ico', 'uygulama/public/ikon.svg', 'public/ikon.svg', 'gorsel/ikon.svg', 'ikon.svg'];
const simgeBul = k => SIMGELER.map(s => path.join(k, s)).find(f => fs.existsSync(f)) || null;

// "[claude] 1.2.0: yeni ekran" -> "yeni ekran" değil "1.2.0: yeni ekran": sürüm bilgisi kalır, yazan ajan gider.
const temizle = s => { s = s.replace(/^(\[[^\]]+\]\s*)+/, '').trim(); return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1); };
const githubAdi = u => (/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/.exec(u || '') || [])[1] || '';

// Son yayın GitHub'dan sorulur: yerel etiketler eksik kalabiliyor. İnternet yoksa null döner, ekran yine çalışır.
// GitHub aynı internetten saatte 60 soruya izin verir ve bunu bütün programlar paylaşır: saatte bir sorulur, cevap diskte durur.
const DK = 60e3, yayinlar = new Map(); let kayit = null;
function yayinKaydi(f) { kayit = f; try { for (const [ad, e] of Object.entries(JSON.parse(oku(f)))) yayinlar.set(ad, { y: e.y, sorulan: e.sorulan, sonra: e.sonra }); } catch { } }
// Sayfa açılınca ya da yenilenince saat beklenmez; art arda yenileme en çok dakikada bir sorar.
const tazele = () => { for (const e of yayinlar.values()) if (Date.now() - e.sorulan >= DK) e.sonra = 0; };
const sorulamadi = ad => !!yayinlar.get(ad)?.hata;
function yayin(ad) {
  const e = yayinlar.get(ad) || { y: null, sorulan: 0, sonra: 0 }; yayinlar.set(ad, e);
  if (Date.now() < e.sonra) return e.y;
  return e.soru ||= sor(ad, e).finally(() => { e.soru = null; });
}
async function sor(ad, e) {
  let tamam = false;
  try {
    const r = await fetch(`https://api.github.com/repos/${ad}/releases/latest`, { headers: { 'User-Agent': 'developer-hub', Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(5000) });
    if (r.ok) { const j = await r.json(); const N = String(j.body || '').replace(/\r/g, '').split(/\n---+[ \t]*\n/).map(s => s.replace(/^\s*\*\*English:?\*\*:?/, '').trim().slice(0, 600)); // önce Türkçe, en sonda İngilizce
      e.y = { surum: String(j.tag_name).replace(/^v/, ''), an: Date.parse(j.published_at), not: N[0], ...(N[1] ? { notEn: N.at(-1) } : {}) }; tamam = true; } else if (r.status === 404) { e.y = { surum: '', an: 0 }; tamam = true; }
  } catch { }
  e.hata = !tamam; e.sorulan = Date.now(); e.sonra = e.sorulan + (tamam ? 60 : 10) * DK;
  if (kayit) try { fs.writeFileSync(kayit, JSON.stringify(Object.fromEntries([...yayinlar].map(([a, { y, sorulan, sonra }]) => [a, { y, sorulan, sonra }])))); } catch { }
  return e.y;
}

// git log çıktısı: zaman, sekme, başlık
const gunluk = o => (o || '').split('\n').filter(Boolean).map(l => { const i = l.indexOf('\t'); return { an: +l.slice(0, i) * 1000, is: temizle(l.slice(i + 1)) }; });

// Durum: yayindegil, yayinda, bekleyen (yayından sonra iş yapılmış), bilinmiyor (sorulamadı)
function durumBul({ ad, y, isler, kirli }) {
  if (!ad) return { tur: 'yayindegil', bekleyen: 0 };
  if (!y) return { tur: 'bilinmiyor', bekleyen: 0 };
  if (!y.an) return { tur: 'yayindegil', bekleyen: 0 };
  const n = isler.filter(x => x.an > y.an).length;
  return { tur: n ? 'bekleyen' : 'yayinda', bekleyen: n };
}

async function klasorOku(k) {
  const [on, log, st, uzak] = await Promise.all([git(k, 'rev-parse', '--show-prefix'), git(k, 'log', '-40', '--no-merges', '--format=%ct%x09%s', '--', '.'), git(k, 'status', '--porcelain', '--', '.'), git(k, 'remote', 'get-url', 'origin')]);
  const kendi = on === '', isler = gunluk(log), kirli = st ? st.split('\n').length : 0, ad = kendi ? githubAdi(uzak) : '';
  const y = ad ? await yayin(ad) : null;
  return { kendi, isler, kirli, github: ad, surum: surumBul(k), yayinSurum: y ? y.surum : '', durum: kendi ? durumBul({ ad, y, isler, kirli }) : null };
}
module.exports = { klasorOku, simgeBul, surumBul, temizle, githubAdi, gunluk, durumBul, yayin, yayinKaydi, tazele, sorulamadi };
