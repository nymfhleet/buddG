@echo off
title PesoPulse Android APK Builder
echo ============================================
echo   PesoPulse - Android .APK Local Builder
echo ============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js is not installed. Download LTS from https://nodejs.org/
  pause
  exit /b 1
)

where java >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Java JDK 17 is not installed.
  echo Tip: You don't need Android Studio or Java locally if you push this folder
  echo to a free GitHub repo — GitHub Actions builds the APK automatically!
  pause
  exit /b 1
)

if "%ANDROID_HOME%"=="" if "%ANDROID_SDK_ROOT%"=="" (
  if exist "%LOCALAPPDATA%\Android\Sdk" (
    set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
    set "ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk"
  ) else (
    echo [ERROR] Android SDK not found ^(ANDROID_HOME is not set^).
    echo Either install Android Studio OR push this folder to GitHub to build in the cloud.
    pause
    exit /b 1
  )
)

echo [1/4] Validating www/index.html...
node scripts/prepare-android.mjs
if %errorlevel% neq 0 (
  pause
  exit /b 1
)

echo [2/4] Installing Capacitor dependencies...
call npm install
if %errorlevel% neq 0 (
  pause
  exit /b 1
)

echo [3/4] Generating Android project, icons, and splash screen...
if not exist "android" (
  call npx cap add android
)
call npx @capacitor/assets generate --android
call npx cap sync android
node scripts/patch-gradle.mjs

echo [4/4] Compiling APK with Gradle...
pushd android
if exist "keystore.properties" (
  call gradlew.bat assembleRelease
  set "APK_SRC=app\build\outputs\apk\release\app-release.apk"
) else (
  call gradlew.bat assembleDebug
  set "APK_SRC=app\build\outputs\apk\debug\app-debug.apk"
)
popd

if not exist "android\%APK_SRC%" (
  echo [ERROR] APK build failed. Check the Gradle output above.
  pause
  exit /b 1
)

if not exist "output" mkdir output
copy /Y "android\%APK_SRC%" "output\PesoPulse.apk" >nul

echo.
echo [DONE] APK created at: %~dp0output\PesoPulse.apk
echo Transfer it to your Android phone and tap to install!
explorer "%~dp0output"
pause
