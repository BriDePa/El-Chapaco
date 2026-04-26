@echo off
setlocal enabledelayedexpansion
title El Chapaco - Backup

echo.
echo  +--------------------------------------------------+
echo  ^|        EL CHAPACO - Exportar Base de Datos      ^|
echo  +--------------------------------------------------+
echo.

if not exist "backups" mkdir backups

:: Generar nombre de archivo con fecha y hora
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set dt=%%I
set archivo=backups\chapaco_backup_%dt:~0,8%_%dt:~8,4%.sql

echo  Creando backup en: %archivo%
echo.

:: Leer variables desde .env
for /f "usebackq tokens=1,* delims==" %%a in (".env") do (
    if "%%a"=="DB_NAME"     set DB_NAME=%%b
    if "%%a"=="DB_USER"     set DB_USER=%%b
    if "%%a"=="DB_PASSWORD" set DB_PASSWORD=%%b
)

docker compose exec -T db mysqldump -u !DB_USER! -p!DB_PASSWORD! !DB_NAME! > "!archivo!"

if %errorLevel% equ 0 (
    echo  +--------------------------------------------------+
    echo  ^|  OK - Backup creado exitosamente                ^|
    echo  ^|  Archivo: !archivo!
    echo  +--------------------------------------------------+
) else (
    echo  ERROR al crear el backup.
    echo  Verifique que el sistema este corriendo (INICIAR.bat)
    if exist "!archivo!" del "!archivo!"
)

echo.
pause
