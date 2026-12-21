# Testing

## Overview

UnifiedSync uses manual testing workflows for the current v1.0 release. E2E and unit test automation is planned for v1.1.

## Manual Test Cases

### Tool Detection
1. Launch app with rsync installed, rclone not installed
2. Verify rsync is auto-selected, rclone shows as unavailable
3. Install rclone, relaunch, verify both tools available

### Path Selection
1. Click source folder picker, select a directory
2. Click destination folder picker, select a directory
3. Verify preflight checks run automatically (400ms debounce)
4. Test with non-existent path, read-only path, stale mount

### Preflight Checks
1. Source readable: select valid directory with read permission
2. Destination accessible: select mounted, writable directory
3. Write permissions: select read-only filesystem, verify failure
4. Sufficient space: select destination with less space than source
5. Stale mount: test with disconnected network mount

### Sync Operations
1. Start sync with default options, verify progress updates
2. Pause sync (SIGSTOP), verify UI shows paused state
3. Resume sync (SIGCONT), verify progress continues
4. Cancel sync (SIGTERM), verify clean termination
5. Test with --dry-run, verify no files transferred

### rclone-Specific
1. Configure transfers count, verify --transfers flag
2. Enable stats-one-line, verify output parsing
3. Test with buffer-size and timeout options

### rsync-Specific
1. Enable archive mode (-a), verify flag
2. Enable compress (-z) with compress-level
3. Enable --delete, verify destructive warning
4. Test bandwidth limit (--bwlimit)

### Window Controls
1. Minimize, maximize, restore, close via title bar buttons
2. Drag window via drag handle region
3. Test frameless window transparency on Linux

### Error States
1. Kill sync tool mid-transfer, verify error state
2. Remove source directory mid-sync
3. Fill destination disk mid-transfer

## Running the Application

```bash
npm run dev          # Development mode with hot reload
npm run build        # Production build
npm run start        # Run production build
```

## Future: Automated Testing

Planned for v1.1:
- Vitest for unit tests (commandBuilder, progressParser, preflightChecks)
- Playwright for E2E tests (window lifecycle, IPC flow)
- Coverage target: 80%+ on utility modules
