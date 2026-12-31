// Stüdyo bölümü: Takvim (açılış), Masa, ikisinin üstünde açılan video penceresi (#vp); Ayarlar paneli de burada. Renk ortak durum kuralıdır: yeşil yayında, mercan gecikti, lime günü bugün.
'use strict';
const Studyo = (() => {
  const PLAT = { yt: 'YouTube', shorts: 'Shorts', ig: 'Instagram', tt: 'TikTok', x: 'X' }, SEKME = () => ({ metin: dl('Metin', 'Script'), baslik: dl('Başlık', 'Title'), kapak: dl('Kapak', 'Cover'), aciklama: dl('Açıklama', 'Description'), video: 'Video' });
  let S = null, ham = '', sek = '', suz = '', kayma = 0, cikan = false, bekleyen = new Map(), kaydedici, suruklenen = '', arka = 'studyo', basilan = null;
  const taslak = new Map(); // düzeltilen ama kaydedilmemiş yazılar: anahtar -> { id, alan, alt, once, deger, simdi }
  const adim = a => DIL === 'en' && a.en ? { ...a, ...a.en } : a, A = () => S.adimlar.map(adim), K = () => S.kurallar, vid = id => S.videolar.find(v => v.id === id), masada = () => S.videolar.filter(v => !v.gizli);
  const sayfa = () => location.hash.split('/')[1] || '', acik = () => S && vid(decodeURIComponent(sayfa()));
  const iki = n => String(n).padStart(2, '0'), yazT = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`, okuT = s => { const [y, a, g] = s.split('-').map(Number); return new Date(y, a - 1, g, 12); };
  const gunEkle = (s, n) => { const d = okuT(s); d.setDate(d.getDate() + n); return yazT(d); }, bugun = () => yazT(new Date()), tarihYaz = (s, o = { day: 'numeric', month: 'long' }) => okuT(s).toLocaleDateString(yerel(), o);
  const yayinda = v => v.adim === A().length - 1, gunRenk = t => t < bugun() ? 'y-d-dikkat' : t === bugun() ? 'y-d-acik' : '';
  const planlar = v => S.planlar.filter(p => p.v === v.id).sort((a, b) => a.t < b.t ? -1 : 1), gunu = v => (planlar(v).find(p => p.p === anaYer(v)) || planlar(v)[0])?.t;
  const bekle = () => masada().filter(v => v.kim === 'sen' && v.adim > 0 && !yayinda(v)).sort((a, b) => (gunu(a) || '9') < (gunu(b) || '9') ? -1 : 1);

  const kucuk = s => s.toLocaleLowerCase('tr'), YER = /\[[^\]\n]+\](?!\()/g;
  // Tek metin yeri: kısa videoda kisa-metin.md, uzun videoda metin.md. Klasörü olmayan fikrin tek metni var.
  const metinAl = v => v.klasor && v.tur === 'kisa' ? 'kisaMetin' : 'metin', metni = v => v[metinAl(v)], anaYer = v => v.tur === 'kisa' && K().plat.includes('shorts') ? 'shorts' : K().plat[0];
  const okunan = v => metni(v).split('\n').filter(l => l.trim() && !/^(#|>|- |\||```)/.test(l)).join('\n');
  const yorumSay = v => (okunan(v).match(YER) || []).length, yasakBul = v => K().yasak.filter(y => kucuk(okunan(v)).includes(kucuk(y)));
  const OTO = {
    yorum: v => !!metni(v) && !yorumSay(v), yasak: v => !!metni(v) && !yasakBul(v).length, selam: v => !!K().selam && metni(v).replace(/\s+/g, ' ').includes(K().selam),
    baslik: v => v.secili, aciklama: v => !!v.acik[anaYer(v)], tarih: v => !!gunu(v)
  };
  function vurgula(s) {
    const kc = kucuk(s); if (kc.length !== s.length) return k(s);
    let c = '', i = 0; while (i < s.length) { const y = K().yasak.find(y => kc.startsWith(kucuk(y), i)); if (y) { c += `<mark title="${dl('Yasak ifade', 'Banned phrase')}">${k(s.slice(i, i + y.length))}</mark>`; i += y.length; } else c += k(s[i++]); } return c;
  }
  const satir = s => { let c = '', i = 0; for (const m of s.matchAll(YER)) { c += vurgula(s.slice(i, m.index)) + `<span class="yer">${k(m[0].slice(1, -1))}</span>`; i = m.index + m[0].length; } return (c + vurgula(s.slice(i))).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  const metinHtml = m => m.split('\n').map(l => !l.trim() ? '' : /^#/.test(l) ? `<h3>${satir(l.replace(/^#+\s*/, ''))}</h3>` : /^>/.test(l) ? `<p class="ekran">${satir(l.replace(/^>\s?/, ''))}</p>` : `<p>${satir(l.replace(/^- /, '• '))}</p>`).join('');
  const sure = v => { const n = okunan(v).replace(YER, '').split(/\s+/).filter(Boolean).length; const y = yorumSay(v), sn = n / 140 * 60, kisa = sn < 90, d = kisa ? Math.max(5, Math.round(sn / 5) * 5) : Math.round(sn / 60); return dl(`${n} kelime, yaklaşık ${d} ${kisa ? 'saniye' : 'dakika'}${y ? `, ${y} yorum yeri boş` : ''}`, `${n} words, about ${d} ${kisa ? 'seconds' : 'min'}${y ? `, ${y} comment spots empty` : ''}`); };

  const gunEt = v => { const t = gunu(v); if (!t || yayinda(v)) return ''; const n = Math.round((okuT(t) - okuT(bugun())) / 864e5); return `<span class="${n > 0 ? 'et' : 'y-durum ' + gunRenk(t)}">${n < 0 ? dl(`${-n} gün gecikti`, `${-n} days late`) : n === 0 ? dl('Bugün', 'Today') : n === 1 ? dl('Yarın', 'Tomorrow') : dl(`${n} gün kaldı`, `${n} days left`)}</span>`; };
  const kap = (s, ic) => `<main class="kab st"><div class="ust"><h1 tabindex="-1">${dl('Stüdyo', 'Studio')}</h1><div class="arac">${secim(dl('Stüdyo sayfaları', 'Studio pages'), [['studyo', 'Tarih', dl('Takvim', 'Calendar')], ['studyo/masa', 'Liste', dl('Masa', 'Desk')]], s)}<button class="y-dug" data-st="yeni" data-k="yeni">${ikon('Ekle')}${dl('Ekle', 'Add')}</button></div></div>${ic}</main>`;
  const adimlar = v => A().map((x, n) => [x, n <= v.adim ? 'gecti' : '']);

  // Sende bekleyen işler: Masa'nın üstünde ve takvimin altında aynı liste.
  const bekleyenler = () => { const B = bekle(); return B.length ? `<ul class="bekleyen y-kart y-liste">${B.map(v => { const a = A()[v.adim]; return `<li><b>${k(a.is)}</b><button class="ad" data-git="studyo/${k(v.id)}" data-k="b-${k(v.id)}">${k(v.ad)}</button>${gunEt(v)}<button class="y-dug" data-k="d-${k(v.id)}" ${a.bak ? `data-git="studyo/${k(v.id)}" aria-label="${dl('Bak', 'Review')}: ${k(v.ad)}">${dl('Bak', 'Review')}` : `data-st="ilerle" data-id="${k(v.id)}" aria-label="${k(a.dugme)}: ${k(v.ad)}">${k(a.dugme)}`}</button></li>`; }).join('')}</ul>` : ''; };
  function masa() {
    const B = bekle(), L = masada().sort((a, b) => yayinda(a) - yayinda(b) || b.adim - a.adim), C = S.videolar.filter(v => v.gizli);
    return kap('studyo/masa', bekleyenler()
      + (L.length ? `<div class="y-kart yollar">${L.map(v => `<button class="yol" data-git="studyo/${k(v.id)}" data-k="y-${k(v.id)}"><span class="yad"><span>${k(v.ad)}</span>${B.includes(v) || !gunRenk(gunu(v) || '9') ? '' : gunEt(v)}</span><span class="adimlar ${yayinda(v) ? 'y-d-iyi' : ''}">${adimlar(v).map(([x, c], n) => `<span class="${c} ${n === v.adim ? 'simdiki' : ''}">${k(x.ad)}</span>`).join('')}</span></button>`).join('')}</div>` : `<p class="y-soluk">${dl('Masa boş. Bir fikir ekle.', 'The desk is empty. Add an idea.')}</p>`)
      + (C.length ? `<button class="y-dug y-sessiz alta" data-st="cikan" data-k="cikan" aria-expanded="${cikan}">${ikon(cikan ? 'Asagi' : 'Ileri')}${dl('Masadan çıkanlar', 'Off the desk')} (${C.length})</button>${cikan ? `<ul class="y-liste y-kart yollar">${C.map(v => `<li><span class="yay">${k(v.ad)}</span><button class="y-dug" data-st="goster" data-id="${k(v.id)}">${dl('Geri koy', 'Put back')}</button></li>`).join('')}</ul>` : ''}` : ''));
  }

  const alan = (v, ad, etiket, deger, o = {}) => `<label>${etiket}<textarea class="y-giris" data-alan="${ad}" data-alt="${o.alt || ''}" data-id="${k(v.id)}" data-k="t-${ad}${o.alt || ''}" rows="${o.satir || 3}" ${o.sinir ? `maxlength="${o.sinir}"` : ''} placeholder="${o.ornek || ''}">${k(deger)}</textarea></label>`;
  // Dosyadaki yazı: önce okunur hali, Düzenle'ye basınca kutu. Yalnız Kaydet dosyaya yazar; kaydedilmeyen yazı sayfadan çıkınca da durur.
  const DUZ = () => `<div class="sira"><button class="y-dug y-ana">${dl('Kaydet', 'Save')}</button><button type="button" class="y-dug y-sessiz" data-st="birak">${dl('Vazgeç', 'Cancel')}</button></div>`;
  const an = (v, alan, alt = '') => JSON.stringify([v.id, alan, alt]);
  const duzenle = (v, alan, alt, ad, dolu = true) => `<button class="y-dug y-sessiz duz" data-st="duzenle" data-alan-ad="${alan}" data-alt="${k(alt)}" data-k="e-${k(an(v, alan, alt))}" aria-label="${dolu ? dl('Düzenle', 'Edit') : dl('Yaz', 'Write')}: ${k(ad)}">${dolu ? dl('Düzenle', 'Edit') : dl('Yaz', 'Write')}</button>`;
  function kutu(v, alan, alt, ad, tek) {
    const a = an(v, alan, alt), t = taslak.get(a); if (!t) return '';
    const o = `data-taslak="${k(a)}" data-alt="${k(alt)}" data-k="w-${k(a)}" aria-label="${k(ad)}"`;
    return `<form class="duzen" data-form="duzelt" data-a="${k(a)}">${tek ? `<input class="y-giris" ${o} autocomplete="off" ${alan === 'baslik' ? 'maxlength="100"' : alan === 'shorts' ? 'maxlength="80"' : 'maxlength="60"'} value="${k(t.deger)}">` : `<textarea class="y-giris" ${o} rows="${/metin$/i.test(alan) ? 16 : 5}">${k(t.deger)}</textarea>`}
    ${alan === 'metin' ? `<small>${dl('## ile başlayan satır bölüm başlığıdır, > ile başlayan okunmaz.', 'A line starting with ## is a section title, one starting with > is not read aloud.')}</small>` : ''}
    ${t.simdi === undefined ? DUZ() : `<div class="cakisma" role="alert"><b>${dl('Bu yazı sen yazarken başka yerden değişmiş.', 'This text was changed elsewhere while you were writing.')}</b><p>${dl('Hiçbir şey ezilmedi, seninki yukarıda duruyor. Dosyada şimdi bu var:', 'Nothing was overwritten, yours is still above. The file now says:')}</p><div class="simdi">${k(t.simdi) || dl('(yazı kalkmış)', '(the text is gone)')}</div><div class="sira">${t.simdi || !tek || alan === 'kapakYazi' ? `<button class="y-dug y-ana">${dl('Benimkini kaydet', 'Save mine')}</button>` : ''}<button type="button" class="y-dug" data-st="birak">${dl('Dosyadakini koru', 'Keep the file version')}</button></div></div>`}</form>`;
  }
  const yazi = (v, alan, alt, ad, deger, gorunum) => kutu(v, alan, alt, ad) || `<div class="tust"><h3>${ad}</h3>${duzenle(v, alan, alt, ad, !!deger)}</div>${deger ? gorunum : ''}`;
  const listesi = (v, alan, L) => [...new Set([...L, ...[...taslak.values()].filter(t => t.id === v.id && t.alan === alan).map(t => t.alt)])]; // dosyadan kalkan satırın yazılmakta olan hali kaybolmasın
  const TUR = () => [['kisa', dl('Kısa video', 'Short video')], ['uzun', dl('Uzun video', 'Long video')]];
  const kesitler = v => `<div class="ara"><h3>${dl('Bu videodan çıkacak kısalar', 'Shorts cut from this video')}</h3></div>${listesi(v, 'shorts', v.shorts).length ? `<ul class="y-liste">${listesi(v, 'shorts', v.shorts).map((s, i) => { const p = planlar(v).find(p => p.ad === s); return `<li>${kutu(v, 'shorts', s, dl('Kısa video fikri', 'Short video idea'), true) || `<span class="yay">${k(s)}</span>${duzenle(v, 'shorts', s, s)}`}<button class="y-dug" data-k="s-${i}" ${p ? `data-st="plan" data-plan="${p.id}">${tarihYaz(p.t)}` : `data-st="koy" data-p="shorts" data-ad="${k(s)}">${dl('Takvime koy', 'Schedule')}`}</button></li>`; }).join('')}</ul>` : `<p class="y-soluk">${dl('Kısa video fikri yok.', 'No short video ideas.')}</p>`}<form class="ekle" data-form="shorts" data-id="${k(v.id)}"><input class="y-giris" name="d" data-k="ys" required maxlength="80" autocomplete="off" aria-label="${dl('Yeni kısa video fikri', 'New short video idea')}" placeholder="${dl('Yeni kısa video fikri', 'New short video idea')}"><button class="y-dug">${dl('Ekle', 'Add')}</button></form>`;
  const SEK = {
    metin: v => `<div class="y-secim tur" role="group" aria-label="${dl('Video türü', 'Video type')}">${TUR().map(([y, a]) => `<button data-st="tur" data-deger="${y}" data-k="tur-${y}" aria-pressed="${v.tur === y}">${a}</button>`).join('')}</div>` + (v.klasor ? (metni(v) ? '' : `<div class="alanlar">${alan(v, 'not', dl('Fikrin notu', 'Idea note'), v.fikir, { sinir: 2000 })}</div>`) + yazi(v, metinAl(v), '', dl('Okunacak metin', 'Text to read aloud'), metni(v), `<small>${sure(v)}</small><div class="metin">${metinHtml(metni(v))}</div>`)
      : `<div class="alanlar">${alan(v, 'not', dl('Fikrin notu', 'Idea note'), v.fikir, { sinir: 2000 })}${alan(v, 'metin', dl('Metin', 'Script'), v.metin, { satir: 14, sinir: 60000, ornek: dl('Okunacak metin', 'Text to read aloud') })}</div>`) + (v.tur === 'uzun' ? kesitler(v) : ''),
    baslik: v => `<ul class="y-liste">${listesi(v, 'baslik', [...v.basliklar, v.ad]).map(b => `<li>${kutu(v, 'baslik', b, dl('Başlık', 'Title'), true) || `<label class="tik"><input type="radio" name="baslik" data-id="${k(v.id)}" value="${k(b)}" data-k="r-${k(b)}" ${v.secili && b === v.ad ? 'checked' : ''}><span>${k(b)}</span></label><small>${b.length} ${dl('harf', 'characters')}</small>${duzenle(v, 'baslik', b, b)}`}</li>`).join('')}</ul><form class="ekle" data-form="baslik" data-id="${k(v.id)}"><input class="y-giris" name="d" data-k="yb" required maxlength="100" autocomplete="off" aria-label="${dl('Yeni başlık', 'New title')}" placeholder="${dl('Yeni başlık', 'New title')}"><button class="y-dug">${dl('Ekle', 'Add')}</button></form>`,
    kapak: v => { const ic = v.kapak ? `<img src="/kapak/${encodeURIComponent(v.id)}?${v.kapak}" alt="${dl('Kapak', 'Cover')}">` : v.kapakYazi ? `<span>${k(v.kapakYazi)}</span>` : `<small>${dl('Kapak görseli yok', 'No cover image')}</small>`; const d = v.tur === 'kisa' ? 'dikey' : ''; return `<div class="kapak ${d} ${v.kapak ? 'var' : ''}">${ic}</div><div class="kucuk"><div class="kapak mini ${d} ${v.kapak ? 'var' : ''}">${ic}</div><small>${dl('Telefonda bu boyda görünür.', 'This is its size on a phone.')}</small></div>${v.klasor ? kutu(v, 'kapakYazi', '', dl('Kapak yazısı', 'Cover text'), true) || `<div class="tust"><p>${dl('Kapak yazısı', 'Cover text')}: <b>${k(v.kapakYazi) || '–'}</b></p>${duzenle(v, 'kapakYazi', '', dl('Kapak yazısı', 'Cover text'), !!v.kapakYazi)}</div>` : `<label>${dl('Kapak yazısı', 'Cover text')}<input class="y-giris" data-alan="kapakYazi" data-id="${k(v.id)}" data-k="ky" maxlength="40" value="${k(v.kapakYazi)}"></label>`}`; },
    aciklama: v => `<div class="alanlar">${K().plat.map(p => `<div>${v.klasor ? yazi(v, 'acik', p, PLAT[p], v.acik[p], `<p class="dosyadan">${k(v.acik[p])}</p>`) : alan(v, 'acik', PLAT[p], v.acik[p] || '', { alt: p, satir: p === 'yt' ? 6 : 3, sinir: p === 'x' ? 280 : 5000 })}${v.klasor && !v.acik[p] ? '' : `<button class="y-dug y-sessiz" data-st="kopya" data-alt="${p}" data-k="c-${p}" aria-label="${dl('Kopyala', 'Copy')}: ${PLAT[p]}">${dl('Kopyala', 'Copy')}</button>`}</div>`).join('')}</div>`,
    video: v => v.film ? `<h3 class="dosyadan">${k(v.film)}</h3><div class="sira film"><button class="y-dug y-ana" data-st="film" data-k="film">${ikon('Video')}${dl('Videoyu aç', 'Open video')}</button><button class="y-dug" data-st="film" data-goster="1" data-k="filmyer">${ikon('Klasor')}${dl('Klasörde göster', 'Show in folder')}</button></div>` : `<p class="y-soluk">${v.klasor ? dl('Bitmiş video yok. cikti klasörüne konunca burada açılır.', 'No finished video yet. It opens here once it is in the cikti folder.') : dl('Bu fikrin henüz klasörü yok.', 'This idea has no folder yet.')}</p>`
  };
  function video(v) {
    const a = A()[v.adim], s = SEK[sek] ? sek : SEK[a.sekme] ? a.sekme : 'metin';
    return `<div class="ust"><h1 id="vb" tabindex="-1">${k(v.ad)}</h1><div class="arac">${v.klasor ? `<button class="y-dug" data-st="klasor" data-k="klasor">${ikon('Klasor')}${dl('Klasör', 'Folder')}</button>` : ''}<button class="y-ik" data-st="vkapat" data-k="vkapat" aria-label="${dl('Kapat', 'Close')}" title="${dl('Kapat', 'Close')}">${ikon('Kapat')}</button></div></div>
    <div class="st"><div class="adimlar buyuk ${yayinda(v) ? 'y-d-iyi' : ''}" role="group" aria-label="${dl('Adımlar', 'Steps')}">${adimlar(v).map(([x, c], n) => `<button class="${c} ${n === v.adim ? 'simdiki' : ''}" data-st="adim" data-deger="${x.id}" data-k="m-${x.id}" ${n === v.adim ? 'aria-current="step"' : ''}>${k(x.ad)}</button>`).join('')}</div>
    <div class="video"><section><div class="y-secim sekme" role="tablist" aria-label="${dl('Videonun parçaları', 'Parts of the video')}">${Object.entries(SEKME()).map(([y, ad]) => `<button role="tab" id="s-${y}" aria-controls="parca" aria-selected="${y === s}" tabindex="${y === s ? 0 : -1}" data-st="sekme" data-deger="${y}" data-k="s-${y}">${ad}</button>`).join('')}</div><div class="y-kart" id="parca" role="tabpanel" aria-labelledby="s-${s}">${SEK[s](v)}</div></section>
    <aside>${a.is ? `<div class="siradaki y-kart"><h2>${k(a.is)}</h2><div class="sira"><button class="y-dug y-ana" data-st="ilerle" data-id="${k(v.id)}" data-k="ilerle">${k(a.dugme)}</button>${kimSec(v, 'data-st="kim"', a.is)}</div></div>` : ''}
    ${a.kontrol?.length ? `<div class="y-kart"><h2>${dl('Kontrol', 'Checklist')}</h2>${S.adimlar[v.adim].kontrol.map((c, i) => { const o = c.oto && OTO[c.oto], t = `${a.id}: ${c.is || c}`, ad = a.kontrol[i].is || a.kontrol[i]; return `<label class="tik ${o ? 'oto' : ''}"><input type="checkbox" ${o ? `disabled ${o(v) ? 'checked' : ''}` : `data-tik="${k(t)}" data-id="${k(v.id)}" data-k="${k(t)}" ${v.tik[t] ? 'checked' : ''}`}><span>${k(ad)}</span></label>`; }).join('')}</div>` : ''}
    <div class="y-kart"><h2>${dl('Takvim', 'Calendar')}</h2>${planlar(v).length ? `<ul class="y-liste">${planlar(v).map(p => `<li><span class="yay">${PLAT[p.p]}${p.ad ? `<br><small>${k(p.ad)}</small>` : ''}</span><button class="y-dug" data-st="plan" data-plan="${p.id}" data-k="${p.id}">${tarihYaz(p.t)}</button></li>`).join('')}</ul>` : ''}<button class="y-dug" data-st="koy" data-k="koy">${ikon('Tarih')}${dl('Tarih ekle', 'Add a date')}</button></div>
    <div><button class="y-dug y-sessiz alta" data-st="gizle" data-k="gizle">${ikon('Kapat')}${dl('Masadan çıkar', 'Take off the desk')}</button></div></aside></div></div>`;
  }
  const asama = (v, t) => `<small class="${yayinda(v) ? 'y-durum y-d-iyi' : gunRenk(t) && 'y-durum ' + gunRenk(t)}">${k(A()[v.adim].ad)}${yayinda(v) || t > bugun() ? '' : t < bugun() ? dl(', gecikti', ', late') : dl(', bugün', ', today')}</small>`;
  function takvim() {
    const b = bugun(), pzt = gunEkle(b, -((okuT(b).getDay() + 6) % 7) + kayma * 28), G = Array.from({ length: 28 }, (_, i) => gunEkle(pzt, i)), L = S.planlar.filter(p => !vid(p.v).gizli && (!suz || p.p === suz));
    return kap('studyo', `<div class="tust"><div class="donem"><button class="y-ik" data-st="hafta" data-deger="-1" data-k="h-" aria-label="${dl('Önceki dört hafta', 'Previous four weeks')}">${ikon('Geri')}</button><h2 aria-live="polite">${tarihYaz(G[0])} – ${tarihYaz(G[27])}</h2><button class="y-ik" data-st="hafta" data-deger="1" data-k="h+" aria-label="${dl('Sonraki dört hafta', 'Next four weeks')}">${ikon('Ileri')}</button>${kayma ? `<button class="y-dug y-sessiz" data-st="hafta" data-deger="0" data-k="h0">${dl('Bugün', 'Today')}</button>` : ''}</div><div class="y-secim" role="group" aria-label="${dl('Nerede', 'Where')}">${[['', dl('Hepsi', 'All')], ...K().plat.map(p => [p, PLAT[p]])].map(([p, a]) => `<button data-st="suz" data-deger="${p}" data-k="z-${p}" aria-pressed="${p === suz}">${a}</button>`).join('')}</div></div>
    <div class="haftalar">${G.slice(0, 7).map(t => `<span class="gunad">${tarihYaz(t, { weekday: 'short' })}</span>`).join('')}${G.map((t, i) => { const B = L.filter(p => p.t === t); return `<div class="gun ${t < b ? 'gecmis' : t === b ? 'bugun' : ''} ${B.length || t === b ? '' : 'yok'}" data-gun="${t}"><button class="no" data-st="gun" data-deger="${t}" data-k="g-${t}" aria-label="${tarihYaz(t)}, ${dl('yayın ekle', 'add a post')}">${okuT(t).getDate()}<span class="${i === 0 || okuT(t).getDate() === 1 ? '' : 'telefonda'}"> ${tarihYaz(t, { month: 'short' })}</span></button>${B.map(p => `<button class="yayin" draggable="true" data-git="studyo/${k(p.v)}" data-plan="${p.id}" data-k="${p.id}" title="${dl('Aç, ya da sürükleyip gününü değiştir', 'Open, or drag to another day')}"><b>${PLAT[p.p]}</b> ${k(p.ad || vid(p.v).ad)}${asama(vid(p.v), p.t)}</button>`).join('')}</div>`; }).join('')}</div>
    ${bekle().length ? `<div class="ara"><h2>${dl('Sende bekleyenler', 'Waiting for you')}</h2></div>${bekleyenler()}` : ''}`);
  }
  // Ayarlar paneli (#ayar): sayfa yenilense de açık kalır, yalnız kendi yazılanları değişince yeniden çizilir.
  async function ayarlar() {
    const p = $('#ayar'), odak = p.contains(document.activeElement) && document.activeElement.dataset.k; if (!S) await yenile();
    p.innerHTML = `<div class="y-satir"><h2 id="ayarb">${dl('Ayarlar', 'Settings')}</h2><button class="y-ik" data-st="ayarkapat" aria-label="${dl('Kapat', 'Close')}" title="${dl('Kapat', 'Close')}">${ikon('Kapat')}</button></div><div id="guncs" role="status"></div>
    <div class="y-satir"><span>${dl('Dil', 'Language')}</span><span class="y-secim" role="group" aria-label="${dl('Dil', 'Language')}">${[['en', 'English'], ['tr', 'Türkçe']].map(([d, a]) => `<button lang="${d}" data-st="dil" data-deger="${d}" data-k="dil-${d}" aria-pressed="${DIL === d}">${a}</button>`).join('')}</span></div>
    ${S ? `<h2 class="ara">${dl('Stüdyo', 'Studio')}</h2>${Object.entries(PLAT).map(([y, a]) => `<div class="y-satir"><span>${a}</span><button class="y-anahtar" role="switch" data-st="plat" data-deger="${y}" data-k="p-${y}" aria-checked="${K().plat.includes(y)}" aria-label="${a}"></button></div>`).join('')}
    <label>${dl('Yasak ifadeler', 'Banned phrases')}<input class="y-giris" data-kural="yasak" data-k="ys" value="${k(K().yasak.join(', '))}" placeholder="${dl('Virgülle ayır', 'Separate with commas')}"></label><label>${dl('Kapanış selamı', 'Closing line')}<textarea class="y-giris" data-kural="selam" data-k="sl" rows="2" maxlength="300">${k(K().selam)}</textarea></label>` : ''}<div id="kaldirs"></div>`; guncCiz();
    if (odak) [...p.querySelectorAll('[data-k]')].find(e => e.dataset.k === odak)?.focus({ preventScroll: true });
  }

  function ciz(yeni) {
    if (!S) { $('#sayfa').innerHTML = `<main class="kab"></main>`; return yenile(); }
    const v = acik(), p = $('#vp section'), acikti = !$('#vp').hidden, odak = document.activeElement?.dataset?.k, y = yeni && !v && !acikti ? konum.get(location.hash) || 0 : $('#sayfa').scrollTop, py = yeni ? 0 : p.scrollTop; if (yeni) sek = '';
    if (!v) arka = sayfa() === 'masa' ? 'studyo/masa' : 'studyo';
    $('#sayfa').innerHTML = arka === 'studyo' ? takvim() : masa(); if (v) p.innerHTML = video(v); ort(!!v); p.scrollTop = py;
    document.querySelectorAll('#sayfa [data-git]').forEach(b => b.onclick = () => git(b.dataset.git));
    kaydir(y); const kapanan = yeni && acikti && !v && [...document.querySelectorAll('#sayfa [data-git]')].find(b => b.dataset.git === sonVideo);
    (yeni ? kapanan || (v ? $('#vb') : $('h1')) : odak && [...(v ? p : document).querySelectorAll('[data-k]')].find(e => e.dataset.k === odak))?.focus?.({ preventScroll: true }); if (v) sonVideo = 'studyo/' + v.id;
  }
  // Video penceresi: şerit (pencere düğmeleri, Ayarlar) ve bildirim üstünde kalsın diye <dialog> değil; arkadaki sayfa inert olur.
  let sonVideo = '';
  const ort = a => { $('#vp').hidden = !a; $('#sayfa').inert = a; if (!a) $('#vp section').innerHTML = ''; }, vkapat = () => { location.hash = arka; };
  const koy = o => { S = o; ham = JSON.stringify(o); }, burada = () => /^#studyo(\/|$)/.test(location.hash);
  const yaziliyor = () => bekleyen.size || suruklenen || $('#sd').open || document.activeElement?.matches?.(':is(#sayfa, #vp) :is(textarea, input:not([type=radio]):not([type=checkbox]))');
  async function yenile() {
    if (S && (document.hidden || yaziliyor())) return;
    try { const o = await iste('/api/studyo'); if (S && (JSON.stringify(o) === ham || yaziliyor())) return; koy(o); if (burada()) ciz(); }
    catch (e) { if (!burada()) return; if (S) haber(e.message); else $('#sayfa').innerHTML = `<main class="kab"><div class="ust"><h1>${dl('Stüdyo', 'Studio')}</h1></div><p class="y-hata">${k(e.message)}</p></main>`; bagla(); }
  }
  async function yolla(g, m) {
    try { await kaydet(); const r = await iste('/api/studyo', g); koy(r.studyo); if (burada()) ciz(); if (m) haber(m, () => yolla({ islem: 'geri' })); return r; }
    catch (e) { haber(e.message); if (e.kod === 409) yenile(); }
  }
  // Yazılanlar yarım saniye durunca kaydedilir; ekran yeniden çizilmez.
  async function kaydet() {
    clearTimeout(kaydedici);
    for (const [a, g] of [...bekleyen]) { const r = await iste('/api/studyo', g); if (bekleyen.get(a) === g) bekleyen.delete(a); koy(r.studyo); }
  }
  const sirala = g => { bekleyen.set(`${g.id}|${g.islem}|${g.alt}`, g); clearTimeout(kaydedici); kaydedici = setTimeout(() => kaydet().catch(e => haber(e.message)), 500); };

  const kirli = v => [...taslak.values()].filter(t => t.deger.trim() !== t.once && (!v || t.id === v.id));
  async function duzelt(a) {
    const t = taslak.get(a); if (!t || t.yolda) return; if (t.deger.trim() === t.once) { taslak.delete(a); return ciz(); }
    t.yolda = true;
    try { await kaydet(); const g = t.deger, r = await iste('/api/studyo', { islem: 'duzelt', id: t.id, alan: t.alan, alt: t.alt, once: t.once, deger: g }); if (t.deger === g) taslak.delete(a); else t.once = g.trim(); koy(r.studyo); if (burada()) ciz(); haber(dl('Dosyaya kaydedildi.', 'Saved to the file.'), () => yolla({ islem: 'geri' })); }
    catch (e) { if (typeof e.simdi !== 'string') return haber(e.message); t.simdi = e.simdi; t.once = e.simdi || t.once; ciz(); $('.cakisma')?.scrollIntoView({ block: 'center' }); } // yeniden Kaydet'e basarsa bu kez gördüğü halin üstüne yazar
    finally { t.yolda = false; }
  }

  const pencere = ic => { const d = $('#sd'); d.innerHTML = ic; if (!d.open) d.showModal(); }, KAPAT = () => `<button type="button" class="y-dug y-sessiz" data-st="kapat">${dl('Vazgeç', 'Cancel')}</button>`;
  const fikirPen = () => pencere(`<form data-form="fikir"><h2 id="sb">${dl('Yeni fikir', 'New idea')}</h2><label>${dl('Aklındaki ne?', "What's on your mind?")}<textarea class="y-giris" name="d" rows="3" required maxlength="300"></textarea></label><div class="sira"><button class="y-dug y-ana">${dl('Ekle', 'Add')}</button>${KAPAT()}</div></form>`);
  function planPen(p, o = {}) {
    const id = p?.v || o.v, ad = p?.ad || o.ad || '';
    pencere(`<form data-form="plan" data-plan="${p?.id || ''}" data-ad="${k(ad)}"><h2 id="sb">${p ? dl('Yayını taşı', 'Move the post') : dl('Takvime koy', 'Schedule')}</h2>${id ? `<p class="y-soluk">${k(ad || vid(id).ad)}</p><input type="hidden" name="v" value="${k(id)}">` : `<label>Video<select class="y-giris" name="v">${masada().map(v => `<option value="${k(v.id)}">${k(v.ad)}</option>`).join('')}</select></label>`}
    <label>${dl('Nerede', 'Where')}<select class="y-giris" name="p">${[...new Set([...K().plat, ...(p ? [p.p] : [])])].map(x => `<option value="${x}" ${x === (p?.p || o.p) ? 'selected' : ''}>${PLAT[x]}</option>`).join('')}</select></label><label>${dl('Gün', 'Day')}<input class="y-giris" type="date" name="t" required value="${p?.t || o.t || bugun()}"></label>
    <div class="sira"><button class="y-dug y-ana">${dl('Kaydet', 'Save')}</button>${p ? `<button type="button" class="y-dug y-sil" data-st="plansil" data-plan="${p.id}">${dl('Takvimden çıkar', 'Remove from calendar')}</button>` : ''}${KAPAT()}</div></form>`);
  }

  const TIK = {
    yeni: fikirPen, vkapat, kapat: () => $('#sd').close(), cikan: () => { cikan = !cikan; ciz(); },
    ilerle: d => adimAt(vid(d.id), vid(d.id).adim + 1), adim: (d, v) => adimAt(v, A().findIndex(a => a.id === d.deger)),
    sekme: async d => { try { await kaydet(); } catch (e) { return haber(e.message); } sek = d.deger; ciz(); $('#s-' + sek)?.focus({ preventScroll: true }); },
    kim: (d, v) => { const y = d.kimde; if (y !== v.kim) yolla({ islem: 'kim', id: v.id, deger: y }, kimHaber(y)); },
    duzenle: (d, v) => { const alan = d.alanAd, a = an(v, alan, d.alt), once = alan === 'baslik' || alan === 'shorts' ? d.alt : alan === 'acik' ? v.acik[d.alt] || '' : v[alan]; taslak.set(a, { id: v.id, alan, alt: d.alt, once, deger: once }); ciz(); const e = [...document.querySelectorAll('[data-taslak]')].find(e => e.dataset.taslak === a); e?.focus({ preventScroll: true }); e?.setSelectionRange(0, 0); },
    birak: (d, v, b) => { const a = b.closest('form').dataset.a, t = taslak.get(a); taslak.delete(a); ciz(); if (t.deger.trim() !== t.once) haber(dl('Yazdığın kaydedilmedi.', 'Your text was not saved.'), () => { taslak.set(a, t); if (burada()) ciz(); }); },
    ayarkapat: () => ayarAc(false),
    dil: async d => { try { await iste('/api/ayar', { dil: d.deger }); } catch (e) { return haber(e.message); } DIL = d.deger; document.documentElement.lang = DIL; sayfaCiz(); ayarlar(); $('#ofis')?.contentWindow.location.reload(); },
    gizle: async (d, v) => { if (await yolla({ islem: 'gizle', id: v.id }, dl(`${v.ad} masadan çıktı.`, `${v.ad} is off the desk.`))) vkapat(); }, goster: d => yolla({ islem: 'goster', id: d.id }),
    film: (d, v) => iste('/api/studyo/film', { id: v.id, goster: !!d.goster }).catch(e => haber(e.message)), tur: (d, v) => { if (d.deger !== v.tur) yolla({ islem: 'tur', id: v.id, deger: d.deger }); },
    klasor: (d, v) => iste('/api/studyo/klasor', { id: v.id }).catch(e => haber(e.message)),
    kopya: async (d, v) => { const m = document.querySelector(`textarea[data-alt="${d.alt}"]`)?.value ?? v.acik[d.alt]; if (!m) return haber(dl('Kopyalanacak yazı yok.', 'Nothing to copy.')); try { await navigator.clipboard.writeText(m); haber(dl('Kopyalandı.', 'Copied.')); } catch { haber(dl('Kopyalanamadı. Yazıyı seçip kopyala.', 'Could not copy. Select the text and copy it.')); } },
    plan: d => planPen(S.planlar.find(p => p.id === d.plan)), koy: (d, v) => planPen(null, { v: v.id, p: K().plat.includes(d.p) ? d.p : '', ad: d.ad, t: d.ad && gunu(v) ? gunEkle(gunu(v), 1) : '' }),
    gun: d => masada().length ? planPen(null, { t: d.deger }) : fikirPen(), plansil: d => { $('#sd').close(); yolla({ islem: 'plansil', plan: d.plan }, dl('Takvimden çıktı.', 'Removed from the calendar.')); },
    hafta: d => { kayma = +d.deger ? kayma + +d.deger : 0; ciz(); }, suz: d => { suz = d.deger; ciz(); },
    plat: async d => { if (await yolla({ islem: 'kural', alt: 'plat', deger: d.deger }) && !K().plat.includes(suz)) suz = ''; ayarlar(); }
  };
  function adimAt(v, n) { if (n === v.adim) return; if (kirli(v).length) return haber(dl('Önce yazdığını kaydet ya da vazgeç.', 'Save or cancel your text first.')); sek = ''; yolla({ islem: 'adim', id: v.id, deger: A()[n].id }, n === A().length - 1 ? dl('Yayında.', 'Published.') : dl(`${A()[n].ad} adımında.`, `Now at: ${A()[n].ad}.`)); }
  // Yazı seçerken dışarıda bırakılan fare pencereyi kapatmasın: basış da dışarıda olmalı.
  document.addEventListener('pointerdown', e => { basilan = e.target; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#vp').hidden && !$('#sd').open && $('#ayar').hidden) vkapat(); });
  document.addEventListener('click', e => { if (e.target === $('#sd')) return $('#sd').close(); if (e.target === $('#vp') && basilan === e.target) return vkapat(); const b = e.target.closest('[data-st]'); if (b && (S || /^(dil|ayarkapat)$/.test(b.dataset.st))) TIK[b.dataset.st](b.dataset, acik(), b); });
  document.addEventListener('submit', async e => {
    const d = e.target.dataset; if (!d.form) return; e.preventDefault(); if (d.form === 'duzelt') return duzelt(d.a); const f = Object.fromEntries(new FormData(e.target)), deger = (f.d || '').trim();
    if (d.form === 'plan') { if (await yolla({ islem: 'plan', id: f.v, plan: d.plan, p: f.p, t: f.t, ad: d.ad }, `${PLAT[f.p]}: ${tarihYaz(f.t)}`)) $('#sd').close(); return; }
    if (!deger) return; const r = await yolla({ islem: d.form, id: d.id, deger });
    if (r && d.form === 'fikir') { $('#sd').close(); location.hash = 'studyo/' + r.id; }
  });
  document.addEventListener('input', e => { const d = e.target.dataset; if (d.taslak) taslak.get(d.taslak).deger = e.target.value; else if (d.alan) sirala({ islem: d.alan, id: d.id, alt: d.alt, deger: e.target.value }); else if (d.kural) sirala({ islem: 'kural', alt: d.kural, deger: e.target.value }); });
  document.addEventListener('change', e => { const t = e.target, d = t.dataset; if (d.tik) yolla({ islem: 'tik', id: d.id, alt: d.tik, deger: t.checked }); else if (t.name === 'baslik') yolla({ islem: 'baslik', id: d.id, deger: t.value }); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && e.target.dataset?.taslak) { e.preventDefault(); duzelt(e.target.dataset.taslak); } });
  // Takvimde sürükleme. Sürüklerken ekran yeniden çizilmez, yoksa sürüklenen düğme kaybolur.
  const gunu_ = e => suruklenen && e.target.closest?.('[data-gun]'), isaret = g => document.querySelectorAll('.gun.hedef').forEach(x => x !== g && x.classList.remove('hedef'));
  document.addEventListener('dragstart', e => { const b = e.target.closest?.('.yayin'); if (!b) return; suruklenen = b.dataset.plan; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.textContent); b.classList.add('tasinan'); });
  document.addEventListener('dragover', e => { const g = gunu_(e); isaret(g); if (g) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; g.classList.add('hedef'); } });
  document.addEventListener('drop', e => { const g = gunu_(e); if (!g) return; e.preventDefault(); const p = S.planlar.find(p => p.id === suruklenen), t = g.dataset.gun; suruklenen = ''; if (p && p.t !== t) yolla({ islem: 'plan', id: p.v, plan: p.id, p: p.p, t }, `${PLAT[p.p]}: ${tarihYaz(t)}`); });
  document.addEventListener('dragend', () => { suruklenen = ''; isaret(); document.querySelector('.tasinan')?.classList.remove('tasinan'); });
  document.addEventListener('keydown', e => { if (e.target.role !== 'tab' || !/^Arrow(Left|Right)$/.test(e.key)) return; const L = Object.keys(SEKME()), i = L.indexOf(e.target.dataset.deger) + (e.key === 'ArrowRight' ? 1 : -1); $('#s-' + L[(i + L.length) % L.length]).click(); });
  addEventListener('beforeunload', e => { if (bekleyen.size) { kaydet().catch(() => { }); e.preventDefault(); } if (kirli().length) e.preventDefault(); });
  addEventListener('hashchange', () => { const t = kirli().find(t => t.id !== acik()?.id); if (t) haber(dl(`Kaydetmediğin yazı “${vid(t.id)?.ad}” sayfasında duruyor.`, `Your unsaved text is still on the “${vid(t.id)?.ad}” page.`)); });
  // Güncelleme ve kaldırma pencereyi sormadan kapatır; önce bekleyenler yazılır, kaydedilmemiş yazı varsa durulur.
  const bitir = async () => { await kaydet(); if (kirli().length) throw new Error(dl("Stüdyo'da kaydetmediğin bir yazı var. Önce onu kaydet.", 'You have unsaved text in Studio. Save it first.')); };
  return { ciz, yenile, burada, ayarlar, bitir, ort };
})();
