@echo off
title SUTRAA APK Builder
cd /d "%~dp0"
set JAVA_HOME=%~dp0tools\jdk-21\jdk-21.0.4+7
set ANDROID_HOME=%~dp0tools\android-sdk
set PATH=%JAVA_HOME%\bin;%PATH%

echo Building React Frontend...
cd client
call npm run build
call npx cap sync android

echo Compiling Android APK...
cd android
call gradlew.bat assembleDebug

echo Copying APK...
copy app\build\outputs\apk\debug\app-debug.apk "%~dp0SUTRAA.apk" /Y

echo ===================================================
echo SUTRAA APK built successfully!
echo Output: %~dp0SUTRAA.apk
echo ===================================================
pause

