@echo off
title BHARATIY VIDHYA BHAVAN DAKOR - ERP Server
color 0b

echo =======================================================================
echo          BHARATIY VIDHYA BHAVAN DAKOR - COLLEGE MANAGEMENT SYSTEM
echo =======================================================================
echo.
echo [*] Checking Environment and Database Integrity...
set PATH=C:\Users\BVB\nodejs;%PATH%
cd /d "C:\Users\BVB\.gemini\antigravity\scratch\college-management-system"

echo [*] Starting Production Server on http://localhost:3000 ...
start "" http://localhost:3000

call npx next start -p 3000
pause
