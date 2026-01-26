import { SyncOptions } from "../types";

/**
 * Build the command array for rclone or rsync based on options
 */
export function buildCommand(source: string, destination: string, options: SyncOptions): string[] {
  if (options.tool === "rclone") {
    return buildRcloneCommand(source, destination, options);
  } else {
    return buildRsyncCommand(source, destination, options);
  }
}

/**
 * Build rclone command with all specified options
 */
function buildRcloneCommand(source: string, dest: string, options: SyncOptions): string[] {
  const cmd: string[] = ["rclone", "copy"];

  // Boolean flags
  if (options.progress) cmd.push("--progress");
  if (options.stats) cmd.push("--stats", "1s");
  if (options.statsOneLine) cmd.push("--stats-one-line");
  if (options.dryRun) cmd.push("--dry-run");
  if (options.verbose) cmd.push("--verbose");
  if (options.quiet) cmd.push("--quiet");
  if (options.update) cmd.push("--update");

  // Value flags (only add if specified)
  if (options.transfers !== undefined) {
    cmd.push("--transfers", String(options.transfers));
  }
  if (options.checkers !== undefined) {
    cmd.push("--checkers", String(options.checkers));
  }
  if (options.bufferSize) {
    cmd.push("--buffer-size", options.bufferSize);
  }
  if (options.timeout) {
    cmd.push("--timeout", options.timeout);
  }

  // Filter flags
  if (options.exclude && options.exclude.length > 0) {
    options.exclude.forEach((pattern) => {
      if (pattern.trim()) {
        cmd.push("--exclude", pattern.trim());
      }
    });
  }
  if (options.include && options.include.length > 0) {
    options.include.forEach((pattern) => {
      if (pattern.trim()) {
        cmd.push("--include", pattern.trim());
      }
    });
  }
  if (options.maxSize) {
    cmd.push("--max-size", options.maxSize);
  }
  if (options.minSize) {
    cmd.push("--min-size", options.minSize);
  }

  // Source and destination (always last)
  cmd.push(source, dest);

  return cmd;
}

/**
 * Build rsync command with all specified options
 */
function buildRsyncCommand(source: string, dest: string, options: SyncOptions): string[] {
  const cmd: string[] = ["rsync"];

  // Boolean flags
  if (options.archive) cmd.push("-a");
  if (options.verbose) cmd.push("-v");
  if (options.humanReadable) cmd.push("-h");
  if (options.progress) cmd.push("--progress");
  if (options.dryRun) cmd.push("-n");
  if (options.compress) cmd.push("-z");
  if (options.itemizeChanges) cmd.push("-i");
  if (options.wholeFile) cmd.push("-W");
  if (options.oneFileSystem) cmd.push("-x");
  if (options.delete) cmd.push("--delete");
  if (options.deleteExcluded) cmd.push("--delete-excluded");

  // Value flags
  if (options.compress && options.compressLevel !== undefined) {
    cmd.push(`--compress-level=${options.compressLevel}`);
  }
  if (options.bwlimit) {
    cmd.push(`--bwlimit=${options.bwlimit}`);
  }

  // Filter flags -- includes must come before excludes for rsync rule ordering
  if (options.include && options.include.length > 0) {
    options.include.forEach((pattern) => {
      if (pattern.trim()) {
        cmd.push(`--include=${pattern.trim()}`);
      }
    });
  }
  if (options.exclude && options.exclude.length > 0) {
    options.exclude.forEach((pattern) => {
      if (pattern.trim()) {
        cmd.push(`--exclude=${pattern.trim()}`);
      }
    });
  }

  // Size filter flags
  if (options.maxSize) {
    cmd.push(`--max-size=${options.maxSize}`);
  }
  if (options.minSize) {
    cmd.push(`--min-size=${options.minSize}`);
  }

  // Ensure trailing slash for source directories (rsync convention)
  let srcPath = source;
  if (!srcPath.endsWith("/")) {
    srcPath += "/";
  }

  // Source and destination (always last)
  cmd.push(srcPath, dest);

  return cmd;
}

/**
 * Get a human-readable representation of the command
 */
export function getCommandString(
  source: string,
  destination: string,
  options: SyncOptions,
): string {
  return buildCommand(source, destination, options).join(" ");
}
