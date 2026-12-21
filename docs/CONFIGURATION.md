# Configuration

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `NODE_ENV` | `production` | Set to `development` for dev server mode |
| `VITE_DEV_SERVER_URL` | `http://localhost:51187` | Dev server URL for Electron to load |

## .env.example

Copy `.env.example` to `.env` for local overrides:

```bash
cp .env.example .env
```

## Vite Configuration

`vite.config.ts` configures:
- React plugin with fast refresh
- Electron integration via `vite-plugin-electron`
- Dev server port: 51187
- Asset inclusion for PNG files

## TypeScript Configuration

Three tsconfig files:
- `tsconfig.json` — base config, React/DOM types, strict mode
- `tsconfig.node.json` — Vite config file compilation
- `tsconfig.electron.json` — Electron main/preload compilation to `dist/electron/`

## Electron Configuration

### Window Settings (main.ts)
- Width: 1400px (min 1000px)
- Height: 900px (min 600px)
- Frameless, transparent, no menu bar
- Context isolation: enabled
- Node integration: disabled
- Sandbox: disabled (required for preload on Linux)

### Platform Flags (Linux)
Set before `app.whenReady()`:
- `--enable-transparent-visuals`
- `--disable-gpu-compositing`
- `--no-sandbox`

### Build Configuration (package.json)
- App ID: `com.unifiedsync.app`
- Linux targets: `.deb`, `AppImage`
- Output directory: `release/`
- Required system packages: `rsync`, `rclone`

## Sync Tool Defaults

### rsync
- Archive mode (`-a`): enabled
- Human-readable (`-h`): enabled
- Progress (`--progress`): enabled

### rclone
- Transfers: 4
- Checkers: 8
- Buffer size: 16M
- Timeout: 5m
- Stats: enabled

## Port Assignments

| Port | Service |
|------|---------|
| 51187 | Vite dev server |

## Design Tokens

All UI colors and spacing are configured via CSS custom properties in `src/index.css` `:root` block (70+ variables). See the design token system documentation in the CSS file header comments.
