# HIM Project Server Startup Script
# This script helps start both the frontend and backend servers

Write-Host "=== HIM Project Server Startup ===" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
$nodePath = $null
try {
    $nodePath = Get-Command node -ErrorAction Stop | Select-Object -ExpandProperty Source
    $nodeVersion = node --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Node.js first:" -ForegroundColor Yellow
    Write-Host "1. Visit: https://nodejs.org/en/download/" -ForegroundColor White
    Write-Host "2. Download the Windows Installer (.msi)" -ForegroundColor White
    Write-Host "3. Run the installer and make sure 'Add to PATH' is checked" -ForegroundColor White
    Write-Host "4. Restart your terminal and run this script again" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to open the Node.js download page in your browser"
    Start-Process "https://nodejs.org/en/download/"
    exit 1
}

# Check if npm is available
try {
    $npmVersion = npm --version
    Write-Host "✓ npm found: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm is not available" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if dependencies are installed
if (!(Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install frontend dependencies" -ForegroundColor Red
        exit 1
    }
}

if (!(Test-Path "server/node_modules")) {
    Write-Host "Installing server dependencies..." -ForegroundColor Yellow
    Set-Location server
    npm install
    Set-Location ..
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install server dependencies" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "Starting servers..." -ForegroundColor Cyan
Write-Host ""

# Start backend server in a new window
Write-Host "Starting backend server (port 3001)..." -ForegroundColor Yellow
$backendScript = @"
cd '$PWD\server'
npm start
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript

# Wait a moment for backend to start
Start-Sleep -Seconds 2

# Start frontend server in a new window
Write-Host "Starting frontend server (port 5173)..." -ForegroundColor Yellow
$frontendScript = @"
cd '$PWD'
npm run dev
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript

Write-Host ""
Write-Host "✓ Servers are starting in separate windows" -ForegroundColor Green
Write-Host ""
Write-Host "Your site will be available at:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  Backend:  http://localhost:3001/health" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in the server windows to stop them." -ForegroundColor Gray

