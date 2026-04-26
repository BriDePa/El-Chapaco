@echo off
setlocal enabledelayedexpansion
title El Chapaco - Restaurar Backup

echo.
echo  +--------------------------------------------------+
echo  ^|        EL CHAPACO - Restaurar Base de Datos     ^|
echo  ^|  ADVERTENCIA: Sobreescribe los datos actuales   ^|
echo  +--------------------------------------------------+
echo.

if not exist "backups" (
    echo  No se encontro la carpeta de backups.
    pause
    exit /b 1
)

echo  Backups disponibles:
echo.
set count=0
for %%f in (backups\*.sql) do (
    set /a count=!count!+1
    set file!count!=%%f
    echo    !count!. %%f
)

if !count!==0 (
    echo  No hay backups en la carpeta backups\
    pause
    exit /b 1
)

echo.
set /p seleccion="  Numero del backup a restaurar (0 para cancelar): "
if "!seleccion!"=="0" (
    echo  Cancelado.
    pause
    exit /b 0
)

set archivo=!file%seleccion%!
if "!archivo!"=="" (
    echo  Numero invalido.
    pause
    exit /b 1
)

echo.
echo  Archivo: !archivo!
set /p confirmar="  CONFIRMA restaurar? Se perderan datos actuales (S/N): "
if /i not "!confirmar!"=="S" (
    echo  Cancelado.
    pause
    exit /b 0
)

for /f "usebackq tokens=1,* delims==" %%a in (".env") do (
    if "%%a"=="DB_NAME"     set DB_NAME=%%b
    if "%%a"=="DB_USER"     set DB_USER=%%b
    if "%%a"=="DB_PASSWORD" set DB_PASSWORD=%%b
)

echo.
echo  Restaurando backup...
docker compose exec -T db mysql -u !DB_USER! -p!DB_PASSWORD! !DB_NAME! < "!archivo!"

if %errorLevel% equ 0 (
    echo.
    echo  OK - Base de datos restaurada exitosamente.
) else (
    echo  ERROR al restaurar. Verifique que el sistema este corriendo.
)

echo.
pause
