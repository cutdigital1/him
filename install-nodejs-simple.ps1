# Simple Node.js Installer
Write-Host "=== Installing Node.js ===" -ForegroundColor Cyan
Write-Host ""

$downloadUrl = "https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi"
$installerPath = "$env:TEMP\nodejs-installer.msi"

Write-Host "Downloading Node.js..." -ForegroundColor Yellow
Invoke-WebRequest -Uri $downloadUrl -OutFile $installerPath -UseBasicParsing

Write-Host "✓ Download complete" -ForegroundColor Green
Write-Host ""
Write-Host "Installing Node.js (please wait)..." -ForegroundColor Yellow

$process = Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$installerPath`" /quiet /norestart ADDLOCAL=ALL" -Wait -PassThru -NoNewWindow

if ($process.ExitCode -eq 0 -or $process.ExitCode -eq 3010) {
    Write-Host "✓ Installation completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Please restart your terminal, then run: .\start-servers.ps1" -ForegroundColor Yellow
} else {
    Write-Host "✗ Installation failed. Please install manually from: https://nodejs.org/" -ForegroundColor Red
}

Remove-Item $installerPath -Force -ErrorAction SilentlyContinue

