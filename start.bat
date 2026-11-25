@echo off
cd /d "%~dp0"
start "TiffinBox Backend" cmd /k "cd backend && npm run dev"
start "TiffinBox Frontend" cmd /k "cd frontend && npm run dev"
timeout /t 8 >nul
start http://localhost:5173
