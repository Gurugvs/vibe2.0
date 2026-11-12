@echo off
TITLE VIBE Platform (Unified Console)
COLOR 0E

echo Starting VIBE Platform (Frontend + Backend)...
cd /d "%~dp0"

:: Start browser after brief delay in background
start "" cmd /c "ping 127.0.0.1 -n 4 >nul && start http://localhost:5173"

:: Run concurrently in the current terminal window
npx concurrently --kill-others --names "BACKEND,FRONTEND" --prefix-colors "green,cyan" "npm run dev --prefix server" "npm run dev --prefix client"
