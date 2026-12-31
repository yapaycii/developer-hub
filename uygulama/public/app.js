'use strict';
const $ = s => document.querySelector(s), k = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
let isler = null, ham = '', tumu = false, saat;

const gunBasi = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
function gun(an) { const d = new Date(an), n = Math.round((gunBasi(new Date()) - gunBasi(d)) / 864e5); return n === 0 ? dl('Bugün', 'Today') : n === 1 ? dl('Dün', 'Yesterday') : d.toLocaleDateString(yerel(), { day: 'numeric', month: 'short', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) }); }
const surumsuz = s => { const t = s.replace(/^\d+(\.\d+)+:\s*/, ''); return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1); };

function yazi(a) {
  if (a.hata) return dl('Okunamadı', 'Could not be read'); if (a.klasorYok) return dl('Klasör bulunamadı', 'Folder not found');
  const s = a.surum, d = a.durum;
  return { yayinda: [dl('Yayında', 'Published'), a.yayinSurum || s], yayindegil: [dl('Yayında değil', 'Not published'), s], bekleyen: [dl(`${a.yayinSurum} yayında`, `${a.yayinSurum} published`), dl(`${d.bekleyen} iş yayınlanmadı`, `${d.bekleyen} changes unpublished`)], bilinmiyor: [s, dl('yayın durumu alınamadı', 'release status unavailable')], elle: [d.yazi === 'Yayında' ? dl('Yayında', 'Published') : d.yazi, s], yok: [s] }[d.tur].filter(Boolean).join(', ');
}
// Durum rengi (ortak/KILAVUZ.md, "Durum renkleri"): yeşil yayında, lime yayında değil, mercan yayınlanmamış iş var, gri bilinmiyor.
const renk = a => 'y-d-' + (a.hata || a.klasorYok ? 'pasif' : a.durum.yazi === 'Yayında' ? 'iyi' : { yayinda: 'iyi', yayindegil: 'acik', elle: 'acik', bekleyen: 'dikkat' }[a.durum.tur] || 'pasif');
const im = a => a.simge ? `<img class="im" src="/simge/${a.id}" alt="">` : `<span class="im harf" aria-hidden="true">${k(a.ad[0].toLocaleUpperCase('tr'))}</span>`;
// İşi kimin yapacağı yalnız bir nottur: iki seçenekten biri seçilir, sonucu altta yazılır.
const KIMLER = () => [['sen', dl('Sen', 'You')], ['claude', 'Claude']];
const kimHaber = yeni => yeni === 'claude' ? dl('Not edildi. Başlaması için Claude\'a sohbette söyle.', 'Noted. Tell Claude in the chat to start.') : dl('Senin işin olarak not edildi.', 'Noted for you.');
const kim = x => `<span class="kim ${x.kim === 'sen' ? 'sen' : ''}">${KIMLER().find(([d]) => d === x.kim)[1]}</span>`;
const kimSec = (x, o, ad) => `<span class="y-secim" role="group" aria-label="${dl('Kim yapacak', 'Who does it')}: ${k(ad)}">${KIMLER().map(([d, a]) => `<button ${o} data-kimde="${d}" data-k="k-${d}-${k(ad)}" aria-pressed="${x.kim === d}">${a}</button>`).join('')}</span>`;
const secim = (ad, L, o) => `<span class="y-secim" role="group" aria-label="${ad}">${L.map(([g, ik, a]) => `<button data-git="${g}" data-k="g-${g}" aria-pressed="${g === o}">${ikon(ik)}${a}</button>`).join('')}</span>`;
// Üst çubuk hiç yeniden çizilmez, bu yüzden bölüm değişince yerinden oynamaz. Yalnız yazısı ve seçili olanı değişir.
function cubuk() {
  const o = Studyo.burada() ? 'studyo' : 'hepsi', ad = { hepsi: ['Liste', dl('İşler', 'Work')], studyo: ['Video', dl('Stüdyo', 'Studio')] }, a = $('#ayarac');
  $('.y-menu').setAttribute('aria-label', dl('Bölümler', 'Sections')); if (!a.innerHTML) a.innerHTML = ikon('Ayarlar'); a.title = dl('Ayarlar', 'Settings'); a.setAttribute('aria-label', a.title);
  document.querySelectorAll('.y-menu button').forEach(b => { const g = b.dataset.git; b.innerHTML = `${ikon(ad[g][0])}<span>${ad[g][1]}</span>`; if (g === o) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
// İşler'in iki görünümü: #hepsi liste, #ofis ofis. Son seçilen hatırlanır, İşler'e dönünce o açılır.
let gorunum = document.documentElement.dataset.gorunum;
const git = y => location.hash = y === 'hepsi' ? gorunum : y === 'liste' ? 'hepsi' : y;
const ofiste = () => !Studyo.burada() && !bul() && gorunum === 'ofis';
// Sayfa değişince kaydırılan yer saklanır; listeye dönünce kaldığın yerden sürer.
const konum = new Map(); let eskiYer = location.hash;
const kaydir = y => { $('#sayfa').scrollTop = y; };
const bul = () => isler?.find(a => a.id === location.hash.slice(1));

function ana() {
  const of = gorunum === 'ofis';
  return `<main class="kab"><div class="ust"><h1 tabindex="-1">${dl('İşler', 'Work')}</h1><div class="arac">${secim(dl('Görünüm', 'View'), [['liste', 'Liste', dl('Liste', 'List')], ['ofis', 'Ofis', dl('Ofis', 'Office')]], of ? 'ofis' : 'liste')}<button class="y-dug" id="ac" data-k="ac">${ikon('Ekle')}${dl('Ekle', 'Add')}</button></div></div>
  ${of ? '' : isler.length ? '' : `<p class="y-soluk">${dl('Liste boş. Ekle ile bir klasör seç.', 'The list is empty. Use Add to pick a folder.')}</p>`}` + (of ? [] : isler).map(a => {
    const x = a.yapilan[0], n = a.sira[0];
    return `<button class="is y-dsatir" data-git="${a.id}" data-k="i-${a.id}"><span class="y-dblok ${renk(a)}">${im(a)}<span><b>${k(a.ad)}</b><small>${k(yazi(a))}</small></span></span>
  <span class="son"><span class="iki2">${a.hata ? k(hataDil(a.hata)) : x ? k(surumsuz(x.is)) : ''}</span></span><span class="sirada"><span class="iki2">${n ? k(n.is) : ''}</span></span>${n ? kim(n) : '<span class="kim"></span>'}</button>`;
  }).join('') + '</main>';
}
function ic(a) {
  const Y = tumu ? a.yapilan : a.yapilan.slice(0, 8);
  return `<main class="kab"><button class="y-dug y-sessiz geri" data-git="hepsi" data-k="geri">${ikon('Geri')}${dl('İşler', 'Work')}</button>
  <div class="ust"><div class="baslik">${im(a)}<div><h1 tabindex="-1">${k(a.ad)}</h1><span class="y-durum ${renk(a)}">${k(yazi(a))}</span>${a.kirli ? ` <small>${dl(`${a.kirli} dosya kaydedilmemiş`, `${a.kirli} files uncommitted`)}</small>` : ''}</div></div>
  <div class="arac">${a.klasor ? `<button class="y-dug" id="klasor" data-k="klasor">${ikon('Klasor')}${dl('Klasör', 'Folder')}</button>` : ''}${a.baglanti ? `<a class="y-dug" href="${k(a.baglanti)}" target="_blank" rel="noopener">${ikon('Ac')}${a.baglanti.includes('//github.com/') ? 'GitHub' : dl('Site', 'Site')}</a>` : ''}</div></div>
  ${a.hata ? `<p class="y-hata">${k(hataDil(a.hata))}</p>` : `<div class="iki"><div class="kartlar"><section class="y-kart"><h2>${dl('Sırada', 'Next')}</h2><ul class="y-liste">${a.sira.map((x, i) => `<li><button class="y-onay" role="checkbox" aria-checked="false" data-bit="${i}" data-k="b-${k(x.is)}" aria-label="${dl('Bitti', 'Done')}: ${k(x.is)}">${ikon('Tamam')}</button><span class="yay">${k(x.is)}</span>${kimSec(x, `data-kim="${i}"`, x.is)}</li>`).join('')}</ul>
  <form class="ekle" id="is"><input class="y-giris" id="yaz" data-k="yaz" maxlength="300" autocomplete="off" aria-label="${dl('Yeni iş', 'New task')}" placeholder="${dl('Yeni iş', 'New task')}"><button class="y-dug">${ikon('Ekle')}${dl('Ekle', 'Add')}</button></form></section>
  ${a.denenmedi.length ? `<section class="y-kart"><h2>${dl('Denenmedi', 'Not tested')}</h2><ul class="y-liste">${a.denenmedi.map(x => `<li>${k(x)}</li>`).join('')}</ul></section>` : ''}
  <button class="y-dug y-sessiz alta" id="cikar" data-k="cikar">${ikon('Kapat')}${dl('Listeden çıkar', 'Remove from list')}</button></div>
  <section class="y-kart"><h2>${dl('Yapılanlar', 'Done')}</h2><ul class="y-liste">${Y.map(x => `<li><span class="yay">${k(x.is)}</span><small>${gun(x.an)}</small></li>`).join('')}</ul>${Y.length < a.yapilan.length ? `<button class="y-dug y-sessiz alta" id="tumu" data-k="tumu">${ikon('Asagi')}${dl('Daha eskiler', 'Older')}</button>` : ''}</section></div>`}</main>`;
}

function haber(m, geri) {
  const h = $('#haber'); h.innerHTML = `<span>${k(m)}</span>${geri ? `<button>${dl('Geri al', 'Undo')}</button>` : ''}`; h.hidden = false;
  if (geri) h.lastChild.onclick = () => { h.hidden = true; geri(); };
  clearTimeout(saat); saat = setTimeout(() => h.hidden = true, geri ? 12e3 : 7e3);
}
async function iste(yol, g) {
  let r; try { r = await fetch(yol, g ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) } : {}); } catch { throw new Error(dl("Program kapanmış. Developer Hub'ı yeniden aç.", 'The program is closed. Open Developer Hub again.')); }
  const j = await r.json(); if (!r.ok) throw Object.assign(new Error(hataDil(j.hata)), { kod: r.status, simdi: j.simdi }); return j;
}
const koy = L => { isler = L; ham = JSON.stringify(L); };
async function yap(g, sonra) {
  try { koy((await iste('/api/is', g)).isler); ciz(); sonra?.(); }
  catch (e) { haber(e.message); if (e.kod === 409) yenile(); }
}
async function yenile(taze) {
  if (Studyo.burada()) return Studyo.yenile();
  if (isler && document.hidden) return;
  try {
    const L = await iste('/api/isler' + (taze === true ? '?taze' : ''));
    // Yazı yazılırken ekran yeniden çizilmez; değişiklik bir sonraki bakışta gelir.
    if (JSON.stringify(L) === ham || $('#yaz')?.value) return;
    koy(L); ciz();
  } catch (e) { if (isler) haber(e.message); else $('#sayfa').innerHTML = `<main class="kab"><p>${k(e.message)}</p></main>`; }
}

const sayfaCiz = () => ciz();
function ciz(yeni) {
  if (/^#(hepsi|ofis)$/.test(location.hash)) { const g = location.hash.slice(1); if (g !== gorunum) { gorunum = g; iste('/api/ayar', { gorunum }).catch(() => { }); } }
  cubuk(); ofisGoster();
  if (Studyo.burada()) return Studyo.ciz(yeni); Studyo.ort(false);
  if (!isler) return;
  const a = bul(), odak = document.activeElement?.dataset?.k, y = yeni ? (a ? 0 : konum.get(location.hash) || 0) : $('#sayfa').scrollTop; $('#sayfa').innerHTML = a ? ic(a) : ana();
  kaydir(y); ofisGoster();
  if (yeni) $('h1').focus({ preventScroll: true }); else if (odak) [...document.querySelectorAll('[data-k]')].find(e => e.dataset.k === odak)?.focus({ preventScroll: true });
  bagla(a);
}
// Ofis bir kez açılır, sonra yalnız gizlenir: geri dönünce yeniden yüklenmez, çalışanlar yerinde durur.
function ofisGoster() {
  const v = ofiste() && !!isler; let f = $('#ofis'); document.body.classList.toggle('ofisli', v);
  if (!f) { if (!v) return; f = document.createElement('iframe'); f.id = 'ofis'; f.src = '/ofis/'; $('#sayfa').after(f); }
  f.title = dl('Ofis', 'Office'); if (v) { delete f.dataset.gizli; const u = $('#sayfa .ust'); if (u) { f.style.setProperty('--ust', Math.round(u.offsetTop + u.offsetHeight + 12) + 'px'); f.style.width = $('#sayfa').clientWidth + 'px'; } } else f.dataset.gizli = '1';
}
function bagla(a) {
  document.querySelectorAll('[data-git]').forEach(b => b.onclick = () => git(b.dataset.git));
  if ($('#ac')) $('#ac').onclick = sec;
  if (!a) return;
  if ($('#klasor')) $('#klasor').onclick = () => iste('/api/klasor', { id: a.id }).catch(e => haber(e.message));
  if ($('#tumu')) $('#tumu').onclick = () => { tumu = true; ciz(); };
  if ($('#cikar')) $('#cikar').onclick = () => yap({ id: a.id, islem: 'cikar' }, () => { git('hepsi'); haber(dl(`${a.ad} listeden çıktı.`, `${a.ad} was removed from the list.`), () => yap({ id: a.id, islem: 'gerikoy' })); });
  document.querySelectorAll('[data-bit]').forEach(b => b.onclick = () => { const is = a.sira[b.dataset.bit].is; yap({ id: a.id, islem: 'bitir', is }, () => haber(dl('Yapılanlara geçti.', 'Moved to done.'), () => yap({ id: a.id, islem: 'geri', is }))); });
  document.querySelectorAll('[data-kim]').forEach(b => b.onclick = () => { const x = a.sira[b.dataset.kim], y = b.dataset.kimde; if (x.kim !== y) yap({ id: a.id, islem: 'kim', is: x.is }, () => haber(kimHaber(y), () => yap({ id: a.id, islem: 'kim', is: x.is }))); });
  if ($('#is')) $('#is').onsubmit = e => { e.preventDefault(); const is = $('#yaz').value.trim(); if (is) yap({ id: a.id, islem: 'yaz', is }, () => $('#yaz').focus()); };
}

const dhata = m => { $('#dhata').textContent = m || ''; $('#dhata').hidden = !m; };
async function ekle(g) {
  try { const r = await iste('/api/ekle', g); koy(r.isler); $('#ad').value = ''; $('#d').close(); ciz(); { const ad = isler.find(a => a.id === r.id)?.ad || ''; haber(dl(`${ad} eklendi.`, `${ad} added.`)); }; } catch (e) { dhata(e.message); }
}
async function sec() {
  $('#db').textContent = dl('Ne ekleyelim?', 'What shall we add?'); $('#kapat').innerHTML = ikon('Kapat'); $('#kapat').title = dl('Kapat', 'Close'); $('#kapat').setAttribute('aria-label', $('#kapat').title); $('#yeni button').innerHTML = ikon('Ekle') + dl('Ekle', 'Add');
  $('#ad').placeholder = dl('Bir iş adı ya da klasör yolu', 'A task name or a folder path'); $('#ad').setAttribute('aria-label', dl('Klasörü olmayan iş ya da klasör yolu', 'A task without a folder, or a folder path'));
  dhata(); $('#adaylar').innerHTML = ''; $('#d').showModal();
  try {
    const L = await iste('/api/adaylar'); $('#adaylar').innerHTML = L.map((x, i) => `<button class="aday" type="button" data-i="${i}"><span><b>${k(x.split('/').pop())}</b><small>${k(x)}</small></span>${ikon('Ekle')}</button>`).join('');
    document.querySelectorAll('[data-i]').forEach(b => b.onclick = () => ekle({ klasor: L[b.dataset.i] }));
  } catch (e) { dhata(e.message); }
}
$('#kapat').onclick = () => $('#d').close(); $('#d').onclick = e => { if (e.target === $('#d')) $('#d').close(); };
$('#yeni').onsubmit = e => { e.preventDefault(); const ad = $('#ad').value.trim(); if (ad) ekle({ ad }); };
addEventListener('resize', ofisGoster);
addEventListener('hashchange', () => { konum.set(eskiYer, $('#sayfa').scrollTop); eskiYer = location.hash; tumu = false; ciz(true); yenile(); });
document.addEventListener('visibilitychange', yenile); setInterval(yenile, 15e3);
// Ayarlar paneli: sayfayı değiştirmez, açık olan yerin üstünde durur.
const ayarAc = a => { const p = $('#ayar'); if (a) Studyo.ayarlar(); else if (p.contains(document.activeElement)) $('#ayarac').focus(); p.hidden = !a; $('#ayarac').setAttribute('aria-expanded', a); };
$('#ayarac').onclick = () => ayarAc($('#ayar').hidden); $('#gunc').onclick = () => ayarAc(true);
// Güncelleme ve kaldırma. Yeni sürüm varsa şeritte yeşil düğme, dar pencerede Ayarlar ikonunda nokta çıkar.
let G = null, gNot = '', gKur = false, kaldirSor = false;
function guncCiz() {
  const y = G?.yeni, s = $('#guncs'), kl = $('#kaldirs'); $('#gunc').hidden = !y; $('#gunc').textContent = dl('Güncelle', 'Update'); $('#ayarac').classList.toggle('y-nokta', !!y); if (!G || !s) return;
  s.innerHTML = gKur ? `<p>${dl('Güncelleme kuruluyor. Uygulama birkaç saniye içinde yeni sürümle açılacak, kayıtların kalır.', 'Installing the update. The app reopens in a few seconds and your records stay.')}</p>`
    : `<div class="y-satir"><span>${y ? dl('Yeni sürüm', 'New version') : dl('Sürüm', 'Version')} ${k(y ? y.surum : G.surum)}</span>${y ? `<button class="y-dug y-gunc" data-g="kur">${dl('Güncelle', 'Update')}</button>` : G.kurulu ? `<button class="y-dug" data-g="bak">${dl('Güncellemeleri denetle', 'Check for updates')}</button>` : ''}</div>${y?.notlar ? `<p class="y-kucuk not">${k(y.notlar)}</p>` : ''}${gNot}`;
  kl.innerHTML = !G.kurulu ? '' : kaldirSor ? `<p>${dl("Uygulama ve kısayolları Geri Dönüşüm Kutusu'na gider. Projelerine ve videolarına dokunulmaz.", 'The app and its shortcuts go to the Recycle Bin. Your projects and videos are not touched.')}</p><label class="tik"><input type="checkbox" id="veride">${dl('Listemi ve kayıtlarımı da sil', 'Also delete my list and records')}</label><div class="arac"><button class="y-dug y-sil" data-g="kaldir">${dl('Kaldır', 'Uninstall')}</button><button class="y-dug y-sessiz" data-g="vazgec">${dl('Vazgeç', 'Cancel')}</button></div>`
    : `<button class="y-dug y-sessiz" data-g="sor">${ikon('Kaldir')}${dl('Uygulamayı kaldır', 'Uninstall the app')}</button>`;
}
const gHata = e => { gNot = `<p class="y-kucuk y-hata">${k(e.message)}</p>`; guncCiz(); };
const guncBak = async taze => { try { G = await iste('/api/guncelleme' + (taze ? '?taze' : '')); gNot = taze && !G.yeni ? `<p class="y-kucuk">${dl('En yeni sürümü kullanıyorsun.', 'You have the latest version.')}</p>` : ''; guncCiz(); } catch (e) { if (taze) gHata(e); } };
$('#ayar').addEventListener('click', async e => {
  const b = e.target.closest('[data-g]'), g = b?.dataset.g; if (!g) return;
  if (g === 'bak') { b.disabled = true; return guncBak(true); }
  if (g === 'sor' || g === 'vazgec') { kaldirSor = g === 'sor'; guncCiz(); return $(kaldirSor ? '[data-g=vazgec]' : '[data-g=sor]').focus(); }
  b.disabled = true;
  try {
    await Studyo.bitir();
    if (g === 'kur') { gKur = true; guncCiz(); await iste('/api/guncelle', {}); return Serit.cik(); } // açık pencere dosyaları kilitler; yeni sürümü betik açar
    await iste('/api/kaldir', { veriDe: $('#veride').checked }); document.body.innerHTML = `<main class="kab"><h1>${dl('Uygulama kaldırılıyor', 'Uninstalling')}</h1><p>${dl('Bu pencereyi kapatabilirsin.', 'You can close this window.')}</p></main>`; Serit.cik();
  } catch (x) { gKur = false; b.disabled = false; gHata(x); }
});
guncBak(); setInterval(() => guncBak(), 36e5);
document.addEventListener('pointerdown', e => { if (!e.target.closest('#ayar,#ayarac,#haber')) ayarAc(false); });
addEventListener('blur', () => { if (document.activeElement?.id === 'ofis') ayarAc(false); }); // ofisin içine tıklanınca olay buraya gelmez
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#ayar').hidden) ayarAc(false); });
// Eskiden tarayıcıda duran seçimler bir kez sunucuya taşınır; yeni pencere tarayıcının kaydını göremez.
try { const { hubDil, hubGorunum } = localStorage; if (hubDil || hubGorunum) iste('/api/ayar', { dil: hubDil, gorunum: hubGorunum }).then(() => { localStorage.removeItem('hubDil'); localStorage.removeItem('hubGorunum'); location.reload(); }).catch(() => { }); } catch { }
cubuk(); bagla(); yenile().then(() => yenile(true)); // önce bilinen, sonra GitHub'a yeniden sorulan
