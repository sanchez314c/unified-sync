#!/bin/bash
set -e
# UnifiedSync - Run from Source (Linux)
# No pre-compilation needed - builds and runs automatically

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ─── PORT CONFIGURATION ───
DEV_SERVER_PORT=51187
ELECTRON_DEBUG_PORT=54133
ELECTRON_INSPECT_PORT=57928

echo "=== UnifiedSync - Run from Source ==="
echo "Directory: $SCRIPT_DIR"
echo "Dev Server Port: $DEV_SERVER_PORT"
echo "Debug Port: $ELECTRON_DEBUG_PORT"
echo "Inspect Port: $ELECTRON_INSPECT_PORT"
echo ""

# ─── FIX LINUX SANDBOX ───
fix_linux_sandbox() {
    echo "Checking Linux sandbox permissions..."
    if ! sysctl kernel.unprivileged_userns_clone 2>/dev/null | grep -q "= 1"; then
        echo "Electron requires unprivileged user namespaces."
        echo "Run: sudo sysctl -w kernel.unprivileged_userns_clone=1"
        echo "Attempting fix (may require password)..."
        sudo sysctl -w kernel.unprivileged_userns_clone=1 2>/dev/null || true
    fi
}
fix_linux_sandbox

# ─── KILL ZOMBIE PROCESSES ───
echo "Cleaning up old processes..."
pkill -f "vite --port $DEV_SERVER_PORT" 2>/dev/null || true
pkill -f "electron.*unified-sync" 2>/dev/null || true
lsof -ti :$DEV_SERVER_PORT | xargs kill -9 2>/dev/null || true
lsof -ti :$ELECTRON_DEBUG_PORT | xargs kill -9 2>/dev/null || true
lsof -ti :$ELECTRON_INSPECT_PORT | xargs kill -9 2>/dev/null || true
sleep 1

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# ─── COMPILE ELECTRON TYPESCRIPT ───
echo "Compiling Electron..."
npx tsc -p tsconfig.electron.json

# ─── RUN VITE + ELECTRON ───
echo "Starting UnifiedSync on port $DEV_SERVER_PORT..."
echo ""

NODE_ENV=development VITE_DEV_SERVER_URL="http://localhost:$DEV_SERVER_PORT" \
    npx concurrently \
    --names "VITE,ELECTRON" \
    --prefix-colors "cyan,yellow" \
    "npx vite --port $DEV_SERVER_PORT" \
    "npx wait-on http://localhost:$DEV_SERVER_PORT && npx electron . --no-sandbox"
