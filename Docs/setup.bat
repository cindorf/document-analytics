@echo off
echo ================================
echo Document Analytics App Setup
echo ================================

echo.
echo Step 1: Checking Node.js installation...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo Step 2: Checking npm installation...
npm --version
if %errorlevel% neq 0 (
    echo ERROR: npm is not available
    pause
    exit /b 1
)

echo.
echo Step 3: Cleaning existing installation...
if exist node_modules (
    echo Removing existing node_modules...
    rmdir /s /q node_modules
)

if exist package-lock.json (
    echo Removing package-lock.json...
    del package-lock.json
)

echo.
echo Step 4: Clearing npm cache...
npm cache clean --force

echo.
echo Step 5: Installing dependencies...
npm install

echo.
echo Step 6: Installing specific packages...
npm install connect-mongo express-session mongoose

echo.
echo Step 7: Verifying connect-mongo installation...
node -e "try { require('connect-mongo'); console.log('✅ connect-mongo installed successfully'); } catch(e) { console.log('❌ connect-mongo installation failed:', e.message); }"

echo.
echo Step 8: Creating required directories...
if not exist uploads mkdir uploads
if not exist uploads\documents mkdir uploads\documents
if not exist uploads\exports mkdir uploads\exports
if not exist uploads\temp mkdir uploads\temp
if not exist logs mkdir logs

echo.
echo Step 9: Checking .env file...
if exist .env (
    echo ✅ .env file exists
) else (
    echo ❌ .env file not found
    echo Creating .env file from .env.example...
    if exist .env.example (
        copy .env.example .env
        echo ✅ .env file created from .env.example
    ) else (
        echo Creating basic .env file...
        echo NODE_ENV=development > .env
        echo PORT=3000 >> .env
        echo MONGODB_URI=mongodb+srv://indorf:BwRai6n5XflWHjRS@cluster0.aargagh.mongodb.net/document-analytics?retryWrites=true^&w=majority^&appName=Cluster0 >> .env
        echo SESSION_SECRET=my-secret-session-key-change-in-production >> .env
        echo EMAIL_SERVICE=gmail >> .env
        echo EMAIL_USER=chrisindorf@gmail.com >> .env
        echo EMAIL_PASS=pam2278 >> .env
        echo EMAIL_FROM=noreply@documentanalytics.com >> .env
        echo MAX_FILE_SIZE=10485760 >> .env
        echo ALLOWED_FILE_TYPES=pdf,docx,txt >> .env
        echo ✅ Basic .env file created
    )
)

echo.
echo Step 10: Testing the application...
echo Starting application test...
timeout /t 2 /nobreak > nul
node -e "require('./app.js')" 2>&1 | findstr /i "error"
if %errorlevel% equ 0 (
    echo ❌ Application has errors
    echo Please check the error messages above
) else (
    echo ✅ Application appears to be working
)

echo.
echo ================================
echo Setup Complete!
echo ================================
echo.
echo To start the application:
echo   npm run dev
echo.
echo To start in production mode:
echo   npm start
echo.
echo Your application will be available at:
echo   http://localhost:3000
echo.
echo Press any key to exit...
pause > nul