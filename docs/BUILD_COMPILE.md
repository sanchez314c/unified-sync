# Build & Compile

## Build System Overview

UnifiedSync has a two-stage build:

1. **Vite** compiles the React frontend (TSX -> JS bundle, CSS processing)
2. **TypeScript compiler (tsc)** compiles the Electron main process and shared utilities

Then **electron-builder** packages everything into distributable formats.

## Build Commands

```bash
# Full build (frontend + electron)
npm run build

# Frontend only (Vite)
npm run build:vite

# Electron TypeScript only
npm run build:electron

# Full build + package
npm run package
```

## Build Pipeline Detail

### Step 1: Vite Build (`npm run build:vite`)

- Entry: `index.html` -> `src/main.tsx`
- Output: `dist/` (index.html + JS bundles + CSS)
- Config: `vite.config.ts`
- Plugins: `@vitejs/plugin-react`
- Base path: `./` (relative, for file:// protocol in Electron)
- Alias: `@` maps to `src/`

### Step 2: Electron TypeScript (`npm run build:electron`)

- Entry: `electron/main.ts`, `electron/preload.ts`
- Also includes: `src/types/**/*`, `src/utils/**/*` (shared code)
- Output: `dist/electron/main.js`, `dist/electron/preload.js`, etc.
- Config: `tsconfig.electron.json`
- Target: ES2020
- Module: CommonJS (required by Electron)

### Step 3: Packaging (`npm run package`)

- Tool: electron-builder 24.x
- Config: `build` section in `package.json`
- App ID: `com.unifiedsync.app`
- Product name: `UnifiedSync`

## Platform-Specific Builds

### Linux

```bash
npm run package
```

Produces:

- `release/unified-sync_1.0.0_amd64.deb` - Debian package
- `release/UnifiedSync-1.0.0.AppImage` - Portable AppImage
- `release/linux-unpacked/` - Unpacked binary directory

The .deb declares `rsync` and `rclone` as dependencies.

Linux-specific config in `package.json`:

```json
"linux": {
  "target": ["deb", "AppImage"],
  "category": "Utility",
  "icon": "assets/icons/icon.png",
  "executableArgs": ["--no-sandbox"]
}
```

### macOS

Not currently configured in `package.json` but supported by electron-builder. Would need `mac` config block added.

### Windows

Not currently configured. Would need `win` config block and NSIS/MSI target.

## Build Script (`scripts/build.sh`)

The repository includes a full build script with these features:

```bash
./scripts/build.sh --all                    # Build all platforms
./scripts/build.sh --platform linux --clean # Clean build for Linux
./scripts/build.sh --verbose               # Verbose output
./scripts/build.sh --skip-tests            # Skip test step
```

The script handles dependency checks, type checking, linting, and generates a build report in `dist/`.

## Build Output Structure

```
dist/
  index.html          # Built Vite frontend
  assets/             # JS/CSS bundles
  electron/
    main.js           # Compiled main process
    preload.js         # Compiled preload script

release/
  unified-sync_1.0.0_amd64.deb
  UnifiedSync-1.0.0.AppImage
  linux-unpacked/     # Unpacked Electron app
  builder-debug.yml   # Build debug info
  latest-linux.yml    # Auto-update manifest
```

## Build Optimization

- Vite tree-shakes unused code from the frontend bundle
- `emptyOutDir: true` in vite.config.ts clears `dist/` before each build
- The Electron main process bundle is not minified (CommonJS output from tsc)
