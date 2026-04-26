@echo off
title El Chapaco - Acceso Directo
setlocal

echo.
echo  ==========================================
echo   EL CHAPACO - Acceso Directo
echo  ==========================================
echo.
echo  Creando icono en el escritorio...
echo.

:: Obtener la ruta de este archivo .bat
set "PROJECT_DIR=%~dp0"
:: Quitar la barra final
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"

:: Ejecutar el script PowerShell con la ruta del proyecto
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%PROJECT_DIR%\assets\crear_acceso_directo.ps1" -ProjectPath "%PROJECT_DIR%"

if errorlevel 1 (
    echo.
    echo  No se pudo crear el acceso directo automaticamente.
    echo.
    echo  Solucion manual:
    echo  1. Haga clic derecho en INICIAR.bat
    echo  2. Seleccione "Enviar a" - "Escritorio (crear acceso directo)"
    echo  3. Haga clic derecho en el acceso directo del escritorio
    echo  4. Propiedades - Cambiar icono - busque assets\chapaco.ico
    echo.
) else (
    echo  [OK] Listo. Busque el icono "El Chapaco" en su escritorio.
)

echo.
pause
endlocal
