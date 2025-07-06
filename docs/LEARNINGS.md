# Learnings

## Electron on Linux

### Transparent Windows Require Compositor Flags

Setting `transparent: true` and `backgroundColor: '#00000000'` isn't enough on Linux. You also need:

```typescript
app.commandLine.appendSwitch("enable-transparent-visuals");
app.commandLine.appendSwitch("disable-gpu-compositing");
```

These must be called BEFORE `app.whenReady()`. Calling them after does nothing.

### The Sandbox Problem

Linux Electron apps frequently crash with `credentials.cc: Permission denied`. Fix options:

- Pass `--no-sandbox` flag to Electron
- Set `kernel.unprivileged_userns_clone=1` system-wide
- The run scripts handle this automatically

### experimentalFeatures Breaks contextBridge

Setting `webPreferences.experimentalFeatures: true` silently breaks `contextBridge.exposeInMainWorld()` on Linux. IPC calls return undefined with no error. Never enable this flag.

## rclone vs rsync Progress Parsing

### rclone Sends Progress to stderr

rclone writes transfer progress to stderr, not stdout. Both streams need to be captured and parsed. The `progressParser.ts` handles both identically.

### rsync Progress Format Varies by Version

rsync 3.x uses `--info=progress2` for whole-transfer progress. Older versions only support per-file progress with `--progress`. The command builder detects this.

## Process Control with Signals

### SIGSTOP/SIGCONT for Pause/Resume

Using `process.kill('SIGSTOP')` and `process.kill('SIGCONT')` provides true OS-level pause/resume. But SIGTERM won't work on a stopped process. Always send SIGCONT before SIGTERM when cancelling a paused sync.

### Spawned Process Cleanup on Exit

If the Electron app closes while a sync is running, the spawned rclone/rsync process keeps running as an orphan. The `window-all-closed` handler explicitly kills the child process.

## Vite + Electron Dev Workflow

### wait-on Prevents Race Conditions

The dev script uses `wait-on http://localhost:51187` before launching Electron. Without this, Electron tries to load the dev server before Vite is ready, showing a blank page.

### concurrently Manages Both Processes

Using `concurrently` to run Vite and Electron in parallel. Both processes share the same terminal output with color-coded prefixes for debugging.
