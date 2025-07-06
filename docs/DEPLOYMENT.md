# Deployment

## Distribution Formats

UnifiedSync currently packages for Linux:

| Format   | File                                   | Use Case                       |
| -------- | -------------------------------------- | ------------------------------ |
| .deb     | `release/unified-sync_1.0.0_amd64.deb` | Debian/Ubuntu install via dpkg |
| AppImage | `release/UnifiedSync-1.0.0.AppImage`   | Portable, no install needed    |
| Unpacked | `release/linux-unpacked/`              | Direct execution for testing   |

## Release Process

### 1. Version Bump

Update version in `package.json`:

```json
"version": "1.1.0"
```

Update `VERSION_MAP.md` and `CHANGELOG.md` with the new version.

### 2. Build

```bash
npm run build
npm run package
```

### 3. Verify

Test the packaged app:

```bash
# AppImage
chmod +x release/UnifiedSync-*.AppImage
./release/UnifiedSync-*.AppImage --no-sandbox

# Or install the .deb
sudo dpkg -i release/unified-sync_*_amd64.deb
unified-sync
```

Verify:

- App launches without errors
- Tool detection works (rclone/rsync)
- Folder picker opens
- Preflight checks run
- A test sync completes with progress tracking

### 4. Tag and Release

```bash
git tag -a v1.1.0 -m "Release v1.1.0"
git push origin v1.1.0
```

Create a GitHub Release at https://github.com/sanchez314c/unified-sync/releases/new and attach the .deb and AppImage files.

## Auto-Update

The build generates a `latest-linux.yml` file in `release/` for electron-builder's auto-update mechanism. This is not currently wired up in the application but the manifest is in place for future use.

## Post-Deployment Checklist

- [ ] Version number correct in package.json
- [ ] CHANGELOG.md updated
- [ ] VERSION_MAP.md updated
- [ ] Git tag created
- [ ] GitHub Release created with binary attachments
- [ ] README badges reflect current version (if version badges are used)
