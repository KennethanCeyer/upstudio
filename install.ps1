$ErrorActionPreference = "Stop"

$Repo = if ($env:UPSTUDIO_REPO) { $env:UPSTUDIO_REPO } else { "KennethanCeyer/upstudio" }
$InstallDir = if ($env:UPSTUDIO_DIR) { $env:UPSTUDIO_DIR } else { "$env:LOCALAPPDATA\UpStudio" }
$BinDir = Join-Path $InstallDir "bin"
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null

$ZipUrl = "https://github.com/$Repo/releases/latest/download/upstudio-windows-x86_64.zip"
$TmpZip = Join-Path $env:TEMP "upstudio-windows-x86_64.zip"

Write-Host "[upstudio] Downloading Windows package..."
try {
    Invoke-WebRequest -Uri $ZipUrl -OutFile $TmpZip -UseBasicParsing
    Expand-Archive -Path $TmpZip -DestinationPath $InstallDir -Force
    Remove-Item $TmpZip -Force -ErrorAction SilentlyContinue
} catch {
    if ((Get-Command up -ErrorAction SilentlyContinue) -and (Test-Path ".\src\main.up")) {
        Write-Host "[upstudio] Building native Windows binary from source..."
        up build -O2 -o (Join-Path $BinDir "upstudio.exe") src\main.up
    } else {
        Write-Error "Failed to download from $ZipUrl. Download UpStudio-windows-x86_64.msi from https://github.com/$Repo/releases"
        exit 1
    }
}

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($UserPath -notlike "*$BinDir*") {
    [Environment]::SetEnvironmentVariable("Path", "$UserPath;$BinDir", "User")
    Write-Host "[upstudio] Added $BinDir to User PATH"
}

& (Join-Path $BinDir "upstudio.exe") --version
Write-Host "[upstudio] Installed to $InstallDir"
