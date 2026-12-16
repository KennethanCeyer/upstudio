$ErrorActionPreference = "Stop"
$Repo = if ($env:UPSTUDIO_REPO) { $env:UPSTUDIO_REPO } else { "KennethanCeyer/upstudio" }
$Ref = if ($env:UPSTUDIO_REF) { $env:UPSTUDIO_REF } else { "main" }
$InstallDir = if ($env:UPSTUDIO_INSTALL_DIR) { $env:UPSTUDIO_INSTALL_DIR } else { Join-Path $env:USERPROFILE ".local\bin" }

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
$TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("upstudio-install-" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $TmpDir | Out-Null

try {
    git clone --depth 1 https://github.com/KennethanCeyer/upkit.git (Join-Path $TmpDir "upkit")
    git clone --depth 1 --branch $Ref "https://github.com/$Repo.git" (Join-Path $TmpDir "upstudio")
    Push-Location (Join-Path $TmpDir "upstudio")
    $OutExe = Join-Path $InstallDir "upstudio.exe"
    up build -O3 -o $OutExe src/main.up
    Pop-Location
    Write-Host "[upstudio] installed -> $OutExe"
} finally {
    Remove-Item -Recurse -Force $TmpDir -ErrorAction SilentlyContinue
}
