@echo off
setlocal enabledelayedexpansion
title El Chapaco - Detener sistema

echo.
echo  +--------------------------------------------------+
echo  ^|        EL CHAPACO - Detener Sistema             ^|
echo  +--------------------------------------------------+
echo.

set /p confirmar="  Desea detener el sistema? (S/N): "
if /i not "!confirmar!"=="S" (
    echo  Operacion cancelada.
    pause
    exit /b 0
)

echo.
echo  Deteniendo servicios...
docker compose down

echo.
echo  OK - Sistema detenido. Los datos estan guardados.
echo  Para volver a iniciar, ejecute INICIAR.bat
echo.
pause
