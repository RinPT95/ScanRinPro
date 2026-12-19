@echo off
chcp 65001 >nul
setlocal EnableExtensions
title ScanRinPro v2.0 - May Chu HTTP Da Thiet Bi (PC ^& Smartphone)

set "APP_DIR=%~dp0"
set "PORT=8080"

echo ====================================================================
echo   SCANRINPRO v2.0 - QUET TAI LIEU A4 AI ^& GHEP HO SO PDF (HTTP)
echo ====================================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 goto RUN_PYTHON

where py >nul 2>nul
if %ERRORLEVEL% EQU 0 goto RUN_PY_LAUNCHER

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 goto RUN_NODE_FALLBACK

echo [LOI] Khong tim thay Python hoac Node.js tren may tinh nay.
echo Vui long cai dat Python 3 (https://www.python.org) de chay may chu HTTP da thiet bi.
echo.
pause
exit /b 1

:RUN_PYTHON
python "%APP_DIR%server\http_server.py" --host 0.0.0.0 --port %PORT% --open
if %ERRORLEVEL% NEQ 0 goto SERVER_ERR
goto END_CLEAN

:RUN_PY_LAUNCHER
py -3 "%APP_DIR%server\http_server.py" --host 0.0.0.0 --port %PORT% --open
if %ERRORLEVEL% NEQ 0 goto SERVER_ERR
goto END_CLEAN

:RUN_NODE_FALLBACK
echo Dang khoi chay may chu HTTP bang Node.js tren cong %PORT%...
node "%APP_DIR%scripts\node_http_fallback.js" %PORT%
if %ERRORLEVEL% NEQ 0 goto SERVER_ERR
goto END_CLEAN

:SERVER_ERR
echo.
echo [CANH BAO] May chu HTTP da dung do loi hoac cong %PORT% dang ban.
pause
exit /b 1

:END_CLEAN
echo.
pause
exit /b 0
