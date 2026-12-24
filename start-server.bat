@echo off
title SUTRAA Backend Server
cd /d "%~dp0"
echo ===================================================
echo Starting SUTRAA Messaging & Calling Server...
echo Database: Neon PostgreSQL
echo ===================================================
node server/index.js
pause

