# AUDIT REPORT — unified-sync (Forensic Pass)

**Date**: 2026-05-04  
**Auditor**: Master Control (Step 5 / repopipeline)  
**Mode**: Forensic — full file read, auto-fix applied  

---

## SUMMARY

Previous audit (2026-04-11) marked the repo clean. This forensic pass found **4 real issues**
(2 security, 1 defense-in-depth, 1 code quality) — all auto-fixed.

The previous pass trusted TypeScript types at the IPC boundary, which is incorrect. TypeScript
types are erased at runtime. IPC data arriving in main.ts handlers is untyped `unknown` at the OS
level. All four fixes address this class of bug.

---

## SECURITY FINDINGS & FIXES

### FIXED — CRITICAL: Arbitrary Binary Execution via `sync:checkTool` + `sync:preflight`

**File**: `electron/main.ts` — `sync:checkTool` and `sync:preflight` IPC handlers  
**File**: `src/utils/preflightChecks.ts` — `checkToolInstalled()`  

**Issue**: The `sync:checkTool` handler typed its `tool` param as `SyncTool` but TypeScript
types do not exist at runtime. A compromised or crafted renderer could invoke
`ipcRenderer.invoke("sync:checkTool", "/path/to/malicious-binary")` and the main process
would call `commandExists(tool)` with no validation. Worse, `checkToolInstalled()` in
`preflightChecks.ts` then calls `execFileAsync(tool, ["--version"])` — which **executes
the arbitrary binary**.

This is a privilege escalation: Electron's main process runs with full OS user permissions.
The renderer (sandboxed context) can use this to execute any binary accessible to the user.

**Fix applied**:

1. `electron/main.ts` — `sync:checkTool` handler: changed param type to `unknown`, added
   explicit runtime check `if (tool !== "rclone" && tool !== "rsync") return false`.

2. `electron/main.ts` — `sync:preflight` handler: changed params type to `unknown`, added
   full runtime object shape validation including tool allowlist before delegating to
   `runPreflightChecks`.

3. `electron/main.ts` — `sync:start` handler: added full runtime validation of `rawParams`
   including tool allowlist check before calling `buildCommand`.

4. `src/utils/preflightChecks.ts` — `checkToolInstalled()`: added `ALLOWED_TOOLS` set,
   guards at function entry, and used an explicit safe literal `"rclone" | "rsync"` for
   the `execFileAsync` call rather than passing the `tool` variable.

---

### FIXED — MEDIUM: `removeAllListeners` Exposes Arbitrary Channel Stripping

**File**: `electron/preload.ts`  

**Issue**: `removeAllListeners: (channel: string) => ipcRenderer.removeAllListeners(channel)`
accepts any channel name from the renderer. A renderer could call
`window.electronAPI.removeAllListeners("some-electron-internal-channel")` to strip internal
Electron IPC listeners, potentially causing state corruption or DoS.

**Fix applied**: Added `ALLOWED_CHANNELS` constant `["sync:progress", "sync:preflight-result"]`.
The `removeAllListeners` implementation now validates `channel` is in the allowlist before
calling `ipcRenderer.removeAllListeners`. Non-matching channels are silently ignored.

---

### FIXED — LOW (Defense-in-Depth): Control Characters in String Option Values

**File**: `src/utils/commandBuilder.ts`  

**Issue**: Free-text user options — `bufferSize`, `timeout`, `bwlimit`, `maxSize`, `minSize`,
and all `exclude`/`include` patterns — were passed verbatim as spawn array arguments. While
`spawn()` array args prevent shell injection (no shell expansion), null bytes (`\x00`) and
other control characters can corrupt argument strings in some OS-level argument parsers,
potentially causing truncation or unexpected behavior in rclone/rsync.

This is not a direct injection vector but is a correctness issue.

**Fix applied**: Added `sanitizeValue()` utility function that strips all ASCII control
characters (0x00-0x1f, 0x7f) from string values before they are added to the command array.
Applied to: `bufferSize`, `timeout`, `bwlimit`, `maxSize`, `minSize`, all `exclude` patterns,
all `include` patterns in both `buildRcloneCommand` and `buildRsyncCommand`.

---

## FINDINGS — NO FIX NEEDED

### ACCEPTABLE: `sandbox: false` in WebPreferences

`contextIsolation: true` + `nodeIntegration: false` + explicit contextBridge whitelist provides
adequate security for a local desktop utility. `sandbox: false` is required for transparent
windows on Linux (X11 compositing). This is a known intentional tradeoff documented in both
`CLAUDE.md` and the prior audit. Risk remains LOW.

### ACCEPTABLE: Sync State Stuck if Window Closed During Sync

If the OS closes `mainWindow` while a sync is running, `this.mainWindow?.webContents.send`
in the `close` handler silently no-ops. `isSyncing` in the renderer would be stuck `true`.

However: the `window-all-closed` handler in `main.ts` kills the sync process with SIGTERM
before the app exits, so the child process is always cleaned up. If the user re-opens the
window, the app re-initializes with `syncProcess = null` — the stuck state is ephemeral
and self-resolves. This is a UX nuisance, not a data loss or security issue.

An architectural fix (sync:getStatus query channel) would resolve this fully but requires
renderer changes. Not auto-fixed — requires user authorization.

### ACCEPTABLE: `command-exists` Uses `exec()` Internally

`command-exists@1.2.9` uses `exec('command -v ' + cleanedCommandName)` on Unix. It applies
its own `cleanInput()` sanitizer (strips non-alphanumeric/safe chars via shell quoting).
With the new runtime allowlist in `sync:checkTool` (only "rclone" or "rsync" reach this
code path), this is fully mitigated. No fix needed beyond the IPC guard already applied.

### ACCEPTABLE: Dependency CVEs in Held-Back Packages

Documented in `VERSION_PINS.md`. 12 audit vulnerabilities all in intentionally pinned
packages (Electron 25, electron-builder 24, Vite 4). Attack vectors require network-facing
surface or crafted user content — not present in a local sync utility. Risk: LOW.

---

## IPC CHANNEL AUDIT

| Channel | Direction | Handler Exists | Runtime Validated |
|---------|-----------|---------------|-------------------|
| `dialog:openDirectory` | R→M invoke | Yes | N/A (no user data) |
| `sync:checkTool` | R→M invoke | Yes | **Fixed** |
| `sync:preflight` | R→M invoke | Yes | **Fixed** |
| `sync:start` | R→M invoke | Yes | **Fixed** |
| `sync:pause` | R→M invoke | Yes | N/A (no data) |
| `sync:resume` | R→M invoke | Yes | N/A (no data) |
| `sync:cancel` | R→M invoke | Yes | N/A (no data) |
| `sync:progress` | M→R send | Renderer only | N/A (main→renderer) |
| `sync:preflight-result` | M→R send | Renderer only | Unused in main.ts |
| `minimize-window` | R→M invoke | Yes | N/A (no data) |
| `maximize-window` | R→M invoke | Yes | N/A (no data) |
| `close-window` | R→M invoke | Yes | N/A (no data) |
| `open-external` | R→M invoke | Yes | Protocol allowlist |

**Note**: `sync:preflight-result` is registered in `onPreflightResult()` in preload but never
sent from main.ts — main uses `sync:preflight` as a request-response invoke, not a push channel.
The `onPreflightResult` listener registration in preload is dead code. Not removed (no harm,
architectural cleanup deferred to refactor step).

---

## FILES MODIFIED

| File | Change |
|------|--------|
| `electron/main.ts` | Runtime validation on `sync:checkTool`, `sync:preflight`, `sync:start` |
| `electron/preload.ts` | `removeAllListeners` channel allowlist |
| `src/utils/commandBuilder.ts` | `sanitizeValue()` function + applied to all string option values |
| `src/utils/preflightChecks.ts` | `ALLOWED_TOOLS` set + guard in `checkToolInstalled()` |

---

## STATUS: DONE_WITH_CONCERNS

All auto-fixable security issues resolved. One architectural concern noted (sync state stuck
on window close during sync) — low severity, deferred.
