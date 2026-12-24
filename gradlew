#!/bin/sh

# Gradle start up script for POSIX systems
APP_HOME=$(cd "`dirname "$0"`" && pwd -P)
WRAPPER_JAR="$APP_HOME/gradle/wrapper/gradle-wrapper.jar"

if [ -f "$WRAPPER_JAR" ]; then
  exec java -jar "$WRAPPER_JAR" "$@"
elif command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
else
  echo "Error: gradle-wrapper.jar not found and system 'gradle' is not installed." >&2
  exit 1
fi
