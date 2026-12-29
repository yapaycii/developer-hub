# Ofis görünümü

Ofis, İşler'in ikinci görünümüdür ve Developer Hub'ın içindedir.

| Ne | Nerede |
| --- | --- |
| Claude Code kayıtlarını okuyan bölüm | `uygulama/ofis.js` |
| Ekran | `uygulama/public/ofis/` (çerçeve içinde `/ofis/` adresinden açılır) |
| Kim ne yapıyor | `/ofis/api/ofis`, 1,5 saniyede bir sorulur |
| Odalar | `/ofis/api/odalar`: Hub listesindeki her iş bir oda, `[{id, ad}]` |
| Test | `node test-ofis.js` |

Bir çalışanın alanları: `id`, `ust` (alt ajanın bağlı olduğu oturum), `durum` (`calisiyor`, `soruyor`, `bosta`), `tur` (`yaz`, `oku`, `kos`, `ara`, `arac`, `ajan`, `dusun`, `sor`, `bitti`), `ne` (dosya ya da program adı), `bas` (adımın başladığı an, ms), `oda` (Hub'daki işin kimliği ya da `~ortak`), `proje`, `son` (son adımlar).

## Bilinmesi gerekenler
- Uygulama odasına basınca Hub'da o uygulamanın sayfası açılır. Çalışana, çay ocağına ya da ortak masaya basınca bilgi yandaki kutuda çıkar.
- Çerçeve bir kez yüklenir, başka sayfaya geçince yalnız gizlenir (`data-gizli`); gizliyken ne sorar ne çizer.
- Dili sunucunun sayfaya yazdığı `<html lang>` değerinden okur (`veri/_ayar.json`). Satır içi `<script>` çalışmaz (güvenlik kuralı).
- Yalnız `~/.claude` içindeki kayıtları okur, bir şey yazmaz, internete bağlanmaz. Mesaj, başlık, komutun kendisi, açıklama, arama sözü ve adres ekrana gelmez. Program adı yalnız bilinen adlar listesindeyse yazılır.
- "Seni bekliyor" yalnız oturum `waiting` yazdığında ya da açık bir soru olduğunda çıkar. Uzun süren komut bekliyor sayılmaz.
- Bilinen uygulamaların oda süsü `public/ofis/ofis.js` içindeki `BILINEN` listesindedir; yenisi rengini ve eşyasını kendiliğinden alır.
- `ofis.js` (sunucu) değişince `Developer Hub.exe` yeniden açılmalı; `public/` değişikliği sayfa yenilenince gelir.

Çizimler kodla bu proje için yapıldı. Yazı tipi Jersey 15 (OFL, https://fonts.google.com/specimen/Jersey+15), lisansı yanında.
