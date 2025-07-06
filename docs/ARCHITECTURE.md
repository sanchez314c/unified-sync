# Architecture

## System Overview

UnifiedSync is an Electron desktop application with a two-process architecture. The main process handles system operations (file dialogs, sync process management, preflight checks), while the renderer process provides the React UI. Communication between them flows through a typed IPC bridge.

```
+--------------------------------------------------+
|                  Electron Shell                    |
|                                                    |
|  +-------------------+    +--------------------+  |
|  |   Main Process     |    |  Renderer Process  |  |
|  |                     |    |                    |  |
|  |  UnifiedSync class  |<-->|  React App (Vite)  |  |
|  |   - Window mgmt     |IPC |   - App.tsx        |  |
|  |   - IPC handlers    |    |   - Components     |  |
|  |   - Process spawn   |    |   - State mgmt     |  |
|  |   - Preflight checks|    |   - Progress UI    |  |
|  +-------------------+    +--------------------+  |
|            |                                       |
|            | child_process.spawn()                 |
|            v                                       |
|  +-------------------+                             |
|  |  rclone / rsync    |                            |
|  |  (system CLI)      |                            |
|  +-------------------+                             |
+--------------------------------------------------+
```

## Component Relationships

### Main Process (`electron/main.ts`)

The `UnifiedSync` class encapsulates the entire main process:

- **Window Management**: Creates a frameless, transparent `BrowserWindow` with custom controls
- **IPC Handler Registration**: Sets up all `ipcMain.handle()` endpoints in `setupIPC()`
- **Sync Process Lifecycle**: Spawns rclone/rsync as child processes, streams stdout/stderr to the renderer
- **Process Signals**: Supports SIGSTOP (pause), SIGCONT (resume), SIGTERM (cancel)

### Preload Bridge (`electron/preload.ts`)

The security boundary. Exposes a strictly typed `ElectronAPI` object to the renderer via `contextBridge.exposeInMainWorld()`. No renderer code can access Node.js APIs directly.

### Renderer (`src/`)

React application with these components:

```
App.tsx (root state: paths, options, progress, preflight results)
  |
  +-- Header.tsx (status display: syncing/paused/ready)
  +-- ToolSelector.tsx (rclone vs rsync toggle)
  +-- PathSelector.tsx (source/destination folder pickers with drag-drop)
  +-- OptionsPanel.tsx (tabbed config: basic/performance/filters)
  +-- PreflightPanel.tsx (5-point safety check results)
  +-- ProgressPanel.tsx (progress bar, stats grid, file tracker)
  +-- StatusBar.tsx (bottom bar with paths and tool info)
```

### Utility Layer (`src/utils/`)

Shared between main and renderer (compiled for both via `tsconfig.electron.json`):

- **commandBuilder.ts**: Converts `SyncOptions` into a command array. Separate builders for rclone (`rclone copy ...`) and rsync (`rsync -a ...`)
- **progressParser.ts**: Regex-based parser that extracts percentage, bytes, speed, ETA, file counts, and errors from CLI output
- **preflightChecks.ts**: Runs 5 checks: tool installed, source readable, destination accessible, write permissions, sufficient disk space

## Data Flow

### Sync Operation Lifecycle

```
1. User selects source + destination
     |
2. PreflightChecks run automatically (useEffect on path change)
     |
3. Results displayed in PreflightPanel
     |
4. User clicks "Start Sync"
     |
5. App.tsx calls window.electronAPI.startSync({source, dest, options})
     |
6. preload.ts -> ipcRenderer.invoke('sync:start', params)
     |
7. main.ts builds command via commandBuilder.ts
     |
8. main.ts spawns child process (rclone or rsync)
     |
9. stdout/stderr data events -> progressParser.ts -> SyncProgress object
     |
10. mainWindow.webContents.send('sync:progress', progress)
      |
11. preload.ts -> onSyncProgress callback -> React state update
      |
12. ProgressPanel re-renders with new stats
      |
13. On process exit: type set to 'complete', 'error', or 'cancelled'
```

## Key Design Decisions

1. **spawn() over exec()**: Sync commands use `spawn()` to avoid shell injection. Arguments are passed as an array, not a string.

2. **Typed IPC contract**: The `ElectronAPI` interface in `src/types/index.ts` defines every method available to the renderer. Both preload and main must satisfy this contract.

3. **No backdrop-filter**: The glass effect uses `rgba()` backgrounds and layered shadows instead of `backdrop-filter`, which has poor cross-platform support in Electron.

4. **Frameless window**: Custom title bar with CSS drag regions. Window controls are HTML buttons wired through IPC, not native controls.

5. **Dual output parsing**: rclone sends progress to stderr; rsync sends it to stdout. Both streams are parsed with tool-specific regex patterns.
