# Developer Hub

Claude ile yaptığın projeleri tek listede gösterir: en son ne yapıldı, sırada ne var, iş sende mi Claude'da mı. Türkçe ve İngilizce kullanılır.

- **İşler:** yapılanlar git geçmişinden kendiliğinden gelir. Hangi sürüm yayında, yayınlanmamış iş var mı, küçük bir noktayla görünür.
- **Ofis:** o an çalışan Claude Code oturumların piksel bir ofiste, kendi odalarında çalışır.
- **Stüdyo:** videolarını fikirden yayına yedi adımda takip eder; metin, başlık, kapak ve takvim bir arada durur.

## İndir

1. **[Developer-Hub.zip dosyasını indir](https://github.com/yapaycii/developer-hub/releases/latest/download/Developer-Hub.zip)**
2. İnen zip'e sağ tıkla, **Tümünü ayıkla**'yı seç ve klasörü masaüstüne çıkar.
3. **Developer Hub** dosyasına çift tıkla. Node.js yoksa kurmayı teklif eder. İlk açılışta masaüstüne ve Başlat menüsüne kısayolunu koyar.
4. **Ekle**'ye bas ve proje klasörünün yolunu yapıştır.

Bu paket baştan sona Türkçedir. İngilizce paket ayrı dosyadır: [Developer-Hub-English.zip](https://github.com/yapaycii/developer-hub/releases/latest/download/Developer-Hub-English.zip). Dil Ayarlar'dan da değişir; güncelleme dilini ve verilerini değiştirmez.

Windows "bilgisayarınız korundu" derse **Ek bilgi**'ye, sonra **Yine de çalıştır**'a tıkla. Mac'te denenmedi.

## Listeyi Claude güncellesin

Claude'a bir kez şunu söyle: "Bir işi bitirince Developer Hub klasöründeki CLAUDE.md dosyasına göre listemi güncelle." Claude kullanmadan işleri kendin de yazabilirsin.

## Verilerin

- Listen ve kayıtların yalnız kendi bilgisayarında, uygulama klasöründeki `veri` klasöründe durur.
- Ofis, Claude Code'un bilgisayarındaki kayıtlarını (`~/.claude`) yalnız okur. Mesajların ve komutların ekrana gelmez, hiçbir yere gönderilmez.
- Proje klasörlerine hiçbir şey yazılmaz. Stüdyo yalnız sen Kaydet'e basınca o videonun dosyasını değiştirir, önce yedeğini alır.
- İnternetten yalnız GitHub'daki açık sürüm bilgisine bakılır (saatte bir ve uygulama açılınca).

## Güncelleme ve kaldırma

Yeni sürüm çıkınca üstte yeşil **Güncelle** düğmesi görünür. Kaldırmak için Ayarlar'da **Uygulamayı kaldır** var; dosyalar Geri Dönüşüm Kutusu'na gider, kayıtların sen istemedikçe silinmez.

## Açık kaynak

Kod [MIT lisanslı](LICENSE): kendi bilgisayarında değiştirebilir, kendi sürümünü paylaşabilirsin. Bu depoya yalnız Yapaycı yazar; kendi sürümün için **Fork**'a bas. Gabarito ve Jersey 15 yazı tipleri SIL OFL, ikonların bir bölümü Lucide (ISC), WebView2 dosyaları Microsoft lisanslıdır; lisansları yanlarında durur.

---

# Developer Hub (English)

See all the projects you build with Claude in one list: what was done last, what is next, and whose turn it is. The Office view shows your running Claude Code sessions as pixel people at their desks, and Studio tracks your videos from idea to release.

**[Download Developer-Hub-English.zip](https://github.com/yapaycii/developer-hub/releases/latest/download/Developer-Hub-English.zip)**, unzip it and double-click **Developer Hub**. It offers to install Node.js if needed. Then click **Add** and paste the path of a project folder. Everything stays on your computer. Windows only for now.

To let Claude keep the list up to date, tell it once: "When you finish a task, update my list as described in CLAUDE.md in the Developer Hub folder."

Open source under the [MIT license](LICENSE).

---

# Geliştirme

Paket kurulumu gerektirmeyen Node sunucusu (`uygulama/server.js`) ve düz JavaScript sayfa. Test: `node test.js` ve `node test-ofis.js`. Kopya veriyle deneme: `node uygulama/server.js --port=4299 --veri=<klasör> --kok=<klasör>` (eşittir işareti gerekli). Paket: `python paketleme/paketle.py`.

Sürüm `uygulama/surum.json`, `kimlik.txt`, `package.json` ya da `uygulama/Program.cs` dosyasından okunur. Yayındaki sürüm GitHub'dan sorulur; cevap `veri/_yayin.json` içinde durur.

**Çalışma alanı:** uygulama `uygulamalar/` ve `videolar/` klasörleri olan bir alanın `uygulamalar/` klasöründe duruyorsa göreli yollar o alana göredir, değilse uygulamanın kendi klasörüne göre.

## İş dosyaları
Her iş `veri/<kimlik>.json` dosyasıdır (git dışında); ekran 15 saniyede bir yeniden okur. **Claude bir işi bitirince o dosyada `sira` ve `denenmedi` listelerini günceller.**

```json
{
  "ad": "Finito",
  "klasor": "C:/Projeler/finito",
  "sira": [{ "is": "Siteye ekle", "kim": "claude" }],
  "denenmedi": ["Windows 10"],
  "biten": [{ "is": "Yeni adı seç", "an": "2026-12-29T13:00:00.000Z" }]
}
```

- `klasor`: projenin tam yolu ya da çalışma alanına göre yolu. Liste yazılırsa var olan ilki kullanılır. Yazılmayabilir.
- `kim`: `sen` (kullanıcı) ya da `claude`. Listenin ilk işi ana ekranda görünür.
- `denenmedi`: yapılmış ama denenmemiş şeyler.
- `biten`: git'te görünmeyen biten işler. Git'teki commit'ler kendiliğinden gelir, buraya yazılmaz.
- `durum` ve `baglanti` (isteğe bağlı): kendi git deposu olmayan işler için, ör. `"durum": "Yayında"`.
- `bolumler` (isteğe bağlı): ayrı klasörde duran ama bu projenin parçası olan klasörler.
- `gizli`: listeden çıkarılan iş. Dosya silinmez.

## Stüdyo
Videolar çalışma alanındaki `videolar/AAAA-AA-GG_ad/` klasörlerinden okunur (başka yerde değilse uygulamanın kendi klasöründe `videolar` aç) (`metin.md`, `kisa-metin.md` ya da `ses/` varsa). Başlık, kapak yazısı, açıklama ve kısa kesitler `paket.md` ile `kisa-paket.md` içinden, kapak `thumbnail/` içindeki en yeni görselden gelir.

- **Metin**: tek yerdedir. Kısa video seçiliyken `kisa-metin.md`, uzun video seçiliyken `metin.md` görünür ve düzeltilir; öteki dosya olduğu gibi kalır. Seçilmediyse klasörde hangisi varsa o açılır.
- **Açıklama**: başlık seçimi YouTube bölümündedir. Kısa videoda YouTube ile Shorts tek bölümdür (`kisa-paket.md` içindeki YouTube Shorts), uzun videoda YouTube'un kendi açıklaması `paket.md` içindedir.
- **Video**: `cikti/` içindeki en yeni video, Video sekmesinden bilgisayarın kendi oynatıcısında ya da klasöründe açılır. Dosya kopyalanmaz.
- **Düzenleme**: metin, başlık, kapak yazısı, açıklama ve Shorts sayfada düzeltilir, Kaydet o videonun dosyasına yazar. Yalnız değişen bölüm değişir. Her kayıttan önce dosyanın eski hali `veri/studyo/yedek/<video>/` içine kopyalanır. Dosya bu arada başka yerden değiştiyse üstüne yazmaz, iki hali gösterip sorar.
- **Takvim**: Stüdyo bununla açılır, Masa yanındaki düğmededir. Yayının altında videonun adımı ve geciktiyse o yazar. Sende bekleyen işler takvimin altında da, Masa'nın üstünde de çıkar. Yayına basınca video üstte pencere olarak açılır; dışına, çarpıya ya da Esc'e basınca kapanır. Yayın sürüklenince yalnız kayıttaki günü değişir, klasör adı aynı kalır.
- **Adımlar** `uygulama/adimlar.json` içindedir: ad, sıra, iş, düğme, kimde başladığı (`kim`), kontrol listesi. İngilizcesi aynı satırdaki `en` içindedir. Değişince sayfayı yenilemek yeter. `id` sabit kalsın, kayıtlar onu kullanır. `biter`, o dosya gelince adımın kendiliğinden geçtiğini söyler (uzun videoda `kisa` ile başlayan dosyalar sayılmaz, kısa videoda metin `kisa-metin.md`'dir).
- **Kayıtlar** `veri/studyo/kayit.json` içindedir: elle seçilen adım, sıra kimde, tarihler, kontroller, fikirler, kurallar.
- Bir fikre video klasörü açılınca o fikrin kaydına `"klasor": "AAAA-AA-GG_ad"` yazılır; yoksa video iki kez görünür.
- Program hiçbir yere video yüklemez, paylaşım yapmaz.

## Görünüm
`tema.css`, `serit.js`, `ikonlar.js`, yazı tipi, simge ve `Developer Hub.exe` Yapaycı uygulamalarının ortak parçalarıdır, burada elle değiştirilmez. Uygulamanın kendi parçaları `uygulama/public/style.css` içindedir. Üst şerit sayfanın dışında durur ve yeniden çizilmez; kayan yer `#sayfa`dır.

Durum renkleri yalnız küçük bir noktadır. İşler: yeşil yayında, lime yayında değil, mercan yayınlanmamış iş var, gri bilinmiyor. Ofis: turkuaz çalışıyor, mercan seni bekliyor, gri molada. Stüdyo: yeşil yayında, mercan gecikti, lime günü bugün; takvimde yayınlanan video soluk, ötekiler gök rengidir. Ofisin ayrıntısı: [BAGLANTI.md](BAGLANTI.md).

Dil ve son görünüm `veri/_ayar.json` içindedir; sunucu ikisini sayfaya yazar. Ekran yazıları `dl('Türkçe', 'English')` ile iki dilde yazılır. Git deposundan çalışan kopya kendini güncellemez ve kaldırmaz.
