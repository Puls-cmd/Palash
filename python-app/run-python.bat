@echo off
title Your Planty — Python App
cd /d "%~dp0"
echo Installing Python dependencies...
python -m pip install -r requirements.txt
echo.
echo Starting Your Planty Python Server at http://localhost:5000/
start "" http://localhost:5000/
python app.py
pause
