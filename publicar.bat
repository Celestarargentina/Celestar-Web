@echo off
cd /d "%~dp0"
set MSG=%~1
if "%MSG%"=="" set MSG=Actualizacion del sitio
git add .
git commit -m "%MSG%"
git push
pause
