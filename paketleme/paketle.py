"""Developer Hub paketleyici: paylaşılacak iki zip'i yazar.

Çalıştırma:  python paketleme/paketle.py   (--en-agac=<klasör>: İngilizce paketi denemek için oraya da açar, test.js ile)
Çıktı: uygulamalar/_paketler/Developer-Hub.zip (Türkçe) ve Developer-Hub-English.zip. Sürüm uygulama/surum.json dosyasında.
İkisi de aynı GitHub sürümüne eklenir: Türkçe uygulama birincisiyle, İngilizce uygulama ikincisiyle güncellenir.
Pakete yalnız git'in izlediği dosyalar girer; veri/ ve videolar/ .gitignore'da olduğu için giremez.
"""
import subprocess, sys, tempfile
from pathlib import Path

UYG = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(UYG.parent / 'ortak'), str(UYG.parent / 'ortak' / 'pencere')]
import derle as pencere, iki_dil
CIKTI = UYG.parent / '_paketler'
AD, TARIH = 'Developer Hub', (2026, 12, 31, 12, 0, 0)
DISARIDA = ('paketleme/', 'README.md', 'BAGLANTI.md', 'test', '.git')  # yalnız depoda
GEREKLI = ('Developer Hub.exe', 'BENIOKU.txt', 'CLAUDE.md', 'LICENSE', *('uygulama/' + d for d in ('public/lucide-LICENSE.txt', 'server.js', 'surum.json', 'kur.ps1', 'guncelle.ps1', 'kaldir.ps1', 'pencere/pencere.json', 'pencere/Microsoft.Web.WebView2.Core.dll', 'pencere/WebView2Loader.dll', 'pencere/WebView2-LICENSE.txt')))
S, ST = 'uygulama/server.js', 'uygulama/studyo.js'
CIFT = [  # İngilizce pakette değişen yerler; adlar ve yorumlar iki_dil.py'de
    (S, "const ILKDIL = 'tr'", "const ILKDIL = 'en'"), ('*', '<html lang="tr"', '<html lang="en"'), (S, "y.dil === 'en' ? 'en' : 'tr'", "y.dil === 'tr' ? 'tr' : 'en'"), ('*', '"lang": "tr"', '"lang": "en"'), ('*', '<title>Ofis</title>', '<title>Office</title>'),
    ('*', 'Developer-Hub.zip', 'Developer-Hub-English.zip'), (S, "'..', 'veri')", "'..', 'data')"), (S, "PUB, 'ofis'", "PUB, 'office'"), (S, "path.join(VERI, 'guncelleme')", "path.join(VERI, 'update')"), (S, 'developer-hub-kaldir-', 'developer-hub-uninstall-'),
    (S, '_yayin.json', '_releases.json'), (S, '_ayar.json', '_settings.json'), (ST, "path.join(veri, 'studyo')", "path.join(veri, 'studio')"), (ST, 'kayit.json', 'records.json'), (ST, "path.join(KLASOR, 'yedek')", "path.join(KLASOR, 'backup')"),
    ('uygulama/kaldir.ps1', "'LISANS.txt', ", ''), ('uygulama/kaldir.ps1', "$dosyalar += 'veri'", "$dosyalar += 'data'"),
]
SINAMA = [('test.js', '/lang="tr" data-gorunum="hepsi"/', '/lang="en" data-gorunum="hepsi"/'), ('test.js', "__dirname, 'uygulama', 'server.js'", "__dirname, 'app', 'server.js'"), ('test.js', "'studyo', 'yedek'", "'studio', 'backup'")]


def ingilizce(L, ek=()):
    D = {g: (UYG / g).read_bytes() for g in [*L, *ek] if g not in ('BENIOKU.txt', 'CLAUDE.md', 'Developer Hub.exe')}
    # depo.js başka projelerin dosyalarını arar; oradaki adlar o projelerin adlarıdır.
    E = iki_dil.ingilizce(D, (AD, AD), [*CIFT, *(SINAMA if ek else [])], UYG / 'paketleme' / 'en', atla=('uygulama/depo.js',))
    with tempfile.TemporaryDirectory() as t:
        iki_dil.yay(E, t); iki_dil.js_bak(t)
        if pencere.derle(t, en=True): sys.exit('İngilizce pencere derlenemedi')
        return E | {AD + '.exe': (Path(t) / (AD + '.exe')).read_bytes()}


if __name__ == '__main__':
    for s in (sys.stdout, sys.stderr): s.reconfigure(encoding='utf-8')
    c = subprocess.run(['git', 'ls-files', '-z'], cwd=UYG, capture_output=True, check=True).stdout.decode('utf-8')
    L = sorted(g for g in c.split('\0') if g and not g.startswith(DISARIDA))
    if eksik := [g for g in GEREKLI if g not in L]:
        sys.exit('pakette eksik: ' + ', '.join(eksik))
    if kotu := [g for g in L if g.startswith(('veri/', 'videolar/'))]:
        sys.exit('pakete giremez: ' + ', '.join(kotu))
    iki_dil.zip_yaz(CIKTI / 'Developer-Hub.zip', AD, {'LISANS.txt' if g == 'LICENSE' else g: (UYG / g).read_bytes() for g in L}, TARIH)
    iki_dil.zip_yaz(CIKTI / 'Developer-Hub-English.zip', AD, ingilizce(L), TARIH)
    for a in sys.argv[1:]:
        if a.startswith('--en-agac='): iki_dil.yay(ingilizce(L, ['test.js']), a[10:])
