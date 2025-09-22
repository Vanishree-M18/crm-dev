#!/bin/bash

# Mini CRM Application Startup Script

echo "🚀 Starting Mini CRM Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

# Check if MongoDB is running (optional)
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB not found locally. Make sure MongoDB is running or using MongoDB Atlas."
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing root dependencies..."
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Create .env file if it doesn't exist
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating environment file..."
    cp backend/env.example backend/.env
    echo "⚠️  Please update backend/.env with your MongoDB connection string and JWT secret."
fi

echo "✅ Dependencies installed successfully!"
echo ""
echo "🔧 To start the application:"
echo "   npm run dev"
echo ""
echo "🔧 To start backend only:"
echo "   npm run server"
echo ""
echo "🔧 To start frontend only:"
echo "   npm run client"
echo ""
echo "📚 For more information, see README.md"
