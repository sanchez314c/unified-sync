# FAQ

## General

**What does UnifiedSync do?**

It's a desktop GUI for rclone and rsync. Instead of remembering command-line flags, you pick folders, check boxes, and click "Start Sync." It shows real-time progress with speed, ETA, file counts, and error tracking.

**Do I need both rclone and rsync installed?**

No. You need at least one. The app detects which tools are available and disables the other in the tool selector. If neither is installed, you can't start a sync.

**Is this a cloud sync app?**

It can be, if you use rclone. rclone supports cloud storage backends (S3, Google Drive, Dropbox, etc.). rsync is for local and network (SSH) sync. UnifiedSync wraps both.

## Setup

**Why does the app require `--no-sandbox` on Linux?**

Electron uses Chromium's sandbox, which needs `kernel.unprivileged_userns_clone=1` on some Linux distributions. The run scripts handle this automatically. If you're using the AppImage, pass `--no-sandbox` as a flag.

**What port does the dev server use?**

Port 51187 for Vite, 54133 for Electron debug, 57928 for Electron inspect. These are set in `package.json` and `vite.config.ts`.

**The app won't start in development. What do I check?**

1. Make sure port 51187 isn't already in use: `lsof -i :51187`
2. Run `npm install` to make sure dependencies are up to date
3. Check that `node_modules` exists
4. Try the platform script (`./run-source-linux.sh`) which handles port cleanup

## Usage

**What's the difference between "Start Sync" and "Start Dry Run"?**

Dry run shows what would be transferred without actually copying anything. Check the "Dry Run" option to enable it. The button text changes to "Start Dry Run" as a visual reminder.

**Can I pause and resume a sync?**

Yes. The pause button sends SIGSTOP to the sync process, and resume sends SIGCONT. This works on Linux and macOS. Windows does not support SIGSTOP.

**What do the preflight checks verify?**

Five things: (1) the sync tool is installed, (2) the source path exists and is readable, (3) the destination is mounted and accessible (detects stale mounts), (4) you have write permissions on the destination, and (5) there's enough disk space (with a 10% safety margin).

**Can I sync to a remote server?**

With rsync, yes. Type or paste the remote path in SSH format (e.g., `user@host:/path`). Note that the preflight checks may not work correctly for remote paths since they use local filesystem checks.

With rclone, you need to configure the remote first using `rclone config` in the terminal, then use the remote name as the path.

## Troubleshooting

**The progress bar isn't updating.**

This usually means the CLI output format doesn't match the expected patterns. Check the terminal output (where `npm run dev` is running) for `stdout:` and `stderr:` lines. If the format looks different from what `progressParser.ts` expects, the regex needs updating.

**Preflight checks show "Cannot read source" but the folder exists.**

Check file permissions. The app runs as your user, not root. If the folder is owned by another user, you'll need to fix permissions or run the sync manually with sudo.

**The window is invisible / shows as a black rectangle.**

This happens when the transparent visual flags aren't applied. Make sure you're using the run script or that `--no-sandbox` and the Chromium flags are being set. On some Linux desktops (especially Wayland), transparent windows may not work properly.
