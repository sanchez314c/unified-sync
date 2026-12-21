# System Dependencies

External binaries required at runtime (not bundled, must be on PATH).

| Binary | Required | Purpose | Install |
|--------|----------|---------|---------|
| `rsync` | Optional* | Local/network file sync backend | `sudo apt install rsync` |
| `rclone` | Optional* | Cloud/remote file sync backend | `sudo apt install rclone` |
| `df` | Required | Disk space checks in preflight | Included in coreutils |
| `du` | Required | Source size calculation in preflight | Included in coreutils |
| `which` | Required | Tool availability detection | Included in debianutils |

*At least one of rsync or rclone must be installed for the app to function.

## Build Dependencies

| Binary | Purpose | Install |
|--------|---------|---------|
| `node` | JavaScript runtime (v24 LTS) | Via nvm: `nvm install` |
| `npm` | Package manager | Bundled with Node.js |

## Verification

```bash
which rsync rclone df du node npm
```

All system binaries (df, du, which) are standard on any Linux/macOS system. The app gracefully handles missing rsync/rclone by disabling the unavailable tool in the UI.
