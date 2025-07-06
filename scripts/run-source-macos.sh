#!/bin/bash
# Run script for UnifiedSync on macOS

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "=== UnifiedSync - macOS Launcher ==="
echo "Project: $PROJECT_ROOT"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not installed. Install from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js: $(node --version)"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start Vite if not running
if ! lsof -ti:3000 > /dev/null 2>&1; then
    echo "🚀 Starting Vite dev server..."
    npm run dev > /tmp/vite-dev.log 2>&1 &
fi

echo "🚀 Starting Electron..."
npm run electron
