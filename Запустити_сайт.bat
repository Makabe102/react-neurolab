@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Запуск локального сервера для сайту «React NeuroLab — Швидке вивчення React» на http://localhost:8084 ...
echo Не закривайте це вікно, поки користуєтесь сайтом.
start "" /b cmd /c "timeout /t 1 /nobreak >nul & start http://localhost:8084"
python -m http.server 8084 --bind localhost
pause
