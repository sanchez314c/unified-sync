# UnifiedSync - AI Assistant Context

## What This Project Is

UnifiedSync is a cross-platform Electron desktop app that puts a GUI on top of rclone and rsync. Users pick source and destination folders, configure sync options through a tabbed panel, run preflight safety checks, then execute the sync with real-time progress tracking. The UI uses a dark neo-glass design system with transparent frameless windows.

## Tech Stack

- **Runtime**: Electron 25 (main + renderer process architecture)
- **Frontend**: React 18 + TypeScript 5 + Vite 4
- **Styling**: TailwindCSS 3 + custom CSS design tokens (70+ variables in `src/index.css`)
- **IPC**: Electron contextBridge with typed `ElectronAPI` interface
- **Icons**: Lucide React
- **Process Management**: `child_process.spawn()` for sync tool execution
- **Dependencies**: command-exists, electron-store, node-pty

## Key Files

| File                           | What It Does                                                                |
| ------------------------------ | --------------------------------------------------------------------------- |
| `electron/main.ts`             | Main process: window creation, IPC handlers, sync process management        |
| `electron/preload.ts`          | Bridge between main and renderer via `contextBridge.exposeInMainWorld`      |
| `src/App.tsx`                  | Root React component: state management, event handlers, layout              |
| `src/types/index.ts`           | All TypeScript interfaces: SyncTool, SyncOptions, SyncProgress, ElectronAPI |
| `src/utils/commandBuilder.ts`  | Builds rclone/rsync command arrays from SyncOptions                         |
| `src/utils/progressParser.ts`  | Parses stdout/stderr from rclone and rsync into SyncProgress                |
| `src/utils/preflightChecks.ts` | Validates tool installation, paths, permissions, disk space                 |
| `src/index.css`                | Full design token system + glass card system + button/input styles          |

## Architecture

```
Renderer (React/Vite)
    |
    | contextBridge IPC
    v
Main Process (Electron)
    |
    | child_process.spawn()
    v
rclone / rsync CLI
```

All IPC channels are defined in `src/types/index.ts` via the `ElectronAPI` interface. The preload script exposes exactly these methods and nothing else.

## Build & Run Commands

```bash
npm run dev           # Vite dev server (port 51187) + Electron
npm run build         # Vite build + TypeScript compile
npm run package       # electron-builder -> .deb + AppImage
./run-source-linux.sh # Full dev startup with port cleanup
```

## Important Conventions

- All sync commands use `spawn()`, never `exec()`, for shell injection safety
- The preflight checks module still uses `exec()` for some system commands (known issue)
- Context isolation is always true; node integration is always false
- On Linux, `--no-sandbox` and transparent visual flags are required
- Never set `experimentalFeatures: true` in webPreferences (breaks contextBridge on Linux)
- Design tokens use CSS custom properties, not Tailwind utility classes for colors
- Components use inline styles referencing CSS variables for theme consistency

## What NOT to Modify Without Care

- `src/types/index.ts` - changing interfaces affects both main and renderer
- `electron/preload.ts` - the security boundary; any new IPC channel needs matching handler in main.ts
- `src/index.css` `:root` block - the design token system; changing a variable affects the whole UI
- `package.json` port numbers - they're coordinated across multiple files
