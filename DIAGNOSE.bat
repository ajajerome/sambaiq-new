@echo off
setlocal
color 0A
echo ========================================
echo  SambaIQ Diagnostics
echo ========================================
echo.
echo Checking Node.js installation...
echo.

REM Check common paths
echo Checking: C:\Program Files\nodejs\
if exist "C:\Program Files\nodejs\node.exe" (
    echo [FOUND] Node.js at C:\Program Files\nodejs\
    "C:\Program Files\nodejs\node.exe" --version
    echo.
    goto :found
) else (
    echo [NOT FOUND] at C:\Program Files\nodejs\
)

echo.
echo Checking: C:\Program Files (x86)\nodejs\
if exist "C:\Program Files (x86)\nodejs\node.exe" (
    echo [FOUND] Node.js at C:\Program Files (x86)\nodejs\
    "C:\Program Files (x86)\nodejs\node.exe" --version
    echo.
    goto :found
) else (
    echo [NOT FOUND] at C:\Program Files (x86)\nodejs\
)

echo.
echo Checking: %USERPROFILE%\AppData\Local\Programs\nodejs\
if exist "%USERPROFILE%\AppData\Local\Programs\nodejs\node.exe" (
    echo [FOUND] Node.js at %USERPROFILE%\AppData\Local\Programs\nodejs\
    "%USERPROFILE%\AppData\Local\Programs\nodejs\node.exe" --version
    echo.
    goto :found
) else (
    echo [NOT FOUND] at %USERPROFILE%\AppData\Local\Programs\nodejs\
)

echo.
echo Checking: %APPDATA%\npm\
if exist "%APPDATA%\npm" (
    echo [FOUND] npm folder at %APPDATA%\npm\
) else (
    echo [NOT FOUND] npm folder at %APPDATA%\npm\
)

echo.
echo ========================================
echo.
echo [ERROR] Node.js NOT FOUND!
echo.
echo This means Node.js v22 is NOT properly installed yet.
echo.
echo SOLUTION OPTIONS:
echo.
echo 1. RE-INSTALL Node.js:
echo    - Go to: https://nodejs.org/
echo    - Download Windows Installer (.msi)
echo    - Run installer as Administrator
echo    - Check "Add to PATH" option
echo    - Restart computer after install
echo.
echo 2. OR if you just installed it:
echo    - Restart your computer
echo    - Try again after restart
echo.
echo 3. Manual check:
echo    - Open File Explorer
echo    - Go to C:\Program Files\nodejs\
echo    - Is node.exe there?
echo    - If YES but still not working, restart computer
echo.
goto :end

:found
echo ========================================
echo [SUCCESS] Node.js is installed!
echo ========================================
echo.
echo Location found. Now checking if it works in terminal...
echo.

REM Try to run node from PATH
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Node.js is in PATH!
    echo You can run: npm start
    echo.
    echo Version info:
    node --version
    npm --version
    echo.
    echo ========================================
    echo READY TO START!
    echo ========================================
    echo.
    echo Close this window and run:
    echo   START_WITH_FULL_PATH.bat
    echo.
) else (
    echo [PROBLEM] Node.js exists but NOT in PATH!
    echo.
    echo This means you need to:
    echo 1. Close ALL terminal windows
    echo 2. Open a NEW terminal
    echo 3. OR Restart your computer
    echo.
    echo After that, START_WITH_FULL_PATH.bat will work!
    echo.
)

:end
echo.
echo ========================================
echo Press any key to close...
echo ========================================
pause
exit


