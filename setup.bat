@echo off
cd /d "%~dp0"
echo.
echo === TiffinBox setup (run once) ===
echo.
if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env" >nul
  echo Created backend\.env from the example configuration.
)
echo.
echo Ensure backend\.env has your MongoDB Atlas password in MONGO_URI.
echo Replace ^<db_password^> with your Atlas database user's password.
echo Do not share or commit backend\.env.
echo Edit backend\.env now, then continue.
pause
echo.
echo Installing backend packages...
cd backend
call npm install
if errorlevel 1 (
  echo [X] Backend package installation failed.
  pause
  exit /b 1
)
echo.
echo Creating admin account...
call npm run seed
if errorlevel 1 (
  echo [X] Admin creation failed. Check backend\.env and your Atlas network access settings, then rerun setup.bat.
  pause
  exit /b 1
)
cd ..
echo.
echo Installing frontend packages...
cd frontend
call npm install
if errorlevel 1 (
  echo [X] Frontend package installation failed.
  pause
  exit /b 1
)
cd ..
echo.
echo === Setup finished. Now double-click start.bat ===
pause
