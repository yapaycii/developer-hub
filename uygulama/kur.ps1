# Developer Hub: bilgisayarda Node.js yoksa "Developer Hub.exe" bunu açar. Sormadan bir şey kurmaz.
$ErrorActionPreference = 'Stop'
$tr = $true  # İngilizce paketin betikleri ../ortak/iki_dil.py ile üretilir
function M($t, $e) { if ($tr) { $t } else { $e } }
function Sor($t, $e) { (Read-Host ((M $t $e) + (M ' (E/H)' ' (Y/N)'))) -match '^\s*(e|y|evet|yes)' }
function Bitir($kod) { Read-Host (M 'Kapatmak için Enter''a bas' 'Press Enter to close') | Out-Null; exit $kod }
function Kurulu($p) { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User'); [bool](Get-Command $p -ErrorAction SilentlyContinue) }
$kok = Split-Path $PSScriptRoot -Parent; $winget = [bool](Get-Command winget -ErrorAction SilentlyContinue)
try { $Host.UI.RawUI.WindowTitle = 'Developer Hub' } catch { }
if (-not (Kurulu node)) {
  if ($winget -and (Sor 'Uygulama için Node.js gerekiyor (ücretsiz). Şimdi kurulsun mu?' 'The app needs Node.js (free). Install it now?')) { winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements }
  if (-not (Kurulu node)) {
    Write-Host (M 'Node.js bulunamadı. Açılan sayfadan LTS sürümünü kur, sonra Developer Hub''ı yeniden aç.' 'Node.js was not found. Install the LTS version from the page that opens, then open Developer Hub again.') -ForegroundColor Yellow
    Start-Process 'https://nodejs.org'; Bitir 1
  }
}
# Git olmadan da açılır, yalnız yapılan işler ve yayın durumu görünmez.
if (-not (Kurulu git) -and $winget -and (Sor 'Yapılan işleri göstermek için Git gerekiyor (ücretsiz). Kurulsun mu?' 'Git is needed to show finished work (free). Install it?')) { winget install -e --id Git.Git --accept-source-agreements; Kurulu git | Out-Null }
Start-Process -FilePath (Join-Path $kok 'Developer Hub.exe') -WorkingDirectory ([WildcardPattern]::Escape($kok))
