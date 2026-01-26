// Tool selection
export type SyncTool = "rclone" | "rsync";

// Unified sync options
export interface SyncOptions {
  tool: SyncTool;

  // Common flags
  progress: boolean;
  verbose: boolean;
  dryRun: boolean;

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

// Progress tracking (unified from both tools)
export interface SyncProgress {
  type: "progress" | "file" | "complete" | "error" | "cancelled";
  percentage: number;
  bytesTransferred: number;
  totalBytes: number;
  filesTransferred: number;
  totalFiles: number;
  currentFile?: string;
  speed: number; // bytes per second
  eta?: number; // seconds
  errors: number;
}

// Pre-flight check result
export interface PreflightCheck {
  name: string;
  status: "passed" | "failed" | "warning";
  message: string;
  severity: "info" | "warning" | "error" | "critical";
}

// Sync parameters for IPC
export interface SyncParams {
  source: string;
  destination: string;
  options: SyncOptions;
}

// Electron API interface exposed via preload
export interface ElectronAPI {
  selectFolder: () => Promise<string | null>;
  startSync: (params: SyncParams) => Promise<void>;
  cancelSync: () => Promise<void>;
  pauseSync: () => Promise<void>;
  resumeSync: () => Promise<void>;
  onSyncProgress: (callback: (progress: SyncProgress) => void) => () => void;
  onPreflightResult: (callback: (checks: PreflightCheck[]) => void) => () => void;
  checkToolInstalled: (tool: SyncTool) => Promise<boolean>;
  runPreflightChecks: (source: string, dest: string, tool: SyncTool) => Promise<PreflightCheck[]>;
  removeAllListeners: (channel: string) => void;
  // Window controls
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;

  // External URL
  openExternal: (url: string) => Promise<void>;
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
