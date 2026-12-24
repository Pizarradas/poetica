@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instala Node.js o usa un servidor HTTP local para la carpeta dist.
  pause
  exit /b 1
)
echo POETICA - Abre http://127.0.0.1:4173/ en tu navegador.
echo Pulsa Ctrl+C para detener el servidor.
node scripts\serve-dist.mjs
pause
