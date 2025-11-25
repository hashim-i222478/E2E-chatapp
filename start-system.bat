@echo off
echo Starting Secure E2EE Messaging System...
echo.

echo [1/2] Starting Backend Server on port 5000...
start "Backend Server" cmd /k "cd /d C:\University\Information security\project\backend\src && node server.js"

timeout /t 2

echo [2/2] Starting Frontend Server on port 3000...
start "Frontend Server" cmd /k "cd /d C:\University\Information security\project\frontend && npm run dev"

echo.
echo ========================================
echo System Starting...
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo ========================================
echo.
echo Press any key to exit this window...
pause
