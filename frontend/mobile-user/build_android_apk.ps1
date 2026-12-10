# Build dua APK Smart Waste:
#   1. Simulasi  -> mode demo, timbangan & setoran disimulasikan.
#   2. Produksi  -> mode implementasi, mengikuti data sensor/MQTT & mesin kiosk.
#
# Jalankan dari folder frontend/mobile-user:
#   powershell -ExecutionPolicy Bypass -File .\build_android_apk.ps1

$ErrorActionPreference = 'Stop'

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Resolve-Path (Join-Path $ProjectRoot '..\..')
$OutputDir = Join-Path $RepoRoot 'builds'
$AndroidDir = Join-Path $ProjectRoot 'android'

function Invoke-Step {
    param(
        [string]$Title,
        [scriptblock]$Action
    )
    Write-Host ""
    Write-Host "==> $Title" -ForegroundColor Cyan
    & $Action
    if ($LASTEXITCODE -ne 0) {
        throw "Langkah gagal: $Title (exit code $LASTEXITCODE)"
    }
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

Push-Location $ProjectRoot
try {
    Invoke-Step 'Build web mode SIMULASI' {
        & npm.cmd run build -- --mode simulation
    }
    Invoke-Step 'Copy aset web ke Android' {
        & npx.cmd cap copy android
    }

    Push-Location $AndroidDir
    try {
        Invoke-Step 'Build APK Simulasi (release)' {
            & .\gradlew.bat assembleSimulationRelease --no-daemon
        }
    }
    finally {
        Pop-Location
    }

    $SimulationSource = Join-Path $AndroidDir 'app\build\outputs\apk\simulation\release\app-simulation-release.apk'
    $SimulationTarget = Join-Path $OutputDir 'SmartWaste-Simulasi-v1.0.0-simulasi.apk'
    Copy-Item $SimulationSource $SimulationTarget -Force

    Invoke-Step 'Build web mode PRODUKSI' {
        & npm.cmd run build -- --mode production
    }
    Invoke-Step 'Copy aset web ke Android' {
        & npx.cmd cap copy android
    }

    Push-Location $AndroidDir
    try {
        Invoke-Step 'Build APK Produksi (release)' {
            & .\gradlew.bat assembleProductionRelease --no-daemon
        }
    }
    finally {
        Pop-Location
    }

    $ProductionSource = Join-Path $AndroidDir 'app\build\outputs\apk\production\release\app-production-release.apk'
    $ProductionTarget = Join-Path $OutputDir 'SmartWaste-Produksi-v1.0.0.apk'
    Copy-Item $ProductionSource $ProductionTarget -Force

    Write-Host ""
    Write-Host "Build selesai. APK tersedia di:" -ForegroundColor Green
    Get-ChildItem $OutputDir -Filter '*.apk' |
        Select-Object Name, @{ Name = 'SizeMB'; Expression = { [math]::Round($_.Length / 1MB, 2) } }, LastWriteTime |
        Format-Table -AutoSize

    Get-FileHash $SimulationTarget, $ProductionTarget -Algorithm SHA256 |
        Format-Table -AutoSize Path, Hash
}
finally {
    Pop-Location
}
