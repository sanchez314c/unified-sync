# TODO

## Known Issues

- [ ] Linux sandbox crash without `--no-sandbox` flag on some distros
- [ ] rsync progress parsing inconsistent across rsync versions (3.x vs 2.x)
- [ ] Windows rsync requires WSL/Cygwin, no native support
- [ ] Orphan processes possible if app force-killed during sync

## Planned Features

### v1.1

- [ ] Saved sync profiles (source/dest/options presets)
- [ ] Scheduled sync operations with cron-like interface
- [ ] Multi-language support (i18n)
- [ ] Advanced filter rules for include/exclude patterns

### v1.2

- [ ] Cloud provider templates (S3, GCS, Azure Blob)
- [ ] Bandwidth throttling controls
- [ ] Transfer history and logging panel
- [ ] Desktop notifications on sync complete/error

### v2.0

- [ ] Plugin system for custom sync tools (beyond rclone/rsync)
- [ ] Diff viewer for changed files before sync
- [ ] Two-way sync with conflict resolution UI
- [ ] Remote server management panel

## Technical Debt

- [ ] Add automated tests (unit tests for commandBuilder, progressParser)
- [ ] Add E2E tests with Playwright
- [ ] CI/CD pipeline for automated builds
- [ ] Migrate from electron-store to a more robust config solution
- [ ] Add error boundary components in React

## Documentation

- [x] README.md
- [x] All 27 standard docs
- [ ] Video walkthrough / demo GIF
- [ ] API documentation for IPC channels (auto-generated)
