#!/bin/bash

echo "Starting NetSentinel..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "Error: Please run this script from the netsentinel root directory"
    exit 1
fi

# Install root dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

# Install UI dependencies if needed
if [ ! -d "src/ui/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd src/ui && npm install && cd ../..
fi

echo ""
echo "Dependencies ready!"
echo "Starting backend (Cloudflare Workers) and frontend (React) servers..."
echo ""
echo "   Backend:  Workers development server"
echo "   Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Start both services
npm start