# Troubleshooting

## Common Issues

### Linux Sandbox Error

**Error**: `credentials.cc: Permission denied` or sandbox-related crashes on launch.

**Fix**: The run scripts already pass `--no-sandbox`. If running manually:

```bash
electron . --no-sandbox
```

Or system-wide:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

### Vite Dev Server Port Conflict

**Error**: `Port 51187 is already in use`

**Fix**: Kill the existing process or change the port in `vite.config.ts` and `package.json` (dev:electron script).

```bash
lsof -i :51187 | grep LISTEN
kill <PID>
```

### rclone Not Found

**Error**: Preflight check fails with "rclone not detected"

**Fix**: Install rclone:

```bash
# Linux
sudo apt install rclone
# or
curl https://rclone.org/install.sh | sudo bash

# macOS
brew install rclone
```

### rsync Not Found (Windows)

**Error**: rsync unavailable on Windows

**Fix**: rsync requires WSL or Cygwin on Windows. Install WSL:

```powershell
wsl --install
```

Then install rsync inside WSL: `sudo apt install rsync`

### Electron Transparent Window Not Working (Linux)

**Error**: Window background appears opaque/black instead of transparent

**Fix**: The app sets `enable-transparent-visuals` and `disable-gpu-compositing` flags automatically. If still broken, check your compositor:

- GNOME: Ensure Mutter compositor is running
- KDE: Ensure desktop effects are enabled

### node-pty Build Failures

**Error**: `node-pty` fails during `npm install`

**Fix**: Install build tools:

```bash
# Ubuntu/Debian
sudo apt install build-essential python3

# macOS
xcode-select --install
```

Then rebuild:

```bash
npm rebuild node-pty
```

### Sync Process Hangs After Pause

**Error**: Process doesn't resume after pause/resume cycle

**Fix**: The app uses SIGSTOP/SIGCONT for pause/resume. Some system configurations block these signals. Cancel the sync and restart it.

## Debugging

### Enable Verbose Logging

Run the app with dev tools:

```bash
npm run dev
```

Open DevTools: `Ctrl+Shift+I` (Linux/Windows) or `Cmd+Option+I` (macOS)

### Check Sync Command Output

The app logs all spawn commands and stdout/stderr to the console. Check the terminal where you launched the app for raw output from rclone/rsync.

### Reset Application State

Delete the electron-store config:

```bash
# Linux
rm ~/.config/unified-sync/config.json

# macOS
rm ~/Library/Application\ Support/unified-sync/config.json
```
