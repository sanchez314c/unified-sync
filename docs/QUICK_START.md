# Quick Start

Get UnifiedSync running in under 2 minutes.

## Prerequisites

- Node.js 18+
- npm 8+
- At least one of: `rclone` or `rsync` installed

## Steps

```bash
# Clone
git clone https://github.com/sanchez314c/unified-sync.git
cd unified-sync

# Install
npm install

# Run
./run-source-linux.sh      # Linux
./run-source-mac.sh        # macOS
./run-source-windows.bat   # Windows

# Or directly
npm run dev
```

## First Sync

1. Select your sync tool (rclone or rsync) in the tool selector
2. Click the source folder button and pick a directory
3. Click the destination folder button and pick where files should go
4. Toggle any options you want (dry-run recommended for first try)
5. Click "Start Sync" and watch the real-time progress

## Verify Installation

The app runs preflight checks automatically. If rclone or rsync isn't found, it will tell you in the preflight panel before you can start a sync.
