# API Reference

## IPC Channels

All communication between the renderer and main process uses Electron's IPC mechanism, exposed through the `ElectronAPI` interface defined in `src/types/index.ts`.

### Request/Response Channels (invoke/handle)

#### `dialog:openDirectory`

Opens the native OS folder picker dialog.

- **Direction**: renderer -> main
- **Parameters**: none
- **Returns**: `string | null` (selected path, or null if cancelled)

#### `sync:checkTool`

Checks if a sync tool is installed on the system.

- **Direction**: renderer -> main
- **Parameters**: `tool: SyncTool` (`'rclone'` or `'rsync'`)
- **Returns**: `boolean`

#### `sync:preflight`

Runs all preflight safety checks before starting a sync.

- **Direction**: renderer -> main
- **Parameters**: `{ source: string, destination: string, tool: SyncTool }`
- **Returns**: `PreflightCheck[]`

Checks performed (in order):

1. Tool installed (checks `which <tool>` and version)
2. Source readable (fs.access with R_OK, attempts readdir)
3. Destination accessible (checks mount point, detects stale mounts)
4. Write permissions (creates and removes a test file)
5. Sufficient space (compares source size vs destination free space with 10% margin)

#### `sync:start`

Starts a sync operation.

- **Direction**: renderer -> main
- **Parameters**: `SyncParams { source: string, destination: string, options: SyncOptions }`
- **Returns**: `void` (progress updates come through `sync:progress` event)

#### `sync:pause`

Pauses a running sync (sends SIGSTOP to child process).

- **Direction**: renderer -> main
- **Returns**: `void`

#### `sync:resume`

Resumes a paused sync (sends SIGCONT to child process).

- **Direction**: renderer -> main
- **Returns**: `void`

#### `sync:cancel`

Cancels a running sync (resumes if paused, then sends SIGTERM).

- **Direction**: renderer -> main
- **Returns**: `void`

#### `minimize-window` / `maximize-window` / `close-window`

Window control operations for the frameless window.

- **Direction**: renderer -> main
- **Returns**: `void`

### Event Channels (send/on)

#### `sync:progress`

Streams progress updates during a sync operation.

- **Direction**: main -> renderer
- **Payload**: `SyncProgress`

## Type Definitions

### SyncTool

```typescript
type SyncTool = "rclone" | "rsync";
```

### SyncOptions

```typescript
interface SyncOptions {
  tool: SyncTool;
  progress: boolean; // --progress
  verbose: boolean; // --verbose / -v
  dryRun: boolean; // --dry-run / -n

  // rclone-specific
  transfers?: number; // --transfers (default 4)
  checkers?: number; // --checkers (default 8)
  bufferSize?: string; // --buffer-size (default 16M)
  timeout?: string; // --timeout (default 5m)
  stats?: boolean; // --stats
  statsOneLine?: boolean; // --stats-one-line
  update?: boolean; // --update
  quiet?: boolean; // --quiet

  // rsync-specific
  archive?: boolean; // -a
  humanReadable?: boolean; // -h
  compress?: boolean; // -z
  compressLevel?: number; // --compress-level (1-9)
  bwlimit?: string; // --bwlimit
  delete?: boolean; // --delete
  deleteExcluded?: boolean; // --delete-excluded
  itemizeChanges?: boolean; // -i
  wholeFile?: boolean; // -W
  oneFileSystem?: boolean; // -x

  // Filter options (common)
  exclude?: string[];
  include?: string[];
  maxSize?: string;
  minSize?: string;
}
```

### SyncProgress

```typescript
interface SyncProgress {
  type: "progress" | "file" | "complete" | "error" | "cancelled";
  percentage: number;
  bytesTransferred: number;
  totalBytes: number;
  filesTransferred: number;
  totalFiles: number;
  currentFile?: string;
  speed: number; // bytes per second
  eta?: number; // seconds remaining
  errors: number;
}
```

### PreflightCheck

```typescript
interface PreflightCheck {
  name: string;
  status: "passed" | "failed" | "warning";
  message: string;
  severity: "info" | "warning" | "error" | "critical";
}
```

### SyncParams

```typescript
interface SyncParams {
  source: string;
  destination: string;
  options: SyncOptions;
}
```

## Utility Functions

### commandBuilder.ts

#### `buildCommand(source, destination, options): string[]`

Returns the full command as an array (first element is the binary, rest are args). Used by the main process to spawn the sync tool.

#### `getCommandString(source, destination, options): string`

Returns the command as a human-readable string (space-joined).

### progressParser.ts

#### `parseProgress(tool, output, current): SyncProgress`

Parses a chunk of CLI output and returns an updated progress object. Dispatches to tool-specific parsers internally.

#### `formatBytes(bytes): string`

Formats a byte count to human-readable (e.g., `1.5 GB`).

#### `formatSpeed(bytesPerSec): string`

Formats speed (e.g., `123.4 MB/s`).

#### `formatTime(seconds): string`

Formats time remaining (e.g., `2m 30s`, `1h 5m`).

#### `getInitialProgress(): SyncProgress`

Returns a zeroed-out progress object for initializing state.
