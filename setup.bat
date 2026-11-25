@echo off
cd /d "%~dp0"
echo.
echo === TiffinBox setup (run once) ===
echo.
echo Checking MongoDB on this laptop...
powershell -NoProfile -Command "if ((Test-NetConnection 127.0.0.1 -Port 27017 -WarningAction SilentlyContinue).TcpTestSucceeded) { exit 0 } else { exit 1 }"
if errorlevel 1 (
  echo.
  echo [X] MongoDB is NOT running on this laptop.
  echo     1. Install MongoDB Community Server: https://www.mongodb.com/try/download/community
  echo        - Choose "Complete" and keep "Install MongoDB as a Service" ticked.
  echo     2. Run setup.bat again.
  echo.
  pause
  exit /b 1
)
echo [OK] MongoDB is running.
echo.
echo Installing backend packages...
cd backend
call npm install
echo.
echo Creating admin account...
call npm run seed
cd ..
echo.
echo Installing frontend packages...
cd frontend
call npm install
cd ..
echo.
echo === Setup finished. Now double-click start.bat ===
pause
