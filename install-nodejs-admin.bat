@echo off
echo Installing Node.js...
echo This will request administrator privileges.
echo.

msiexec.exe /i "%TEMP%\nodejs-installer.msi" /quiet /norestart ADDLOCAL=ALL

if %ERRORLEVEL% EQU 0 (
    echo.
    echo Node.js installation completed successfully!
    echo Please restart your terminal, then run: .\start-servers.ps1
) else (
    echo.
    echo Installation failed. Please install Node.js manually from: https://nodejs.org/
)

pause

