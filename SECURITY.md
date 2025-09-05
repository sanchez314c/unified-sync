# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |

Only the latest release receives security updates.

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Report them privately through GitHub Security Advisories:
[https://github.com/sanchez314c/unified-sync/security/advisories/new](https://github.com/sanchez314c/unified-sync/security/advisories/new)

Include:

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix if you have one

You will receive an acknowledgment within 48 hours. Once verified and fixed, a security advisory will be published.

## Known Security Boundaries

### Electron Architecture

UnifiedSync follows Electron security best practices:

- `contextIsolation: true` — renderer process cannot access Node.js APIs directly
- `nodeIntegration: false` — no raw Node.js in the renderer
- `sandbox: false` — required for contextBridge to function on some Linux distributions
- All renderer-to-main communication goes through `electron/preload.ts` via `contextBridge`

### Shell Command Execution

The preflight checks module (`src/utils/preflightChecks.ts`) runs system commands to verify source/destination paths. User-provided paths are passed to these commands. **Known issue (C-1 in AUDIT_REPORT):** some paths use `exec()` instead of `execFile()`, which could allow shell injection via crafted directory names containing shell metacharacters. A fix using `execFile()` is pending.

Mitigation: do not sync source/destination paths containing backticks, `$(...)`, or other shell expansion characters until this is patched.

### Sync Command Execution

Sync commands are built by `src/utils/commandBuilder.ts` and executed via `child_process.spawn()` (not `exec()`), which does not invoke a shell. This means file paths containing spaces and special characters are handled safely for the actual sync operations.

### Launch Scripts

The Linux launch script (`run-source-linux.sh`) previously contained a hardcoded system password. This has been documented as a critical issue. Do not commit credentials or passwords to any script in this repository.

### No Network Server

UnifiedSync does not run any HTTP server, WebSocket server, or network listener. The application only communicates locally via IPC between Electron processes.

## Dependency Security

Run `npm audit` to check for known vulnerabilities in dependencies. The known outdated dependency is Electron 25 (current stable is 33+); upgrading is tracked in `docs/TODO.md`.

## Security Best Practices for Users

- Download releases only from the official GitHub Releases page
- Run with your normal user account — root/sudo is not required
- The application only reads from source paths and writes to destination paths you explicitly select
- No data is transmitted externally; all operations are local
