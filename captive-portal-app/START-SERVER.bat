@echo off
echo ============================================
echo   STARTING CAPTIVE PORTAL SERVER
echo ============================================
echo.
echo This requires Administrator privileges!
echo.

:: Check for admin rights
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: Please run as Administrator!
    echo.
    echo Right-click this file and select "Run as administrator"
    echo.
    pause
    exit /b 1
)

cd /d "%~dp0"
node server.js
pause
