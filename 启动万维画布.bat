@echo off
setlocal
cd /d "%~dp0"
set "APP=%~dp0dist\index.html"
if not exist "%APP%" goto missing
set "PF=%ProgramFiles%"
set "PF86=%ProgramFiles(x86)%"
set "LOCAL=%LocalAppData%"
if exist "%LOCAL%\Google\Chrome\Application\chrome.exe" goto chrome_local
if exist "%PF%\Google\Chrome\Application\chrome.exe" goto chrome
if exist "%PF86%\Google\Chrome\Application\chrome.exe" goto chrome
if exist "%PF86%\Microsoft\Edge\Application\msedge.exe" goto edge
if exist "%PF%\Microsoft\Edge\Application\msedge.exe" goto edge
if exist "%LOCAL%\Microsoft\Edge\Application\msedge.exe" goto edge_local
goto fallback

:chrome
start "" "%PF%\Google\Chrome\Application\chrome.exe" "%APP%"
exit /b 0

:chrome_local
start "" "%LOCAL%\Google\Chrome\Application\chrome.exe" "%APP%"
exit /b 0

:edge
start "" "%PF86%\Microsoft\Edge\Application\msedge.exe" "%APP%"
exit /b 0

:edge_local
start "" "%LOCAL%\Microsoft\Edge\Application\msedge.exe" "%APP%"
exit /b 0

:fallback
echo [Wanwei Canvas] Chrome / Edge was not found. Opening the HTML file with the system default...
start "" "%APP%"
exit /b 0

:missing
echo [Wanwei Canvas] dist\index.html was not found.
echo Please run: npm install ^&^& npm run build
pause
exit /b 1
