@echo off
echo ============================================
echo Compiling Student Performance Analytics + JDBC...
echo ============================================
javac -cp ".;lib\sqlite-jdbc-3.46.1.3.jar" DatabaseManager.java StudentPerformanceAnalytics.java
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Compilation failed. Please check your Java installation and code.
    pause
    exit /b %errorlevel%
)
echo Compilation successful.
echo.
echo ============================================
echo Running Student Performance Analytics Tool...
echo ============================================
java --enable-native-access=ALL-UNNAMED -version >nul 2>&1
if %errorlevel% equ 0 (
    java --enable-native-access=ALL-UNNAMED -cp ".;lib\sqlite-jdbc-3.46.1.3.jar" StudentPerformanceAnalytics
) else (
    java -cp ".;lib\sqlite-jdbc-3.46.1.3.jar" StudentPerformanceAnalytics
)
pause
