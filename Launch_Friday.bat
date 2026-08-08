@echo off
REM ============================================================
REM Launch Friday - starts the Vite dev server and opens the app
REM ============================================================
REM If your Friday repo lives somewhere other than the path below,
REM edit this line to match your actual folder:
set FRIDAY_DIR=C:\Users\chugi\Documents\friday\react-ui

title Friday
cd /d "%FRIDAY_DIR%"

if not exist "package.json" (
    echo Could not find package.json in:
    echo   %FRIDAY_DIR%
    echo.
    echo Edit the FRIDAY_DIR line at the top of this script to point
    echo to your react-ui folder, then try again.
    pause
    exit /b 1
)

REM Start the dev server in its own window so this one can proceed
start "Friday Dev Server" cmd /k "npm run dev"

REM Give Vite a few seconds to spin up before opening the browser
timeout /t 4 /nobreak >nul

REM Open Friday in your default browser (adjust the port if yours differs)
start "" "http://localhost:5173/"

exit
