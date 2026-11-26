@echo off
title Student Performance Analytics - Web Server Bridge
echo ========================================================
echo   STUDENT PERFORMANCE ANALYTICS - WEB INTERFACE LAUNCHER
echo   Chitkara University - B.Tech CSE (AI & ML) Semester 3
echo ========================================================
echo.

echo [1/2] Compiling WebBridge.java...
javac WebBridge.java
if %errorlevel% neq 0 (
    echo Error: Failed to compile WebBridge.java.
    echo Please make sure JDK is installed and in your PATH.
    pause
    exit /b %errorlevel%
)

echo [2/2] Starting Java HTTP Server on http://localhost:8080 ...
start "" "http://localhost:8080"
java WebBridge

pause
