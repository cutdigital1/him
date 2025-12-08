# Auto-install Node.js for Windows
Write-Host "=== Installing Node.js ===" -ForegroundColor Cyan
Write-Host ""

# Check if already installed
$nodeCheck = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCheck) {
    $nodeVersion = node --version
    Write-Host "✓ Node.js is already installed: $nodeVersion" -ForegroundColor Green
    $npmVersion = npm --version
    Write-Host "✓ npm is available: v$npmVersion" -ForegroundColor Green
    exit 0
}

Write-Host "Downloading Node.js installer..." -ForegroundColor Yellow

# Get the latest LTS version download URL
$downloadUrl = "https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi"
$installerPath = "$env:TEMP\nodejs-installer.msi"

try {
    # Download the installer
    Write-Host "Downloading from: $downloadUrl" -ForegroundColor Gray
    Invoke-WebRequest -Uri $downloadUrl -OutFile $installerPath -UseBasicParsing
    
    Write-Host "✓ Download complete" -ForegroundColor Green
    Write-Host ""
    Write-Host "Installing Node.js (this may take a few minutes)..." -ForegroundColor Yellow
    Write-Host "Please wait and DO NOT close this window..." -ForegroundColor Yellow
    Write-Host ""
    
    # Install silently with PATH addition
    $process = Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$installerPath`" /quiet /norestart ADDLOCAL=ALL" -Wait -PassThru -NoNewWindow
    
    if ($process.ExitCode -eq 0 -or $process.ExitCode -eq 3010) {
        Write-Host "✓ Node.js installation completed!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Updating PATH in current session..." -ForegroundColor Yellow
        
        # Refresh PATH in current session
        $env:PATH = [System.Environment]::GetEnvironmentVariable("PATH","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("PATH","User")
        
        # Verify installation
        Start-Sleep -Seconds 2
        $nodePath = "$env:ProgramFiles\nodejs"
        if (Test-Path "$nodePath\node.exe") {
            $env:PATH = "$nodePath;$env:PATH"
            
            $nodeVer = & "$nodePath\node.exe" --version 2>$null
            $npmVer = & "$nodePath\npm.cmd" --version 2>$null
            if ($nodeVer -and $npmVer) {
                Write-Host "✓ Node.js version: $nodeVer" -ForegroundColor Green
                Write-Host "✓ npm version: v$npmVer" -ForegroundColor Green
                Write-Host ""
                Write-Host "Installation successful!" -ForegroundColor Green
            } else {
                Write-Host "Installation completed, but PATH needs to be refreshed." -ForegroundColor Yellow
                Write-Host "Please close and reopen your terminal, then run: .\start-servers.ps1" -ForegroundColor Yellow
            }
        } else {
            Write-Host "Installation completed. Please restart your terminal for changes to take effect." -ForegroundColor Yellow
        }
    } else {
        Write-Host "✗ Installation failed with exit code: $($process.ExitCode)" -ForegroundColor Red
        exit 1
    }
}
catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Node.js manually from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}
finally {
    # Clean up installer
    if (Test-Path $installerPath) {
        Remove-Item $installerPath -Force -ErrorAction SilentlyContinue
    }
}
