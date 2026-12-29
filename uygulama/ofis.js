// Claude Code'un kendi kayıtlarından kimin ne yaptığını çıkarır. Yalnız okur.
// Dışarı yalnız şunlar çıkar: iş türü, dosyanın adı, programın adı, süreler, proje ve oda.
// Sohbet metni, başlık, komut, açıklama, arama sözü ve adres hiçbir zaman çıkmaz.
const fs = require('fs'), path = require('path'), os = require('os');
const KUYRUK = 512 * 1024, SON = 6;

const TUR = [[/^(Read|Glob|Grep|LS|NotebookRead)$/, 'oku'], [/^(Edit|Write|MultiEdit|NotebookEdit)$/, 'yaz'], [/^(Bash|PowerShell|BashOutput|Monitor)$/, 'kos'], [/^(WebSearch|WebFetch)$|browser|chrome/i, 'ara'], [/^(Agent|Task)$/, 'ajan'], [/^(AskUserQuestion|ExitPlanMode)$/, 'sor']];
const tur = ad => (TUR.find(([k]) => k.test(ad)) || [, 'arac'])[1];
const kisa = s => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, 60) : '';

// Yalnız bu listedeki adlar gösterilir: komutun başına yazılmış bir anahtar program adı sanılmasın.
const PROGRAM = new Set('node npm npx pnpm yarn bun deno python python3 py pip uv git gh curl wget ffmpeg ffprobe yt-dlp dotnet msbuild csc cargo go java javac mvn gradle make cmake docker wrangler tsc vite eslint prettier jest vitest pytest playwright magick sqlite3 psql ssh scp rsync tar zip unzip 7z grep rg find sed awk jq cat head tail ls diff sort wc cp mv rm mkdir powershell pwsh bash cmd robocopy'.split(' '));
const ATLA = new Set('cat head tail ls grep find sed sort wc mkdir'.split(' '));   // asıl iş genelde arkadan gelir
function program(komut) {
  let yedek = '';
  for (const p of String(komut).slice(0, 4000).split(/&&|\|\||[;|\n]/)) {
    const ilk = p.trim().replace(/^(\w+=("[^"]*"|'[^']*'|\S*)\s+)+/, '').match(/^(?:"([^"]+)"|(\S+))/); if (!ilk) continue;
    const ad = path.win32.basename(ilk[1] || ilk[2]).toLowerCase().replace(/\.(exe|cmd|bat)$/, ''); if (!PROGRAM.has(ad)) continue;
    if (!ATLA.has(ad)) return ad; yedek = yedek || ad;
  }
  return yedek;
}
const dosyasi = g => [g.file_path, g.notebook_path, g.path].find(x => typeof x === 'string' && x) || '';
const ayrinti = (ad, g = {}) => { const t = tur(ad); return t === 'oku' || t === 'yaz' ? kisa(path.win32.basename(dosyasi(g))) : t === 'kos' ? program(g.command || '') : ''; };

// Oda: dokunulan yolun hangi işe ait olduğu. Liste dışarıdan gelir ({id, ad, klasor: [yollar]}); önce klasör yolu, sonra yolda geçen ad.
const ORTAK = '~ortak';   // "~" iş kimliğinde olamaz, karışmaz
const sade = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\\+/g, '/');
const kacis = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), sinirli = s => new RegExp(`(^|[^a-z0-9])${s}(?![a-z0-9])`);
const SITE = /(^|[/\s"'])site([/\s"']|$)/;
function odaKur(L = []) {
  return L.map(o => { const y = (o.klasor || []).map(k => sade(k).replace(/^\.?\/|\/+$/g, '')).filter(Boolean);
    // Yol sonunda "-" ya da "_" gelirse başka klasördür: adabar, adabar-yedek değildir.
    return { id: o.id, yol: y.map(k => new RegExp(`(^|[/\\s"'=])${kacis(k)}(?![\\w-])`)), ad: [...new Set([o.id, sade(o.ad), ...y.map(k => k.split('/').pop())].map(a => a.replace(/^\d{4}-\d\d-\d\d_/, '').replace(/[^a-z0-9]+/g, ' ').trim()))].filter(a => a.length > 3).map(a => sinirli(a.replace(/ /g, '[-_ ]'))) }; });
}
const odalar = (s, R) => { s = sade(s); const bul = t => R.filter(r => r[t].some(k => k.test(s))).map(r => r.id), L = bul('yol'); return L.length ? L : SITE.test(s) ? [ORTAK] : bul('ad'); };   // site/ içindeki uygulama sayfaları da site işidir
function dokunus(ad, g = {}, R) {   // [oda, ağırlık] ya da null
  const t = tur(ad), d = dosyasi(g);
  if (d) { if (/\/appdata\/local\/temp\/|\/\.claude\//.test(sade(d))) return null; const o = odalar(d, R)[0]; return [o || ORTAK, (t === 'yaz' ? 3 : 1) / (o ? 1 : 2)]; }   // hafıza ve kural dosyaları her işin başında okunur, yarım sayılır
  if (t !== 'kos') return null;
  // Komutta önce "cd" ile gidilen klasöre bakılır. İçine yapıştırılan metin (<<) sayılmaz; birden çok uygulama geçiyorsa kimseye yazılmaz.
  const k = String(g.command || '').split('<<')[0], cd = k.match(/(?:^|[;&|\n]\s*)(?:cd|pushd|Set-Location)\s+("[^"]+"|'[^']+'|\S+)/), git = cd ? odalar(cd[1], R) : [], L = git.length ? git : odalar(k, R);
  return L.length === 1 ? [L[0], 1] : null;
}

// Bir konuşma dosyasını sonundan izler; dosya büyüdükçe yalnız yeni kısmı okur.
class Iz {
  constructor(dosya, R = []) { this.dosya = dosya; this.R = R; this.yer = 0; this.artik = Buffer.alloc(0); this.isler = []; this.dok = []; this.oda = null; }
  yenile() {
    let f; try { f = fs.openSync(this.dosya, 'r'); } catch { return this; }
    try {
      const boy = fs.fstatSync(f).size; let atla = false;
      if (boy < this.yer) { this.yer = 0; this.artik = Buffer.alloc(0); this.isler = []; }
      if (boy - this.yer > KUYRUK) { this.yer = boy - KUYRUK; this.artik = Buffer.alloc(0); atla = true; for (const i of this.isler) i.bit = i.bit || i.bas; }   // atlanan yerde bitmiş olabilirler
      if (boy === this.yer) return this;
      const b = Buffer.alloc(boy - this.yer), n = fs.readSync(f, b, 0, b.length, this.yer); this.yer += n;
      const hep = Buffer.concat([this.artik, b.subarray(0, n)]), son = hep.lastIndexOf(10);
      this.artik = hep.subarray(son + 1); if (this.artik.length > 8e6) this.artik = Buffer.alloc(0);
      const L = son < 0 ? [] : hep.toString('utf8', 0, son).split('\n'); if (atla) L.shift();
      for (const s of L) { let d; try { d = JSON.parse(s); } catch { continue; } if (d && typeof d === 'object') this.satir(d); }
    } finally { fs.closeSync(f); }
    return this;
  }
  basla(id, ad, girdi, zaman) {
    if (!id || typeof ad !== 'string' || this.isler.some(x => x.id === id)) return;
    this.isler.push({ id, tur: tur(ad), ne: ayrinti(ad, girdi || {}), bas: Date.parse(zaman) || Date.now(), bit: 0 }); const d = dokunus(ad, girdi || {}, this.R); if (d) this.yerles(d); if (this.isler.length > 60) this.isler.splice(0, 30);
  }
  // Son 12 dokunuşta en çok puan alan oda; eşitlikte eski yerinde kalır ki iki oda arasında gidip gelmesin.
  yerles(d) { this.dok.push(d); if (this.dok.length > 12) this.dok.shift(); const P = {}; for (const [o, a] of this.dok) P[o] = (P[o] || 0) + a; for (const o in P) if (P[o] > (P[this.oda] || 0)) this.oda = o; }
  satir(d) {
    if (d.type === 'call-started') return this.basla(d.toolUseId, d.name, d.input, d.timestamp);
    const c = d.message && d.message.content, an = Date.parse(d.timestamp) || Date.now();
    if (d.type === 'assistant' && Array.isArray(c)) for (const p of c) { if (p && p.type === 'tool_use') this.basla(p.id, p.name, p.input, d.timestamp); }
    if (d.type !== 'user') return;
    const sonuc = Array.isArray(c) ? c.filter(p => p && p.type === 'tool_result') : [];
    if (sonuc.length) for (const p of sonuc) { const i = this.isler.find(x => x.id === p.tool_use_id); if (i && !i.bit) i.bit = an; }
    else if (!d.isMeta) for (const i of this.isler) i.bit = i.bit || an;   // yeni istek: yarıda kesilen işler bitmiş sayılır
  }
  // Çoğu iş bir saniyeden kısa sürer; ekranda görünsün diye biten iş 8 saniye daha "şimdi" sayılır.
  ozet(an) {
    const acik = this.isler.filter(x => !x.bit).at(-1) || null, simdi = acik || this.isler.filter(x => an - x.bit < 8000).at(-1) || null, at = x => ({ tur: x.tur, ne: x.ne, bas: x.bas });
    return { acik, simdi, dusun: Math.max(0, ...this.isler.map(x => x.bit)), son: this.isler.filter(x => x !== simdi).slice(-SON).reverse().map(at) };
  }
}

class Ofis {
  constructor(kok = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), canli = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }) { this.kok = kok; this.canli = canli; this.izler = new Map(); this.oturumlar = new Map(); this.yollar = new Map(); this.R = []; }
  liste(d) { try { return fs.readdirSync(d); } catch { return []; } }
  json(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }
  yol(id) {   // konuşma dosyasının klasörü
    if (this.yollar.has(id)) return this.yollar.get(id); const p = path.join(this.kok, 'projects');
    for (const k of this.liste(p)) if (fs.existsSync(path.join(p, k, id + '.jsonl'))) { this.yollar.set(id, path.join(p, k)); return this.yollar.get(id); }
    return null;
  }
  iz(f) { if (!this.izler.has(f)) this.izler.set(f, new Iz(f, this.R)); return this.izler.get(f).yenile(); }
  oturum(f) {   // yazılırken okunan yarım dosyada bir önceki hâl geçerli: çalışan bir an kaybolup geri gelmesin
    const y = path.join(this.kok, 'sessions', f), s = this.json(y); if (s && typeof s === 'object') this.oturumlar.set(f, s); return this.oturumlar.get(f);
  }
  kisi(id, durum, beri, iz, an, ek) {
    const o = iz ? iz.ozet(an) : { son: [] }, sor = durum !== 'bosta' && o.acik && o.acik.tur === 'sor'; if (sor) durum = 'soruyor';
    const s = durum === 'calisiyor' && o.simdi;
    return { id, durum, tur: durum === 'soruyor' ? 'sor' : durum === 'bosta' ? 'bitti' : s ? s.tur : 'dusun', ne: s ? s.ne : '', bas: s ? s.bas : sor ? o.acik.bas : durum === 'calisiyor' ? Math.max(beri, o.dusun || 0) : beri, son: o.son, ...ek };
  }
  // shortcut: çöken Claude'un numarası aynı gün başka programa geçtiyse masada kalır; sorun olursa Finito gibi procStart da karşılaştırılır.
  kisiler(liste = [], an = Date.now()) {
    const h = JSON.stringify(liste); if (h !== this.liste_) { this.liste_ = h; this.R = odaKur(liste); this.izler.clear(); }   // odalar değişince kayıtlar baştan okunur
    const C = [], kullanilan = new Set(), gorulen = new Set(), acilis = Date.now() - os.uptime() * 1000 - 6e4, D = this.liste(path.join(this.kok, 'sessions')).filter(x => /^\d+\.json$/.test(x));
    for (const f of this.oturumlar.keys()) if (!D.includes(f)) this.oturumlar.delete(f);
    for (const f of D) {
      const s = this.oturum(f); if (!s || !/^[\w-]{8,64}$/.test(s.sessionId || '') || gorulen.has(s.sessionId) || s.startedAt < acilis || !this.canli(s.pid)) continue; gorulen.add(s.sessionId);
      const d = this.yol(s.sessionId), proje = kisa(path.win32.basename(String(s.cwd || ''))), y = d && path.join(d, s.sessionId + '.jsonl'), iz = y && this.iz(y); if (y) kullanilan.add(y);
      // Uzun süren komut "busy" kalır, bekliyor sayılmaz. Durumu yazmayan sürümde açık iş varsa çalışıyordur.
      const durum = s.status === 'busy' ? 'calisiyor' : s.status === 'waiting' ? 'soruyor' : !s.status && iz && iz.ozet(an).acik ? 'calisiyor' : 'bosta';
      const oda = (iz && iz.oda) || odalar(s.cwd || '', this.R)[0] || ORTAK;
      C.push(this.kisi(s.sessionId, durum, s.statusUpdatedAt || s.updatedAt || s.startedAt || an, iz, an, { proje, oda }));
      if (d) for (const a of this.liste(path.join(d, s.sessionId, 'subagents')).filter(x => /^agent-[\w-]+\.jsonl$/.test(x))) {
        const y = path.join(d, s.sessionId, 'subagents', a); let st; try { st = fs.statSync(y); } catch { continue; } if (an - st.mtimeMs > 36e5) continue;
        if ((this.json(y.replace(/\.jsonl$/, '.meta.json')) || {}).finished) continue; kullanilan.add(y);
        const iz = this.iz(y); if (an - st.mtimeMs > 6e5 && !iz.ozet(an).acik) continue;
        C.push(this.kisi(a.slice(0, -6), 'calisiyor', st.birthtimeMs || st.mtimeMs, iz, an, { ust: s.sessionId, proje, oda: iz.oda || oda }));
      }
    }
    for (const k of this.izler.keys()) if (!kullanilan.has(k)) this.izler.delete(k);
    return C;
  }
}
module.exports = { Ofis, Iz, ayrinti, tur, program, odalar, odaKur, ORTAK };
