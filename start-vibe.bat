@echo off
TITLE VIBE Entertainment Platform Launcher
COLOR 0A

echo =====================================================================
echo                     VIBE ENTERTAINMENT PLATFORM
echo                     "One platform. Every vibe."
echo =====================================================================
echo.

:: 1. Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not found in PATH!
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

:: 2. Check MongoDB Service
sc query MongoDB | findstr /I "RUNNING" >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [OK] MongoDB Service is running on port 27017.
) else (
    echo [INFO] Attempting to start MongoDB Service...
    net start MongoDB >nul 2>nul
    if %ERRORLEVEL% neq 0 (
        echo [WARNING] MongoDB service could not be started automatically.
        echo Please ensure MongoDB is running at mongodb://127.0.0.1:27017/
    ) else (
        echo [OK] MongoDB Service started successfully.
    )
)
echo.

:: 3. Check node_modules in root, server, and client
if not exist "server\node_modules" (
    echo [INFO] Installing backend dependencies...
    cd server && call npm install && cd ..
)

if not exist "client\node_modules" (
    echo [INFO] Installing frontend dependencies...
    cd client && call npm install && cd ..
)

echo [INFO] Starting VIBE Backend API Server on port 5000...
start "VIBE Backend API (Port 5000)" cmd /k "cd /d %~dp0server && node server.js"

:: Give backend 2 seconds to initialize DB connection (using ping for universal compatibility)
ping 127.0.0.1 -n 3 >nul

echo [INFO] Starting VIBE Frontend Client on port 5173...
start "VIBE Frontend Client (Port 5173)" cmd /k "cd /d %~dp0client && npm run dev"

:: Wait 2 seconds and open browser
ping 127.0.0.1 -n 3 >nul
echo [INFO] Opening VIBE in your default browser...
start http://localhost:5173

echo.
echo =====================================================================
echo  VIBE IS NOW RUNNING!
echo  - Frontend: http://localhost:5173
echo  - Backend:  http://localhost:5000/api
echo  - Super Admin: admin@vibe.io / VibeAdmin2026!
echo  - Regular User: user@vibe.io / VibeUser2026!
echo =====================================================================
echo.
echo To stop VIBE, simply close the opened Backend and Frontend windows.
echo Press any key to close this launcher window...
pause >nul
