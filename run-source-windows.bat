@echo off
REM UnifiedSync - Run from Source (Windows)
REM No pre-compilation needed - builds and runs automatically

setlocal
cd /d "%~dp0"

REM ─── PORT CONFIGURATION ───
set DEV_SERVER_PORT=51187
set ELECTRON_DEBUG_PORT=54133
set ELECTRON_INSPECT_PORT=57928

echo === UnifiedSync - Run from Source (Windows) ===
echo Directory: %CD%
echo Dev Server Port: %DEV_SERVER_PORT%
echo Debug Port: %ELECTRON_DEBUG_PORT%
echo Inspect Port: %ELECTRON_INSPECT_PORT%
echo.

REM ─── KILL ZOMBIE PROCESSES ───
echo Cleaning up old processes...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM electron.exe 2>nul
timeout /t 1 /nobreak >nul

REM ─── CHECK DEPENDENCIES ───
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found. Install from https://nodejs.org
    exit /b 1
)
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm not found.
    exit /b 1
)

REM ─── INSTALL DEPENDENCIES ───
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

REM ─── COMPILE ELECTRON TYPESCRIPT ───
echo Compiling Electron...
call npx tsc -p tsconfig.electron.json

REM ─── RUN VITE + ELECTRON ───
echo Starting UnifiedSync on port %DEV_SERVER_PORT%...
echo.

set NODE_ENV=development
set VITE_DEV_SERVER_URL=http://localhost:%DEV_SERVER_PORT%
call npx concurrently ^
    --names "VITE,ELECTRON" ^
    --prefix-colors "cyan,yellow" ^
    "npx vite --port %DEV_SERVER_PORT%" ^
    "npx wait-on http://localhost:%DEV_SERVER_PORT% && npx electron . --no-sandbox"
