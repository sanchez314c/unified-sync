import { SyncTool, SyncProgress } from "../types";

/**
 * Parse CLI output to extract progress information
 */
export function parseProgress(tool: SyncTool, output: string, current: SyncProgress): SyncProgress {
  const progress = { ...current };

  if (tool === "rclone") {
    return parseRcloneProgress(output, progress);
  } else {
    return parseRsyncProgress(output, progress);
  }
}

/**
 * Parse rclone output for progress information
 * Example outputs:
 * - "Transferred:   1.552 GiB / 30.219 GiB, 5%, 123 MB/s, ETA 2m30s"
 * - "Transferred:       805 / 10817, 7%"
 * - "Copying: /path/to/file.txt"
 * - "Errors: 2"
 */
function parseRcloneProgress(output: string, progress: SyncProgress): SyncProgress {
  // Size progress: "Transferred: 1.552 GiB / 30.219 GiB, 5%"
  const sizeMatch = output.match(/Transferred:\s+([\d.]+\s*\w+)\s*\/\s*([\d.]+\s*\w+),\s*(\d+)%/);
  if (sizeMatch) {
    progress.bytesTransferred = parseSize(sizeMatch[1]);
    progress.totalBytes = parseSize(sizeMatch[2]);
    progress.percentage = parseInt(sizeMatch[3], 10);
  }

  // File count: "Transferred: 805 / 10817"
  const fileMatch = output.match(/Transferred:\s+(\d+)\s*\/\s*(\d+)/);
  if (fileMatch && !output.includes("GiB") && !output.includes("MiB") && !output.includes("KiB")) {
    progress.filesTransferred = parseInt(fileMatch[1], 10);
    progress.totalFiles = parseInt(fileMatch[2], 10);
  }

  // Speed: "123.45 MB/s" or "1.2 GiB/s"
  const speedMatch = output.match(/(\d+\.?\d*)\s*(B|KB|KiB|MB|MiB|GB|GiB)\/s/i);
  if (speedMatch) {
    progress.speed = parseSpeed(speedMatch[0]);
  }

  // ETA: "ETA 2m30s" or "ETA 1h5m"
  const etaMatch = output.match(/ETA\s+([\dhms]+)/i);
  if (etaMatch) {
    progress.eta = parseEta(etaMatch[1]);
  }

  // Errors: "Errors: 2"
  const errorMatch = output.match(/Errors:\s+(\d+)/);
  if (errorMatch) {
    progress.errors = parseInt(errorMatch[1], 10);
  }

  // Current file from verbose output
  const fileNameMatch = output.match(/Copying:\s*(.+)/);
  if (fileNameMatch) {
    progress.currentFile = fileNameMatch[1].trim();
  }

  return progress;
}

/**
 * Parse rsync output for progress information
 * Example outputs:
 * - "1,234,567,890  52%  123.45MB/s    0:00:42"
 * - "xfr#5, to-chk=100/1000"
 * - "filename.txt"
 */
function parseRsyncProgress(output: string, progress: SyncProgress): SyncProgress {
  // Progress line: "1,234,567,890  52%  123.45MB/s    0:00:42"
  const progressMatch = output.match(/(\d[\d,]*)\s+(\d+)%\s+([\d.]+\s*\w+\/s)\s+([\d:]+)/);
  if (progressMatch) {
    progress.bytesTransferred = parseInt(progressMatch[1].replace(/,/g, ""), 10);
    progress.percentage = parseInt(progressMatch[2], 10);
    progress.speed = parseSpeed(progressMatch[3]);
    progress.eta = parseTimeString(progressMatch[4]);

    // Calculate total from percentage
    if (progress.percentage > 0) {
      progress.totalBytes = Math.round(progress.bytesTransferred / (progress.percentage / 100));
    }
  }

  // File count from xfr#
  const xfrMatch = output.match(/xfr#(\d+)/);
  if (xfrMatch) {
    progress.filesTransferred = parseInt(xfrMatch[1], 10);
  }

  // Total files from to-chk
  const toChkMatch = output.match(/to-chk=(\d+)\/(\d+)/);
  if (toChkMatch) {
    const remaining = parseInt(toChkMatch[1], 10);
    const total = parseInt(toChkMatch[2], 10);
    progress.totalFiles = total;
    progress.filesTransferred = total - remaining;
  }

  // Current file (lines that look like file paths, not progress lines)
  const lines = output.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    // File name if it doesn't contain % and doesn't start with common rsync prefixes
    if (
      trimmed &&
      !trimmed.includes("%") &&
      !trimmed.startsWith("sent ") &&
      !trimmed.startsWith("total ") &&
      !trimmed.startsWith("sending ") &&
      !trimmed.match(/^\d[\d,]*\s+\d+%/) &&
      trimmed.length < 256
    ) {
      progress.currentFile = trimmed;
    }
  }

  return progress;
}

/**
 * Parse size string to bytes
 * Examples: "1.552 GiB", "123MB", "1024 KB"
 */
function parseSize(sizeStr: string): number {
  const match = sizeStr.match(/([\d.]+)\s*(B|KB|KiB|MB|MiB|GB|GiB|TB|TiB)?/i);
  if (!match) return 0;

  const value = parseFloat(match[1]);
  const unit = (match[2] || "B").toUpperCase().replace("I", "");

  const multipliers: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 ** 2,
    GB: 1024 ** 3,
    TB: 1024 ** 4,
  };

  return Math.round(value * (multipliers[unit] || 1));
}

/**
 * Parse speed string to bytes per second
 * Examples: "123.45 MB/s", "1.2GiB/s"
 */
function parseSpeed(speedStr: string): number {
  return parseSize(speedStr.replace("/s", ""));
}

/**
 * Parse ETA string to seconds
 * Examples: "2m30s", "1h5m", "45s"
 */
function parseEta(etaStr: string): number {
  let seconds = 0;

  const hours = etaStr.match(/(\d+)h/);
  const mins = etaStr.match(/(\d+)m/);
  const secs = etaStr.match(/(\d+)s/);

  if (hours) seconds += parseInt(hours[1], 10) * 3600;
  if (mins) seconds += parseInt(mins[1], 10) * 60;
  if (secs) seconds += parseInt(secs[1], 10);

  return seconds;
}

/**
 * Parse time string to seconds
 * Examples: "0:05:42", "1:23:45", "00:30"
 */
function parseTimeString(timeStr: string): number {
  const parts = timeStr.split(":").map((p) => parseInt(p, 10));

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }

  return 0;
}

/**
 * Format bytes to human readable string
 */
export function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let value = bytes;

  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }

  return `${value.toFixed(1)} ${units[i]}`;
}

/**
 * Format speed to human readable string
 */
export function formatSpeed(bytesPerSec: number): string {
  return `${formatBytes(bytesPerSec)}/s`;
}

/**
 * Format seconds to human readable time
 */
export function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  }
}

/**
 * Get initial progress state
 */
export function getInitialProgress(): SyncProgress {
  return {
    type: "progress",
    percentage: 0,
    bytesTransferred: 0,
    totalBytes: 0,
    filesTransferred: 0,
    totalFiles: 0,
    speed: 0,
    errors: 0,
  };
}
