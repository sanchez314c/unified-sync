# Technology Stack

## Runtime

| Technology | Version | Purpose                                                                 |
| ---------- | ------- | ----------------------------------------------------------------------- |
| Electron   | 25.x    | Desktop application framework, window management, native OS integration |
| React      | 18.x    | UI component library, state management via hooks                        |
| TypeScript | 5.x     | Type safety across main and renderer processes                          |
| Node.js    | 18+     | Runtime for Electron main process                                       |

## Build & Development

| Technology           | Version | Purpose                                                |
| -------------------- | ------- | ------------------------------------------------------ |
| Vite                 | 4.x     | Frontend bundler, HMR dev server on port 51187         |
| vite-plugin-electron | 0.14.x  | Vite integration for Electron main/preload compilation |
| electron-builder     | 24.x    | Packaging into .deb and AppImage (Linux), .dmg (macOS) |
| concurrently         | 8.x     | Run Vite and Electron dev processes in parallel        |
| wait-on              | 7.x     | Wait for Vite dev server before launching Electron     |

## Styling

| Technology   | Version | Purpose                              |
| ------------ | ------- | ------------------------------------ |
| TailwindCSS  | 3.x     | Utility-first CSS framework          |
| PostCSS      | 8.x     | CSS processing pipeline for Tailwind |
| Autoprefixer | 10.x    | Vendor prefix automation             |

## UI Libraries

| Technology   | Version | Purpose                  |
| ------------ | ------- | ------------------------ |
| Lucide React | 0.263.x | Icon library (SVG-based) |

## IPC & System Integration

| Technology             | Version    | Purpose                                           |
| ---------------------- | ---------- | ------------------------------------------------- |
| electron contextBridge | (built-in) | Secure IPC between renderer and main process      |
| node-pty               | 1.x        | Pseudo-terminal for process spawning              |
| command-exists         | 1.2.x      | Check if rclone/rsync are installed on the system |
| electron-store         | 8.x        | Persistent JSON configuration storage             |

## External Tools (User-installed)

| Tool   | Purpose                                |
| ------ | -------------------------------------- |
| rclone | Cloud and remote file synchronization  |
| rsync  | Local and network file synchronization |

## Architecture Decisions

- **Vite over Webpack**: Faster HMR, simpler config, native ES module support
- **React over vanilla JS**: Component reuse across ToolSelector, OptionsPanel, ProgressPanel
- **TypeScript everywhere**: Shared types between main process (commandBuilder, progressParser) and renderer (components)
- **node-pty**: Provides pseudo-terminal for rclone/rsync output parsing with proper ANSI handling
- **contextBridge IPC**: Security requirement, prevents renderer from accessing Node.js APIs directly
- **TailwindCSS**: Rapid styling iteration for the Neo-Noir Glass design system
