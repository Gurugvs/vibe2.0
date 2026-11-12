@echo off
TITLE VIBE Platform - One platform. Every vibe.
COLOR 0E
cls

echo ==============================================================================
echo                      V I B E   E N T E R T A I N M E N T                      
echo                           One platform. Every vibe.                           
echo ==============================================================================
echo.

cd /d "%~dp0"

:: 1. Verify Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org and rerun run.bat.
    pause
    exit /b 1
)

:: 2. Ensure MongoDB service is running
echo [*] Checking MongoDB local database service...
net start MongoDB >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] MongoDB service is active.
) else (
    echo [i] MongoDB service already active or managed externally on 127.0.0.1:27017.
)

:: 3. Check and install dependencies if missing
if not exist "node_modules\" (
    echo [*] Installing root orchestrator dependencies...
    call npm install
)

if not exist "server\node_modules\" (
    echo [*] Installing backend dependencies...
    cd server
    call npm install
    cd ..
)

if not exist "client\node_modules\" (
    echo [*] Installing frontend dependencies...
    cd client
    call npm install
    cd ..
)

:: 4. Auto-launch the web browser to VIBE after a short delay
echo [*] Launching VIBE Web Application in your default browser...
start "" cmd /c "ping 127.0.0.1 -n 4 >nul && start http://localhost:5173"

echo [*] Starting Backend (port 5000) and Frontend (port 5173)...
echo.
echo ==============================================================================
echo  - Consumer Web App: http://localhost:5173
echo  - Admin Dashboard:  http://localhost:5173/admin
echo  - Backend REST API: http://localhost:5000/api
echo ==============================================================================
echo.

:: 5. Launch both server and client concurrently in this single terminal
call npx concurrently --kill-others --names "BACKEND,FRONTEND" --prefix-colors "green,cyan" "npm run dev --prefix server" "npm run dev --prefix client"

if %errorlevel% neq 0 (
    echo.
    echo [!] Server or client process exited.
    pause
)
