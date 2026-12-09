#!/usr/bin/env bash
echo "========================================================"
echo "  STUDENT PERFORMANCE ANALYTICS - JDBC WEB LAUNCHER"
echo "  Chitkara University - B.Tech CSE (AI & ML) Semester 3"
echo "========================================================"
echo ""

echo "[1/2] Compiling Java + JDBC Classes..."
javac -cp ".:lib/sqlite-jdbc-3.46.1.3.jar" DatabaseManager.java StudentPerformanceAnalytics.java WebBridge.java
if [ $? -ne 0 ]; then
    echo "Error: Failed to compile Java sources."
    exit 1
fi

echo "[2/2] Starting Java JDBC HTTP Server on http://localhost:8080 ..."
if which xdg-open > /dev/null; then
    xdg-open "http://localhost:8080" &
elif which open > /dev/null; then
    open "http://localhost:8080" &
fi

java -cp ".:lib/sqlite-jdbc-3.46.1.3.jar" WebBridge
