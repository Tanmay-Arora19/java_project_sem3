#!/usr/bin/env bash
set -e

echo "============================================"
echo "Compiling Student Performance Analytics + JDBC..."
echo "============================================"
javac -cp ".:lib/sqlite-jdbc-3.46.1.3.jar" DatabaseManager.java StudentPerformanceAnalytics.java

echo "Compilation successful."
echo ""
echo "============================================"
echo "Running Student Performance Analytics Tool..."
echo "============================================"
java -cp ".:lib/sqlite-jdbc-3.46.1.3.jar" StudentPerformanceAnalytics
