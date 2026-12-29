"""Developer Hub paketleyici: paylaşılacak zip'i yazar.

Çalıştırma:  python paketleme/paketle.py
Çıktı: uygulamalar/_paketler/Developer-Hub.zip (içinde tek klasör: "Developer Hub/"). Sürüm uygulama/surum.json dosyasında.
Pakete yalnız git'in izlediği dosyalar girer; veri/ ve videolar/ .gitignore'da olduğu için giremez.
"""
import subprocess, sys, zipfile
from pathlib import Path

UYG = Path(__file__).resolve().parents[1]
HEDEF = UYG.parent / '_paketler' / 'Developer-Hub.zip'
DISARIDA = ('paketleme/', 'README.md', 'BAGLANTI.md', 'test', '.git')  # yalnız depoda
GEREKLI = ('Developer Hub.exe', 'BENIOKU.txt', 'CLAUDE.md', 'LICENSE', *('uygulama/' + d for d in ('public/lucide-LICENSE.txt', 'server.js', 'surum.json', 'kur.ps1', 'guncelle.ps1', 'kaldir.ps1', 'pencere/pencere.json', 'pencere/Microsoft.Web.WebView2.Core.dll', 'pencere/WebView2Loader.dll', 'pencere/WebView2-LICENSE.txt')))

c = subprocess.run(['git', 'ls-files', '-z'], cwd=UYG, capture_output=True, check=True).stdout.decode('utf-8')
L = sorted(g for g in c.split('\0') if g and not g.startswith(DISARIDA))
if eksik := [g for g in GEREKLI if g not in L]:
    sys.exit('pakette eksik: ' + ', '.join(eksik))
if kotu := [g for g in L if g.startswith(('veri/', 'videolar/'))]:
    sys.exit('pakete giremez: ' + ', '.join(kotu))
HEDEF.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(HEDEF, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for g in L:
        z.writestr(zipfile.ZipInfo(f'Developer Hub/{g}', (2026, 12, 29, 12, 0, 0)), (UYG / g).read_bytes(), zipfile.ZIP_DEFLATED)
print(HEDEF, f'{HEDEF.stat().st_size // 1024} KB, {len(L)} dosya')
