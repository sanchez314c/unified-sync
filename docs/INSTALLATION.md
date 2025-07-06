# Installation

## Prerequisites

| Requirement | Version        | Check Command      |
| ----------- | -------------- | ------------------ |
| Node.js     | 18.x or higher | `node --version`   |
| npm         | 8.x or higher  | `npm --version`    |
| Git         | any            | `git --version`    |
| rclone      | any (optional) | `rclone --version` |
| rsync       | any (optional) | `rsync --version`  |

You need at least one of rclone or rsync installed. The app detects which are available and disables the other.

### Installing Sync Tools

**Linux (Debian/Ubuntu):**

```bash
sudo apt install rsync rclone
```

**macOS:**

```bash
brew install rsync rclone
```

**Windows:**

- rsync: Install through WSL or Cygwin
- rclone: Download from https://rclone.org/downloads/

## Development Setup

```bash
# Clone the repo
git clone https://github.com/sanchez314c/unified-sync.git
cd unified-sync

# Install Node.js dependencies
npm install

# Start development server
npm run dev
```

This runs Vite on port 51187 and launches Electron pointing at it. Hot reload is active for the renderer process.

### Platform-Specific Run Scripts

```bash
./run-source-linux.sh      # Linux (handles sandbox fix, port cleanup)
./run-source-mac.sh        # macOS
./run-source-windows.bat   # Windows
```

The Linux script automatically fixes the Electron sandbox permission issue and kills any zombie processes on the configured ports.

## Building from Source

```bash
# Compile TypeScript and bundle with Vite
npm run build

# Package as distributable (.deb + AppImage on Linux)
npm run package
```

Build output goes to `release/`.

## Installing from Packages

### Linux (.deb)

```bash
sudo dpkg -i release/unified-sync_1.0.0_amd64.deb
```

Dependencies: rsync, rclone (declared in the .deb package).

### Linux (AppImage)

```bash
chmod +x release/UnifiedSync-1.0.0.AppImage
./release/UnifiedSync-1.0.0.AppImage --no-sandbox
```

## Environment Configuration

Copy `.env.example` to `.env` and customize:

```bash
cp .env.example .env
```

Key settings:

| Variable              | Default                | Purpose               |
| --------------------- | ---------------------- | --------------------- |
| `NODE_ENV`            | development            | Environment mode      |
| `VITE_DEV_SERVER_URL` | http://localhost:51187 | Vite server URL       |
| `DEV_SERVER_PORT`     | 51187                  | Vite port             |
| `DEBUG_PORT`          | 54133                  | Electron debug port   |
| `INSPECT_PORT`        | 57928                  | Electron inspect port |

## Verification

After starting the app:

1. The window should appear with a dark glass-effect theme
2. The tool selector should show rclone and/or rsync with availability status
3. Clicking "Browse" should open a native folder picker
4. Selecting source and destination folders should trigger preflight checks
5. All 5 preflight checks should display results (passed/warning/failed)
