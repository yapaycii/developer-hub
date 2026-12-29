# Developer Hub (Claude için)

Bu klasör Developer Hub uygulaması: kullanıcının projelerini tek listede gösterir. Kullanıcıyla onun dilinde, kısa ve sade konuş.

## Kurmak isterse
`Developer Hub.exe` dosyasını aç. Node.js yoksa program kurmayı kendisi teklif eder. Kısayolları ilk açılışta kendisi koyar. Koda dokunma.

## Bir işi listeye yazmak
Her proje `veri/<kimlik>.json` dosyasıdır (kimlik: küçük harf, rakam ve tire). Ekran 15 saniyede bir yeniden okur. Bir iş bitince onu `sira` listesinden çıkar, yeni çıkan işi `sira`ya, denenmeyeni `denenmedi`ye yaz. Dosyadaki öteki alanlara dokunma.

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

`veri/_ayar.json`, `veri/_yayin.json` ve `veri/studyo/` programın kendi kayıtlarıdır, onları düzenleme.
