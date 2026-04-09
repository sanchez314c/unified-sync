@echo off
setlocal enabledelayedexpansion

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
cd /d "%PROJECT_ROOT%"

echo === UnifiedSync - Windows Launcher ===
echo.

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ Node.js not installed. Get it from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js version:
node --version
echo.

if not exist "node_modules\" (
    echo 📦 Installing dependencies...
    call npm install
)

netstat -ano | findstr :3000 | findstr LISTENING >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo 🚀 Starting Vite dev server...
    start /B npm run dev > nul 2>&1
    timeout /t 3 /nobreak >nul
)

echo 🚀 Starting Electron...
call npm run electron
