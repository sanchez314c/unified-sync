# Product Requirements Document

## Product Overview

**UnifiedSync** is a cross-platform desktop GUI that wraps rclone and rsync into a single, modern interface with real-time progress tracking.

## Problem Statement

rclone and rsync are powerful CLI tools but have steep learning curves. Users must memorize flags, manually construct commands, and parse raw terminal output. There's no unified GUI that supports both tools with proper progress visualization.

## Goals

1. Provide a single interface for both rclone and rsync operations
2. Show real-time transfer progress with meaningful statistics
3. Validate prerequisites before starting (preflight checks)
4. Let users preview the exact command before execution
5. Support pause, resume, and cancel for running operations
6. Work on Linux, macOS, and Windows

## Target Users

- System administrators managing file backups
- Developers syncing project directories
- Users who want GUI access to rclone/rsync without memorizing CLI flags

## Core Features

### Tool Selection

- Toggle between rclone and rsync
- Auto-detect which tools are installed
- Show tool-specific options based on selection

### Path Configuration

- Native folder picker dialogs
- Source and destination directory selection
- Path validation before sync

### Preflight Validation

- Check tool installation
- Verify source directory exists
- Verify destination is writable
- Report all issues before sync starts

### Sync Execution

- Real-time stdout/stderr parsing
- Progress percentage, transfer speed, ETA
- Pause/resume via SIGSTOP/SIGCONT
- Cancel with cleanup

### Command Preview

- Show the exact rclone/rsync command that will run
- Users can review before executing

## Non-Goals

- Not a cloud storage browser (use rclone's own web GUI for that)
- Not a scheduled backup tool (v1.x)
- Not a file diff viewer (planned for v2.0)

## Technical Constraints

- Electron for cross-platform desktop support
- Must work without admin/root privileges for basic operations
- rclone and rsync must be pre-installed by the user
- Linux sandbox restrictions require `--no-sandbox` flag

## Success Metrics

- App launches and detects tools within 2 seconds
- Preflight checks complete in under 1 second
- Progress updates render at 60fps without UI jank
- Sync operations produce identical results to running CLI directly
