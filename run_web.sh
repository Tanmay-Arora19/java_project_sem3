#!/usr/bin/env bash
echo "========================================================"
echo "  STUDENT PERFORMANCE ANALYTICS - WEB INTERFACE LAUNCHER"
echo "  Chitkara University - B.Tech CSE (AI & ML) Semester 3"
echo "========================================================"
echo ""

echo "[1/2] Compiling WebBridge.java..."
javac WebBridge.java
if [ $? -ne 0 ]; then
    echo "Error: Failed to compile WebBridge.java"
    exit 1
fi

echo "[2/2] Starting Java HTTP Server on http://localhost:8080 ..."
if which xdg-open > /dev/null; then
    xdg-open "http://localhost:8080" &
elif which open > /dev/null; then
    open "http://localhost:8080" &
fi

java WebBridge
