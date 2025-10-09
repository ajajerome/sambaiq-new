@echo off
setlocal enabledelayedexpansion
echo ========================================
echo  SambaIQ - Using Full Path to Node.js
echo ========================================
echo.

echo Changing to project directory...
cd /d "C:\Users\jerom\sambaIQ\SambaIQ"

if !ERRORLEVEL! NEQ 0 (
    echo [ERROR] Cannot find project directory!
    echo Expected: C:\Users\jerom\sambaIQ\SambaIQ
    echo.
    pause
    exit /b 1
)

echo Current directory: %CD%
echo.
echo Trying to find Node.js...
echo.

REM Try common installation paths
set "NODEJS_PATH="

if exist "C:\Program Files\nodejs\node.exe" (
    set "NODEJS_PATH=C:\Program Files\nodejs"
    echo Found Node.js at: C:\Program Files\nodejs\
)

if exist "C:\Program Files (x86)\nodejs\node.exe" (
    set "NODEJS_PATH=C:\Program Files (x86)\nodejs"
    echo Found Node.js at: C:\Program Files (x86)\nodejs\
)

if "!NODEJS_PATH!"=="" (
    echo [ERROR] Cannot find Node.js installation!
    echo.
    echo Please make sure Node.js v22 is installed.
    echo Download from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo.
echo Node.js version:
"!NODEJS_PATH!\node.exe" --version
echo.
echo npm version:
"!NODEJS_PATH!\npm.cmd" --version
echo.

echo ========================================
echo Starting Expo Development Server
echo FIRST TIME: Takes 1-2 minutes to build
echo KEEP THIS WINDOW OPEN!
echo ========================================
echo.
echo Then on iPhone:
echo 1. Open Camera app (standard camera)
echo 2. Point at the QR code
echo 3. Tap the popup to open in Expo Go
echo 4. Wait 30-60 seconds for app to load
echo.

"!NODEJS_PATH!\npm.cmd" start

if !ERRORLEVEL! NEQ 0 (
    echo.
    echo [ERROR] npm start failed!
    echo Error code: !ERRORLEVEL!
    echo.
)

echo.
echo Press any key to exit...
pause
exit


