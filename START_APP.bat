@echo off
echo ========================================
echo  Starting SambaIQ Development Server
echo ========================================
echo.

cd /d "C:\Users\jerom\sambaIQ\SambaIQ"

echo Checking Node.js installation...
echo.

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is NOT found in PATH!
    echo.
    echo You installed Node.js v22, but terminal can't find it yet.
    echo.
    echo SOLUTION:
    echo 1. Close ALL PowerShell/Terminal windows
    echo 2. Open a NEW PowerShell window
    echo 3. Try running this file again
    echo.
    echo OR manually run:
    echo   cd C:\Users\jerom\sambaIQ\SambaIQ
    echo   npm start
    echo.
    pause
    exit /b 1
)

echo Node.js found! Version:
node --version
npm --version
echo.
echo ========================================
echo Starting Expo server...
echo This will take 30-60 seconds first time
echo KEEP THIS WINDOW OPEN!
echo ========================================
echo.
echo Then on iPhone:
echo 1. Open Camera app
echo 2. Point at QR code on screen
echo 3. Tap popup to open in Expo Go
echo.

npm start

pause

