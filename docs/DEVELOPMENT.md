# Development

## Dev Environment Setup

```bash
git clone https://github.com/sanchez314c/unified-sync.git
cd unified-sync
npm install
npm run dev
```

The `dev` script runs two processes concurrently:

1. Vite dev server on port 51187 (hot reload for React)
2. Electron pointed at the Vite server (restarts on main process changes)

## Available Scripts

| Command                  | What It Does                               |
| ------------------------ | ------------------------------------------ |
| `npm run dev`            | Start Vite + Electron together             |
| `npm run dev:vite`       | Vite dev server only (port 51187)          |
| `npm run dev:electron`   | Electron only (waits for Vite to be ready) |
| `npm run build`          | Build frontend (Vite) + backend (tsc)      |
| `npm run build:vite`     | Frontend build only                        |
| `npm run build:electron` | TypeScript compile for Electron only       |
| `npm run package`        | Full build + electron-builder packaging    |
| `npm run preview`        | Preview the built Vite output              |

## Project Structure

```
electron/
  main.ts              Main process (UnifiedSync class)
  preload.ts           IPC bridge (contextBridge)

src/
  components/
    Header.tsx         Status header (syncing/paused/ready)
    ToolSelector.tsx   rclone vs rsync toggle
    PathSelector.tsx   Folder picker with drag-drop
    OptionsPanel.tsx   Tabbed options (basic/performance/filters)
    PreflightPanel.tsx Safety check results
    ProgressPanel.tsx  Progress bar + stats
    StatusBar.tsx      Bottom status bar
  utils/
    commandBuilder.ts  Builds CLI command arrays
    progressParser.ts  Parses CLI output into progress data
    preflightChecks.ts Runs 5 safety checks
  types/
    index.ts           All TypeScript interfaces
  App.tsx              Root component
  main.tsx             React entry point
  index.css            Design tokens + global styles
```

## TypeScript Configuration

There are three tsconfig files:

- `tsconfig.json` - React/Vite frontend (ESNext modules, JSX, no emit)
- `tsconfig.electron.json` - Electron main process (CommonJS, emits to dist/)
- `tsconfig.node.json` - Vite config file (referenced by tsconfig.json)

The electron config includes `electron/**/*`, `src/types/**/*`, and `src/utils/**/*` so the utility code compiles for both environments.

## Code Conventions

**TypeScript:**

- Strict mode enabled (`"strict": true`)
- `camelCase` for variables and functions
- `PascalCase` for React components, interfaces, and types
- No unused locals or parameters (enforced by tsconfig)
- Use `unknown` over `any` in catch blocks

**React:**

- Functional components with hooks only
- Define prop interfaces inline or in the same file
- Keep components under 300 lines

**Styling:**

- Design tokens are CSS custom properties in `src/index.css` `:root`
- Components use inline `style` attributes referencing variables like `var(--accent-teal)`
- TailwindCSS handles layout utilities (flex, grid, padding, spacing)
- Colors come from CSS variables, not Tailwind color classes

**IPC:**

- Every new IPC channel needs three changes: handler in `main.ts`, method in `preload.ts`, type in `ElectronAPI` interface
- Use `ipcMain.handle()` + `ipcRenderer.invoke()` for request/response
- Use `webContents.send()` + `ipcRenderer.on()` for streaming

## Testing

No automated test suite exists currently. Manual testing process:

1. Run `npm run dev`
2. Test with rsync: select two local folders, start sync, verify progress updates
3. Test with rclone: same process
4. Test with neither tool installed: verify "Not installed" shows
5. Test preflight checks: use a read-only destination, verify the "Write permissions" check fails
6. Test pause/resume: start a large sync, pause, verify SIGSTOP behavior, resume
7. Test cancel: verify the process actually terminates

## Debugging

Open DevTools in the renderer: `Ctrl+Shift+I`

Main process logs go to the terminal where `npm run dev` is running. Look for:

- `Preload path:` - confirms preload script location
- `Executing:` - shows the assembled sync command
- `stdout:` / `stderr:` - raw CLI output
- `Process exited with code:` - exit status
