import { execFile } from "child_process";
import { promisify } from "util";
import * as fs from "fs";
import * as path from "path";
import { SyncTool, PreflightCheck } from "../types";
import { formatBytes } from "./progressParser";

const execFileAsync = promisify(execFile);

/**
 * Run all pre-flight checks before starting a sync operation
 */
export async function runPreflightChecks(
  source: string,
  destination: string,
  tool: SyncTool,
): Promise<PreflightCheck[]> {
  const checks: PreflightCheck[] = [];

  // Check 1: Tool installed
  checks.push(await checkToolInstalled(tool));

  // Check 2: Source exists and readable
  checks.push(await checkSourceReadable(source));

  // Check 3: Destination accessible
  checks.push(await checkDestinationAccessible(destination));

  // Check 4: Write permissions
  checks.push(await checkWritePermissions(destination));

  // Check 5: Sufficient space
  checks.push(await checkSufficientSpace(source, destination));

  return checks;
}

// Explicit allowlist of tools this app is permitted to invoke.
// Enforced here in addition to the IPC handler so this module stays safe
// even if called from a non-IPC code path in the future.
const ALLOWED_TOOLS: ReadonlySet<string> = new Set(["rclone", "rsync"]);

/**
 * Check if the sync tool is installed.
 * Uses execFile() to avoid shell injection. Tool is validated against an explicit
 * allowlist — TypeScript union types are not enforced at the IPC boundary, so a
 * runtime guard is required to prevent arbitrary binary execution.
 */
async function checkToolInstalled(tool: SyncTool): Promise<PreflightCheck> {
  // Allowlist check: reject anything not in the known-safe set
  if (!ALLOWED_TOOLS.has(tool)) {
    return {
      name: "Tool check",
      status: "failed",
      message: `Unknown tool: ${tool}`,
      severity: "critical",
    };
  }

  try {
    const { stdout } = await execFileAsync("which", [tool]);
    if (stdout.trim()) {
      // Use the known-safe tool name directly, not the user-provided string,
      // to ensure no path traversal or injection via tool variable.
      const safeTool = tool === "rclone" ? "rclone" : "rsync";
      const { stdout: versionOut } = await execFileAsync(safeTool, ["--version"]);
      // Take only the first line of version output
      const firstLine = versionOut.split("\n")[0].trim();
      return {
        name: `${tool} installed`,
        status: "passed",
        message: firstLine || `${tool} is available`,
        severity: "info",
      };
    }
    throw new Error("Not found");
  } catch {
    return {
      name: `${tool} installed`,
      status: "failed",
      message: `${tool} is not installed. Install with: sudo apt install ${tool}`,
      severity: "critical",
    };
  }
}

/**
 * Check if the source path exists and is readable
 */
async function checkSourceReadable(source: string): Promise<PreflightCheck> {
  try {
    await fs.promises.access(source, fs.constants.R_OK);
    const stats = await fs.promises.stat(source);

    if (stats.isDirectory()) {
      // Try to list directory contents
      await fs.promises.readdir(source);
    }

    return {
      name: "Source readable",
      status: "passed",
      message: `Source path is accessible`,
      severity: "info",
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      name: "Source readable",
      status: "failed",
      message: `Cannot read source: ${message}`,
      severity: "critical",
    };
  }
}

/**
 * Check if the destination is accessible (mounted and reachable)
 * Uses execFile() with explicit args to prevent shell injection via path names.
 */
async function checkDestinationAccessible(destination: string): Promise<PreflightCheck> {
  try {
    // Check if destination exists
    const exists = await fs.promises
      .access(destination)
      .then(() => true)
      .catch(() => false);

    if (!exists) {
      // Check if parent directory exists (we might create the destination)
      const parent = path.dirname(destination);
      await fs.promises.access(parent);
      return {
        name: "Destination accessible",
        status: "passed",
        message: "Destination will be created in accessible directory",
        severity: "info",
      };
    }

    // Verify not a stale mount by checking df output
    try {
      const { stdout } = await execFileAsync("df", [destination]);
      if (stdout.includes("Transport endpoint") || stdout.includes("Stale")) {
        throw new Error("Stale mount point");
      }
    } catch (dfError: unknown) {
      const dfMessage = dfError instanceof Error ? dfError.message : String(dfError);
      if (dfMessage.includes("Stale") || dfMessage.includes("Transport")) {
        return {
          name: "Destination accessible",
          status: "failed",
          message: "Destination mount point is stale",
          severity: "critical",
        };
      }
    }

    return {
      name: "Destination accessible",
      status: "passed",
      message: "Destination is mounted and accessible",
      severity: "info",
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      name: "Destination accessible",
      status: "failed",
      message: `Destination not accessible: ${message}`,
      severity: "critical",
    };
  }
}

/**
 * Check if we have write permissions on the destination
 */
async function checkWritePermissions(destination: string): Promise<PreflightCheck> {
  // Find the deepest existing directory
  let checkPath = destination;
  while (checkPath && checkPath !== "/") {
    try {
      await fs.promises.access(checkPath);
      break;
    } catch {
      checkPath = path.dirname(checkPath);
    }
  }

  const testFile = path.join(checkPath, `.unified-sync-test-${Date.now()}`);

  try {
    await fs.promises.writeFile(testFile, "test");
    await fs.promises.unlink(testFile);

    return {
      name: "Write permissions",
      status: "passed",
      message: "Write access confirmed",
      severity: "info",
    };
  } catch (error: unknown) {
    const code = (error as NodeJS.ErrnoException).code;
    const message = error instanceof Error ? error.message : String(error);
    if (code === "EACCES" || code === "EPERM") {
      return {
        name: "Write permissions",
        status: "failed",
        message: "No write permission. May need sudo or different user.",
        severity: "error",
      };
    }
    if (code === "EROFS") {
      return {
        name: "Write permissions",
        status: "failed",
        message: "Destination is read-only filesystem",
        severity: "error",
      };
    }
    return {
      name: "Write permissions",
      status: "warning",
      message: `Could not verify write access: ${message}`,
      severity: "warning",
    };
  }
}

/**
 * Check if there's sufficient space on the destination
 * Uses execFile() with explicit args to prevent shell injection via path names.
 */
async function checkSufficientSpace(source: string, destination: string): Promise<PreflightCheck> {
  try {
    // Get source size using execFile (no shell)
    const { stdout: duOutput } = await execFileAsync("du", ["-sb", source]);
    const sourceSize = parseInt(duOutput.split("\t")[0].trim(), 10) || 0;

    if (sourceSize === 0) {
      return {
        name: "Sufficient space",
        status: "warning",
        message: "Could not determine source size",
        severity: "warning",
      };
    }

    // Find the mount point for destination
    let checkPath = destination;
    while (checkPath && checkPath !== "/") {
      try {
        await fs.promises.access(checkPath);
        break;
      } catch {
        checkPath = path.dirname(checkPath);
      }
    }

    // Get destination free space using execFile (no shell)
    const { stdout: dfOutput } = await execFileAsync("df", ["-B1", checkPath]);
    const dfLines = dfOutput.trim().split("\n");
    const lastLine = dfLines[dfLines.length - 1];
    const parts = lastLine.trim().split(/\s+/);
    const availableSpace = parseInt(parts[3], 10) || 0;

    const requiredWithMargin = sourceSize * 1.1; // 10% safety margin

    if (availableSpace < requiredWithMargin) {
      return {
        name: "Sufficient space",
        status: "warning",
        message: `May not have enough space. Need ~${formatBytes(requiredWithMargin)}, have ${formatBytes(availableSpace)}`,
        severity: "warning",
      };
    }

    return {
      name: "Sufficient space",
      status: "passed",
      message: `${formatBytes(availableSpace)} available (need ~${formatBytes(sourceSize)})`,
      severity: "info",
    };
  } catch {
    return {
      name: "Sufficient space",
      status: "warning",
      message: "Could not verify available space",
      severity: "warning",
    };
  }
}
