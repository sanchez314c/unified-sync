import { SyncOptions } from "../types";

/**
 * Sanitize a free-text option value: strip null bytes, newlines, and control
 * characters that could corrupt a spawn argument even without shell expansion.
 * This is a defense-in-depth measure — spawn() array args already prevent shell
 * injection, but null bytes can cause truncation in some OS argument parsers.
 */
function sanitizeValue(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\x00-\x1f\x7f]/g, "");
}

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
    cmd.push("--buffer-size", sanitizeValue(options.bufferSize));
  }
  if (options.timeout) {
    cmd.push("--timeout", sanitizeValue(options.timeout));
  }

  // Filter flags
  if (options.exclude && options.exclude.length > 0) {
    options.exclude.forEach((pattern) => {
      const safe = sanitizeValue(pattern.trim());
      if (safe) {
        cmd.push("--exclude", safe);
      }
    });
  }
  if (options.include && options.include.length > 0) {
    options.include.forEach((pattern) => {
      const safe = sanitizeValue(pattern.trim());
      if (safe) {
        cmd.push("--include", safe);
      }
    });
  }
  if (options.maxSize) {
    cmd.push("--max-size", sanitizeValue(options.maxSize));
  }
  if (options.minSize) {
    cmd.push("--min-size", sanitizeValue(options.minSize));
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
    cmd.push(`--bwlimit=${sanitizeValue(options.bwlimit)}`);
  }

  // Filter flags -- includes must come before excludes for rsync rule ordering
  if (options.include && options.include.length > 0) {
    options.include.forEach((pattern) => {
      const safe = sanitizeValue(pattern.trim());
      if (safe) {
        cmd.push(`--include=${safe}`);
      }
    });
  }
  if (options.exclude && options.exclude.length > 0) {
    options.exclude.forEach((pattern) => {
      const safe = sanitizeValue(pattern.trim());
      if (safe) {
        cmd.push(`--exclude=${safe}`);
      }
    });
  }

  // Size filter flags
  if (options.maxSize) {
    cmd.push(`--max-size=${sanitizeValue(options.maxSize)}`);
  }
  if (options.minSize) {
    cmd.push(`--min-size=${sanitizeValue(options.minSize)}`);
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
