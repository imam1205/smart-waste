# Ganti URL backend (ngrok) di semua tempat sekaligus:
#   - frontend/mobile-user/.env.simulation
#   - frontend/mobile-user/.env.production
#   - raspberry_pi/.env
#
# Contoh:
#   powershell -ExecutionPolicy Bypass -File .\set_ngrok_url.ps1 -Url https://abcd-1234.ngrok-free.dev
#   powershell -ExecutionPolicy Bypass -File .\set_ngrok_url.ps1 -Url https://abcd-1234.ngrok-free.dev -Build
#
# Gunakan -Build jika ingin langsung membangun ulang kedua APK.

param(
    [Parameter(Mandatory = $true)]
    [string]$Url,

    [switch]$Build
)

$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$SimulationEnv = Join-Path $RepoRoot 'frontend\mobile-user\.env.simulation'
$ProductionEnv = Join-Path $RepoRoot 'frontend\mobile-user\.env.production'
$PiEnv = Join-Path $RepoRoot 'raspberry_pi\.env'
$PiEnvExample = Join-Path $RepoRoot 'raspberry_pi\.env.example'

$Url = $Url.Trim().TrimEnd('/')
if ($Url -notmatch '^https?://[^/\s]+$') {
    throw "URL tidak valid: '$Url'. Contoh yang benar: https://abcd-1234.ngrok-free.dev"
}

function Set-ConfigValue {
    param(
        [string]$Path,
        [string]$Key,
        [string]$Value
    )

    if (-not (Test-Path $Path)) {
        throw "File konfigurasi tidak ditemukan: $Path"
    }

    $content = [System.IO.File]::ReadAllText($Path)
    $pattern = '(?m)^\s*' + [regex]::Escape($Key) + '\s*=.*$'

    if ([regex]::IsMatch($content, $pattern)) {
        $content = [regex]::Replace($content, $pattern, "$Key=$Value")
    }
    else {
        $content = $content.TrimEnd() + "`n$Key=$Value`n"
    }

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($Path, $content, $utf8NoBom)
    Write-Host ("  {0} -> {1}" -f (Split-Path $Path -Leaf), $Value) -ForegroundColor DarkGray
}

Write-Host "Mengatur URL backend ke: $Url" -ForegroundColor Cyan

Write-Host "Frontend mobile:" -ForegroundColor Yellow
Set-ConfigValue -Path $SimulationEnv -Key 'VITE_API_URL' -Value $Url
Set-ConfigValue -Path $ProductionEnv -Key 'VITE_API_URL' -Value $Url

Write-Host "Raspberry Pi:" -ForegroundColor Yellow
if (-not (Test-Path $PiEnv)) {
    if (-not (Test-Path $PiEnvExample)) {
        throw "Tidak ada $PiEnv maupun $PiEnvExample"
    }
    Copy-Item $PiEnvExample $PiEnv
    Write-Host "  raspberry_pi\.env dibuat dari .env.example" -ForegroundColor DarkGray
}
Set-ConfigValue -Path $PiEnv -Key 'BACKEND_BASE_URL' -Value $Url

if ($Build) {
    Write-Host ""
    Write-Host "Membangun ulang APK..." -ForegroundColor Cyan
    & powershell -ExecutionPolicy Bypass -File (Join-Path $RepoRoot 'frontend\mobile-user\build_android_apk.ps1')
    if ($LASTEXITCODE -ne 0) {
        throw "Build APK gagal (exit code $LASTEXITCODE)"
    }
}

Write-Host ""
Write-Host "Selesai. URL backend sekarang:" -ForegroundColor Green
Write-Host "  Frontend (APK) : $Url"
Write-Host "  Raspberry Pi   : $Url"
if (-not $Build) {
    Write-Host ""
    Write-Host "Jalankan dengan -Build untuk membuat ulang APK:" -ForegroundColor Yellow
    Write-Host "  powershell -ExecutionPolicy Bypass -File .\set_ngrok_url.ps1 -Url $Url -Build"
}
