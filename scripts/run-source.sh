#!/bin/bash
# Universal run script - auto-detects platform

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

detect_platform() {
    case "$(uname -s)" in
        Darwin) echo "macos" ;;
        Linux) echo "linux" ;;
        CYGWIN*|MINGW*|MSYS*) echo "windows" ;;
        *) echo "unknown" ;;
    esac
}

PLATFORM=$(detect_platform)
echo "=== UnifiedSync - Universal Launcher ==="
echo "Platform: $PLATFORM"
echo ""

case "$PLATFORM" in
    macos)
        bash "$SCRIPT_DIR/run-source-macos.sh"
        ;;
    linux)
        bash "$SCRIPT_DIR/run-source-linux.sh"
        ;;
    windows)
        cmd.exe //c "$SCRIPT_DIR/run-source-windows.bat"
        ;;
    *)
        echo "❌ Unknown platform"
        echo "Run directly: scripts/run-source-{macos|linux}.sh"
        exit 1
        ;;
esac
