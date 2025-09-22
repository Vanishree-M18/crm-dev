@echo off
REM Mini CRM Application Startup Script for Windows

echo 🚀 Starting Mini CRM Application...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v14 or higher.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing root dependencies...
    npm install
)

if not exist "backend\node_modules" (
    echo 📦 Installing backend dependencies...
    cd backend
    npm install
    cd ..
)

if not exist "frontend\node_modules" (
    echo 📦 Installing frontend dependencies...
    cd frontend
    npm install
    cd ..
)

REM Create .env file if it doesn't exist
if not exist "backend\.env" (
    echo 📝 Creating environment file...
    copy backend\env.example backend\.env
    echo ⚠️  Please update backend\.env with your MongoDB connection string and JWT secret.
)

echo ✅ Dependencies installed successfully!
echo.
echo 🔧 To start the application:
echo    npm run dev
echo.
echo 🔧 To start backend only:
echo    npm run server
echo.
echo 🔧 To start frontend only:
echo    npm run client
echo.
echo 📚 For more information, see README.md
pause
