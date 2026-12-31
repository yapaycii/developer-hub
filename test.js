// node test.js: geçici klasörde sahte bir git deposu kurar, sunucuyu gerçek adresinden dener. İnternete çıkmaz.
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, spawn } = require('child_process');
const { durumBul, temizle, githubAdi, yayin, yayinKaydi, tazele } = require('./uygulama/depo.js');

assert.equal(temizle('[claude] 1.2.0: yeni ekran'), '1.2.0: yeni ekran'); assert.equal(temizle('[codex] ilk iş'), 'İlk iş');
assert.equal(githubAdi('https://github.com/yapaycii/adabar.git'), 'yapaycii/adabar'); assert.equal(githubAdi('git@github.com:a/b.c.git'), 'a/b.c'); assert.equal(githubAdi('https://gitlab.com/a/b'), '');
const L = [{ an: 30 }, { an: 10 }];
assert.equal(durumBul({ ad: '', isler: L }).tur, 'yayindegil'); assert.equal(durumBul({ ad: 'a/b', y: null, isler: L }).tur, 'bilinmiyor'); assert.equal(durumBul({ ad: 'a/b', y: { an: 0 }, isler: L }).tur, 'yayindegil');
assert.deepEqual(durumBul({ ad: 'a/b', y: { an: 20 }, isler: L }), { tur: 'bekleyen', bekleyen: 1 }); assert.equal(durumBul({ ad: 'a/b', y: { an: 30 }, isler: L }).tur, 'yayinda');

// Yayın sorusu: aynı anda tek soru, saat dolmadan yenisi yok, sınır dolunca eski cevap kalır, kayıt diskten geri gelir.
async function yayinTesti() {
  const f = path.join(G, 'yayin.json'), gercek = global.fetch, saat = Date.now; let n = 0, kod = 200, an = 1e12;
  global.fetch = async () => (n++, { ok: kod === 200, status: kod, json: async () => ({ tag_name: 'v1.2', published_at: '2026-01-01T00:00:00Z' }) }); Date.now = () => an;
  try {
    yayinKaydi(f); await Promise.all([yayin('a/b'), yayin('a/b')]); await yayin('a/b'); assert.equal(n, 1);
    tazele(); await yayin('a/b'); assert.equal(n, 1); an += 61e3; tazele(); await yayin('a/b'); assert.equal(n, 2);
    an += 3601e3; kod = 403; assert.equal((await yayin('a/b')).surum, '1.2'); assert.equal(n, 3); an += 300e3; await yayin('a/b'); assert.equal(n, 3); an += 301e3; kod = 200; await yayin('a/b'); assert.equal(n, 4);
    yayinKaydi(f); assert.equal((await yayin('a/b')).surum, '1.2'); assert.equal(n, 4);
  } finally { global.fetch = gercek; Date.now = saat; }
}

const G = fs.mkdtempSync(path.join(os.tmpdir(), 'dh-test-')), kok = path.join(G, 'kök'), veri = path.join(G, 'veri'), P = 4298, A = `http://127.0.0.1:${P}`;
const dep = path.join(kok, 'uygulamalar', 'yeni-ad'); fs.mkdirSync(dep, { recursive: true }); fs.mkdirSync(veri);
const git = (...a) => execFileSync('git', ['-C', dep, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'ignore' });
git('init'); fs.writeFileSync(path.join(dep, 'kimlik.txt'), 'ad=X\nsurum=2.3.4\n'); git('add', '-A'); git('commit', '-m', '[claude] şekil\tsekmeli <b>'); fs.writeFileSync(path.join(dep, 'yeni.txt'), 'x');
const f = path.join(veri, 'x.json'); fs.writeFileSync(f, '\uFEFF' + JSON.stringify({ ad: 'X', klasor: ['uygulamalar/eski-ad', 'uygulamalar/yeni-ad'], not: 'korunur', sira: [{ is: 'bir', kim: 'claude' }, { is: 'iki' }] }));
fs.writeFileSync(path.join(veri, 'bozuk.json'), '{');
const s = spawn(process.execPath, [path.join(__dirname, 'uygulama', 'server.js'), `--port=${P}`, `--veri=${veri}`, `--kok=${kok}`], { stdio: ['ignore', 'pipe', 'ignore'] });
const at = async (yol, g, k = 200) => { const r = await fetch(A + yol, g ? { method: 'POST', headers: { Origin: A }, body: JSON.stringify(g) } : {}); assert.equal(r.status, k, yol + ' ' + JSON.stringify(g)); return r.json(); };
const vd = path.join(kok, 'videolar', '2026-01-02_ilk-video'), vdos = (a, m = 'x') => { fs.mkdirSync(path.dirname(path.join(vd, a)), { recursive: true }); fs.writeFileSync(path.join(vd, a), m); };
vdos('metin.md', '# Metin: Deneme\r\n\r\nDurum: taslak\r\n\r\n## 1. Açılış\r\nMerhaba [1: yorum]\r\n'); vdos('ses/.gitkeep', '');
vdos('paket.md', '## Başlık\nÖnerim: **İlk <b>**\n\nYedekler:\n- İkinci\n\n## Kapak\nYazı: **KISA**\n\n## Açıklama\n```\nselam\n```\n\n## Shorts\n| # | Kesit |\n| --- | --- |\n| 1 | Açılış | x |\n');
fs.mkdirSync(path.join(kok, 'videolar', '_sablon', 'ses'), { recursive: true }); fs.mkdirSync(path.join(kok, 'videolar', '2026-01-01_deney', 'calisma'), { recursive: true });
const agac = () => fs.readdirSync(vd, { recursive: true }).sort().map(a => { const s = fs.statSync(path.join(vd, a)); return s.isFile() ? a + fs.readFileSync(path.join(vd, a), 'utf8') : a; }).join('|');
// Hub'dan düzenleme: yalnız değişen yer yazılır, eski hali yedeklenir, bu arada değişen dosya ezilmez.
async function duzelt() {
  const V = '2026-01-02_ilk-video', gor = async () => (await at('/api/studyo')).videolar.find(v => v.id === V), d = (alan, once, deger, alt = '', k = 200) => at('/api/studyo', { islem: 'duzelt', id: V, alan, alt, once, deger }, k), oku = a => fs.readFileSync(path.join(vd, a), 'utf8');
  const yd = path.join(veri, 'studyo', 'yedek', V), yedek = () => fs.existsSync(yd) ? fs.readdirSync(yd).length : 0, paket = oku('paket.md'), md = oku('metin.md');
  await d('metin', '## 1. Açılış\nMerhaba [1: yorum]', '## 1. Açılış\nSelam\n\nİki'); assert.equal(oku('metin.md'), '# Metin: Deneme\r\n\r\nDurum: taslak\r\n\r\n## 1. Açılış\r\nSelam\r\n\r\nİki\r\n'); assert.equal(yedek(), 1); assert.equal(fs.readFileSync(path.join(yd, fs.readdirSync(yd)[0]), 'utf8'), md);
  await at('/api/studyo', { islem: 'geri' }); assert.equal(oku('metin.md'), md); assert.equal(yedek(), 2);
  await d('metin', (await gor()).metin, 'başlıksız ilk satır'); assert.equal((await gor()).metin, '## Metin\nbaşlıksız ilk satır');
  vdos('metin.md', md + 'başkası yazdı'); const c = await d('metin', '## Metin\nbaşlıksız ilk satır', 'ezme', '', 409); assert.match(c.simdi, /başkası yazdı/); assert.match(oku('metin.md'), /başkası yazdı/); vdos('metin.md', md);
  await d('kapakYazi', 'KISA', 'YENİ $& YAZI'); await d('acik', 'selam', 'bir\n\niki #a', 'yt'); await d('baslik', 'İkinci', 'İkinci!'); await d('shorts', 'Açılış', 'Kapanış');
  assert.equal(oku('paket.md'), paket.replace('KISA', () => 'YENİ $& YAZI').replace('selam', 'bir\n\niki #a').replace('- İkinci', '- İkinci!').replace('| Açılış |', '| Kapanış |'));
  await d('acik', '', 'x', 'yt', 409); await d('acik', 'bir\n\niki #a', 'a\n## b', 'yt', 400); await d('acik', 'bir\n\niki #a', '```', 'yt', 400); await d('acik', '', 'x', '__proto__', 400); await d('metin', md, '', '', 400); await d('kapakYazi', 'YENİ $& YAZI', 'a**b', '', 400);
  await d('acik', '', 'satır\n\n#etiket', 'ig'); assert.equal((await gor()).acik.ig, 'satır\n\n#etiket'); await d('acik', '', 'kısa', 'x'); await d('acik', 'satır\n\n#etiket', 'tek', 'ig'); let v = await gor(); assert.equal(v.acik.ig, 'tek'); assert.equal(v.acik.x, 'kısa');
  await d('kisaMetin', '', 'Kısa bir'); await d('kisaMetin', 'Kısa bir', 'Kısa iki'); assert.equal((await gor()).kisaMetin, 'Kısa iki'); vdos('kisa-metin.md', '# K\n\nDurum: **x**\n\neski\n\n## Not\nkalsın\n'); await d('kisaMetin', 'eski', 'yeni'); assert.equal(oku('kisa-metin.md'), '# K\n\nDurum: **x**\n\nyeni\n\n## Not\nkalsın\n');
  await at('/api/studyo', { islem: 'baslik', id: V, deger: 'Üçüncü' }); await at('/api/studyo', { islem: 'shorts', id: V, deger: 'Yeni kesit' }); v = await gor(); assert.equal(v.ad, 'Üçüncü'); assert.deepEqual(v.basliklar, ['İlk <b>', 'İkinci!', 'Üçüncü']); assert.deepEqual(v.shorts, ['Kapanış', 'Yeni kesit']);
  await at('/api/studyo', { islem: 'plan', id: V, p: 'shorts', t: '2026-01-09', ad: 'Yeni kesit' }); await d('shorts', 'Yeni kesit', 'Kesit 2'); await d('baslik', 'Üçüncü', 'Dört'); const S = await at('/api/studyo'); assert.equal(S.planlar.at(-1).ad, 'Kesit 2'); assert.equal((await gor()).ad, 'Dört');
  fs.writeFileSync(path.join(vd, 'kisa-metin.md'), Buffer.from([0x23, 0x20, 0xfe, 10, 97])); await d('kisaMetin', 'a', 'b', '', 400); assert.equal(fs.readFileSync(path.join(vd, 'kisa-metin.md'))[2], 0xfe);
  fs.unlinkSync(path.join(vd, 'kisa-paket.md')); await d('acik', '', 'ilk', 'tt'); await at('/api/studyo', { islem: 'geri' }); assert.ok(!fs.existsSync(path.join(vd, 'kisa-paket.md'))); assert.ok(!fs.readdirSync(vd).some(f => f.endsWith('.tmp')));
}
async function studyo() {
  const V = '2026-01-02_ilk-video', st = async (g, k) => (await at('/api/studyo', g, k)).studyo, bul = (S, id = V) => S.videolar.find(v => v.id === id), once = agac();
  let S = await at('/api/studyo'), v = bul(S);
  assert.equal(S.videolar.length, 1); assert.equal(v.ad, 'İlk <b>'); assert.deepEqual(v.basliklar, ['İlk <b>', 'İkinci']); assert.equal(v.kapakYazi, 'KISA'); assert.equal(v.acik.yt, 'selam'); assert.deepEqual(v.shorts, ['Açılış']); assert.equal(v.metin, '## 1. Açılış\nMerhaba [1: yorum]');
  assert.equal(S.adimlar[v.adim].id, 'metin'); assert.equal(v.kim, 'sen');
  // Tür: elde hangi metin varsa o. Seçim yalnız kayda yazılır, kısa videonun adımını kisa-metin.md ve kisa* sesler ilerletir.
  assert.equal(v.tur, 'uzun'); v = bul(await st({ islem: 'tur', id: V, deger: 'kisa' })); assert.equal(v.tur, 'kisa'); assert.equal(v.adim, 0); assert.equal(v.metin, '## 1. Açılış\nMerhaba [1: yorum]'); await st({ islem: 'tur', id: V, deger: 'x' }, 400); await st({ islem: 'geri' });
  assert.equal(v.film, ''); await at('/api/studyo/film', { id: V }, 404); await at('/api/studyo/film', { id: '../..' }, 404);
  v = bul(await st({ islem: 'kim', id: V, deger: 'claude' })); assert.equal(v.kim, 'claude');
  v = bul(await st({ islem: 'adim', id: V, deger: 'ses' })); assert.equal(v.adim, 2); assert.equal(v.kim, 'sen');
  v = bul(await st({ islem: 'geri' })); assert.equal(v.adim, 1); await st({ islem: 'geri' }, 409);
  await st({ islem: 'adim', id: V, deger: 'fikir' }); assert.equal(bul(await at('/api/studyo')).adim, 0);
  assert.equal(agac(), once); // buraya kadar video klasörüne hiçbir şey yazılmadı
  vdos('ses/kisa.wav'); assert.equal(bul(await at('/api/studyo')).adim, 0); vdos('ses/kayit.wav'); assert.equal(bul(await at('/api/studyo')).adim, 3);
  assert.equal((await fetch(`${A}/kapak/${V}`)).status, 404); vdos('thumbnail/a.PNG'); assert.equal((await fetch(`${A}/kapak/${V}`)).headers.get('content-type'), 'image/png'); assert.equal((await fetch(`${A}/kapak/..%2F..`)).status, 404);
  vdos('cikti/not.txt'); assert.equal(bul(await at('/api/studyo')).film, ''); vdos('cikti/Son hali.mp4'); v = bul(await at('/api/studyo')); assert.equal(v.film, 'Son hali.mp4'); assert.equal(v.adim, 4);
  const kv = path.join(kok, 'videolar', '2026-01-03_kisa'); fs.mkdirSync(path.join(kv, 'ses'), { recursive: true }); fs.writeFileSync(path.join(kv, 'kisa-metin.md'), 'kısa'); v = bul(await at('/api/studyo'), '2026-01-03_kisa'); assert.equal(v.tur, 'kisa'); assert.equal(v.adim, 1);
  fs.writeFileSync(path.join(kv, 'ses', 'kisa.wav'), 'x'); assert.equal(bul(await at('/api/studyo'), '2026-01-03_kisa').adim, 3); const kb = d => st({ islem: 'baslik', id: '2026-01-03_kisa', deger: d }); await kb('Eski'); fs.unlinkSync(path.join(kv, 'paket.md')); assert.deepEqual(bul(await kb('Yeni'), '2026-01-03_kisa').basliklar, ['Yeni', 'Eski']); fs.rmSync(kv, { recursive: true });
  const f1 = (await at('/api/studyo', { islem: 'fikir', deger: ' Yeni <i> ' })).id; v = bul(await st({ islem: 'metin', id: f1, deger: 'deneme' }), f1); assert.equal(v.ad, 'Yeni <i>'); assert.equal(v.metin, 'deneme'); assert.equal(v.adim, 0);
  S = await st({ islem: 'plan', id: f1, p: 'yt', t: '2026-01-05' }); assert.equal(S.planlar[0].t, '2026-01-05'); S = await st({ islem: 'plan', id: f1, plan: 'p-1', p: 'x', t: '2026-01-06' }); assert.deepEqual(S.planlar, [{ id: 'p-1', v: f1, p: 'x', t: '2026-01-06' }]);
  await st({ islem: 'plan', id: f1, p: 'yt', t: 'dün' }, 400); await st({ islem: 'adim', id: '__proto__', deger: 'ses' }, 404); await st({ islem: 'adim', id: V, deger: 'yok' }, 400);
  S = await st({ islem: 'kural', alt: 'yasak', deger: 'a, b,,a' }); assert.deepEqual(S.kurallar.yasak, ['a', 'b']); assert.equal(bul(await st({ islem: 'gizle', id: V })).gizli, true);
  assert.ok(!(await at('/api/isler')).some(a => a.id === 'studyo'));
}
const x = L => L.isler.find(a => a.id === 'x');
s.stdout.once('data', async () => {
  let kod = 0;
  try {
    await yayinTesti();
    await studyo(); await duzelt();
    let L = await at('/api/isler'), a = L.find(i => i.id === 'x');
    assert.equal(a.surum, '2.3.4'); assert.equal(a.kirli, 1); assert.equal(a.durum.tur, 'yayindegil'); assert.equal(a.yapilan[0].is, 'Şekil\tsekmeli <b>'); assert.equal(a.sira[1].kim, 'sen');
    assert.match(L.find(i => i.id === 'bozuk').hata, /yazımı bozuk/); assert.deepEqual(await at('/api/adaylar'), ['videolar/2026-01-01_deney', 'videolar/2026-01-02_ilk-video']); assert.ok(Array.isArray(await at('/ofis/api/ofis'))); assert.deepEqual((await at('/ofis/api/odalar')).map(o => o.id), ['x']); assert.equal((await fetch(A + '/ofis/')).status, 200);
    // Dil: ilk açılışta paketin dili yazılır, seçim sunucuda durur ve sayfaya yazılır, tanınmayan değer yazılmaz.
    const html = async y => (await (await fetch(A + y)).text()).match(/<html[^>]*>/)[0]; assert.match(await html('/'), /lang="tr" data-gorunum="hepsi"/);
    await at('/api/ayar', { dil: 'en', gorunum: 'ofis' }); await at('/api/ayar', { dil: '"><b>' }); assert.match(await html('/'), /lang="en" data-gorunum="ofis"/); assert.match(await html('/ofis/'), /lang="en"/); assert.equal((await at('/api/isler')).length, 2);
    a = x(await at('/api/is', { id: 'x', islem: 'bitir', is: 'bir' })); assert.equal(a.sira.length, 1); assert.equal(a.yapilan[0].is, 'bir');
    await at('/api/is', { id: 'x', islem: 'bitir', is: 'bir' }, 409);
    a = x(await at('/api/is', { id: 'x', islem: 'geri', is: 'bir' })); assert.deepEqual(a.sira, [{ is: 'bir', kim: 'claude' }, { is: 'iki', kim: 'sen' }]); assert.equal(a.yapilan.length, 1);
    a = x(await at('/api/is', { id: 'x', islem: 'kim', is: 'iki' })); assert.equal(a.sira[1].kim, 'claude');
    await at('/api/is', { id: 'x', islem: 'yaz', is: ' iki ' }, 400); await at('/api/is', { id: 'x', islem: 'yaz', is: 'üç' }); await at('/api/is', { id: '../x', islem: 'yaz', is: 'a' }, 404);
    assert.equal(JSON.parse(fs.readFileSync(f, 'utf8')).not, 'korunur');
    assert.equal(x(await at('/api/is', { id: 'x', islem: 'cikar' })), undefined); assert.ok(fs.existsSync(f)); assert.equal((await at('/api/adaylar'))[0], 'uygulamalar/yeni-ad');
    assert.equal((await at('/api/ekle', { klasor: 'uygulamalar/yeni-ad' })).id, 'x'); assert.equal(x({ isler: await at('/api/isler') }).sira.length, 3);
    await at('/api/ekle', { klasor: '../..' }, 400); await at('/api/ekle', { ad: 'C:/yok/boyle-klasor' }, 400); assert.equal((await at('/api/ekle', { ad: 'Şu Iş' })).id, 'su-is'); await at('/api/ekle', { ad: 'Şu Iş' }, 400);
    assert.equal((await fetch(A + '/api/is', { method: 'POST', headers: { Origin: 'http://kotu.site' }, body: '{}' })).status, 403);
    console.log('tamam');
  } catch (e) { console.error(e); kod = 1; } finally { s.kill(); s.once('exit', () => { fs.rmSync(G, { recursive: true, force: true, maxRetries: 5 }); process.exit(kod); }); }
});
