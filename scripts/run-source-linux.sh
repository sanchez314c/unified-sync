#!/bin/bash
# Run script for UnifiedSync on Linux

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "=== UnifiedSync - Linux Launcher ==="
echo ""

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not installed"
    echo "Install: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -"
    echo "      sudo apt-get install -y nodejs"
    exit 1
fi

echo "✅ Node.js: $(node --version)"
echo ""

if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

if ! lsof -ti:3000 > /dev/null 2>&1; then
    echo "🚀 Starting Vite dev server..."
    npm run dev > /tmp/vite-dev.log 2>&1 &
fi

echo "🚀 Starting Electron..."
npm run electron
