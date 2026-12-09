@echo off
title Student Performance Analytics - JDBC Web Server Bridge
echo ========================================================
echo   STUDENT PERFORMANCE ANALYTICS - JDBC WEB LAUNCHER
echo   Chitkara University - B.Tech CSE (AI & ML) Semester 3
echo ========================================================
echo.

echo [1/2] Compiling Java + JDBC Classes...
javac -cp ".;lib\sqlite-jdbc-3.46.1.3.jar" DatabaseManager.java StudentPerformanceAnalytics.java WebBridge.java
if %errorlevel% neq 0 (
    echo Error: Failed to compile Java sources.
    echo Please make sure JDK and lib\sqlite-jdbc-3.46.1.3.jar are present.
    pause
    exit /b %errorlevel%
)

echo [2/2] Starting Java JDBC HTTP Server on http://localhost:8080 ...
start "" "http://localhost:8080"
java --enable-native-access=ALL-UNNAMED -version >nul 2>&1
if %errorlevel% equ 0 (
    java --enable-native-access=ALL-UNNAMED -cp ".;lib\sqlite-jdbc-3.46.1.3.jar" WebBridge
) else (
    java -cp ".;lib\sqlite-jdbc-3.46.1.3.jar" WebBridge
)

pause
