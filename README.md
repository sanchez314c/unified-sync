> **IN PROGRESS. USE AT YOUR OWN RISK.**
> This project is unfinished and changes without notice.

# UnifiedSync

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Electron](https://img.shields.io/badge/Electron-25-47848F)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Vite](https://img.shields.io/badge/Vite-4-646CFF)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3-38B2AC)

A modern, cross-platform GUI for **rclone** and **rsync** with real-time progress tracking and intuitive controls.

## Overview

UnifiedSync provides a streamlined interface for managing file synchronization operations using industry-standard tools (rclone and rsync). Built with Electron, React, and TypeScript, it offers a modern user experience with transparent glass-effect theming, live progress monitoring, and comprehensive preflight validation.

## Features

### Core Functionality

- **Unified Interface**: Single application for both rclone and rsync operations
- **Real-time Progress**: Live output parsing with detailed transfer statistics
- **Preflight Validation**: Automatic dependency checking and path verification
- **Command Preview**: Review exact commands before execution
- **Tool Auto-Detection**: Automatic discovery of installed sync utilities
- **Cross-Platform**: Native support for Linux, macOS, and Windows

### Modern UI/UX

- **Dark Neo Glass Theme**: Transparent frameless window with floating glass containers
- **Responsive Design**: Optimized layout for various screen sizes
- **Custom Window Controls**: Native-feeling minimize/maximize/close buttons
- **Drag & Drop**: Intuitive folder selection
- **Themed Components**: Consistent glass-card design system with ambient gradients
- **Professional Typography**: Inter font with anti-aliasing optimizations

### Advanced Options

- **rclone Features**:
  - Progress tracking with bandwidth stats
  - Dry-run mode for safe testing
  - Verbose output for debugging
  - Configurable transfer settings
- **rsync Features**:
  - Archive mode preservation
  - Compression support
  - Verbose progress display
  - Delete synchronization options

## Technology Stack

| Category                  | Technology             | Version |
| ------------------------- | ---------------------- | ------- |
| **Desktop Framework**     | Electron               | 25.x    |
| **Frontend Library**      | React                  | 18.x    |
| **Language**              | TypeScript             | 5.x     |
| **Build Tool**            | Vite                   | 4.x     |
| **Styling**               | TailwindCSS            | 3.x     |
| **State Management**      | React Hooks            | -       |
| **IPC Bridge**            | Electron contextBridge | -       |
| **Icons**                 | Lucide React           | 0.263.x |
| **Terminal Emulation**    | node-pty               | 1.x     |
| **Configuration Storage** | electron-store         | 8.x     |

## Prerequisites

### System Requirements

- **Node.js**: 18.x or higher
- **npm**: 8.x or higher
- **rclone** (optional): For cloud/remote sync operations
- **rsync** (optional): For local/network sync operations

### Platform-Specific Notes

- **Linux**: May require `--no-sandbox` flag (automatically handled in run scripts)
- **macOS**: No special requirements
- **Windows**: rsync requires WSL or Cygwin installation

## Installation

### Development Setup

```bash
# Clone the repository
git clone https://github.com/sanchez314c/unified-sync.git
cd unified-sync

# Install dependencies
npm install

# Run development server
npm run dev
# OR use platform-specific script
./run-source-linux.sh      # Linux
./run-source-mac.sh        # macOS
./run-source-windows.bat   # Windows
```

### Building for Production

```bash
# Build application
npm run build

# Package as distributable
npm run package
```

## Project Structure

```
unified-sync/
├── electron/              # Electron main process
│   ├── main.ts           # Application entry point
│   └── preload.ts        # IPC bridge (contextBridge)
├── src/
│   ├── components/       # React UI components
│   │   ├── Header.tsx
│   │   ├── PathSelector.tsx
│   │   ├── ToolSelector.tsx
│   │   ├── OptionsPanel.tsx
│   │   ├── PreflightPanel.tsx
│   │   ├── ProgressPanel.tsx
│   │   └── StatusBar.tsx
│   ├── utils/            # Utility functions
│   │   ├── commandBuilder.ts
│   │   ├── preflightChecks.ts
│   │   └── progressParser.ts
│   ├── types/            # TypeScript definitions
│   ├── index.css         # Global styles + design tokens
│   ├── App.tsx           # Root component
│   └── main.tsx          # React entry point
├── config/               # Configuration files
├── scripts/              # Build and utility scripts
├── assets/               # Icons and static resources
├── dist/                 # Build output
├── release/              # Packaged executables
└── docs/                 # Documentation
```

## Available Scripts

| Command                  | Description                                |
| ------------------------ | ------------------------------------------ |
| `npm run dev`            | Start development server (Vite + Electron) |
| `npm run dev:vite`       | Start Vite dev server only (port 51187)    |
| `npm run dev:electron`   | Launch Electron in development mode        |
| `npm run build`          | Build for production (Vite + TypeScript)   |
| `npm run build:vite`     | Build frontend only                        |
| `npm run build:electron` | Compile Electron TypeScript                |
| `npm run package`        | Create distributable packages              |
| `npm run preview`        | Preview built application                  |

## Configuration

### Port Assignments

- **Vite Dev Server**: 51187
- **Debug Port**: 54133
- **Inspect Port**: 57928

All ports are configured to avoid common conflicts. Modify in `package.json` and `vite.config.ts` if needed.

### Environment Variables

Create a `.env` file in the project root (see `.env.example`):

```env
# Development
NODE_ENV=development
VITE_DEV_SERVER_URL=http://localhost:51187

# Optional: Custom paths
RCLONE_PATH=/usr/bin/rclone
RSYNC_PATH=/usr/bin/rsync
```

## Usage

1. **Launch Application**: Run development server or packaged executable
2. **Select Tool**: Choose between rclone or rsync
3. **Configure Paths**: Set source and destination locations
4. **Adjust Options**: Enable desired sync features (dry-run, verbose, etc.)
5. **Preflight Check**: Review validation results
6. **Execute Sync**: Monitor real-time progress in the output panel

## Security

- **Context Isolation**: Enabled for secure IPC communication
- **Node Integration**: Disabled in renderer process
- **Preload Scripts**: Minimal API exposure via contextBridge
- **Input Validation**: All paths and commands sanitized
- **Sandbox Mode**: Configurable per platform (--no-sandbox on Linux if required)

## Performance

- **Multi-Process Architecture**: Renderer and main processes remain responsive
- **Stream-Based Output**: Terminal output processed incrementally
- **Throttled Updates**: UI refresh optimized for smooth 60fps rendering
- **Lazy Loading**: Components load on demand
- **Tree Shaking**: Vite removes unused code from bundles

## Known Issues

1. **Linux Sandbox**: May require `--no-sandbox` flag (auto-applied in run scripts)
2. **Port Conflicts**: Rare conflicts with dev server ports (change in config if needed)
3. **Windows rsync**: Requires WSL/Cygwin installation for rsync functionality

## Roadmap

### v1.1

- [ ] Saved sync profiles
- [ ] Scheduled sync operations
- [ ] Multi-language support
- [ ] Advanced filter rules

### v1.2

- [ ] Cloud provider templates (S3, GCS, Azure)
- [ ] Bandwidth throttling controls
- [ ] Transfer history and logging
- [ ] Desktop notifications

### v2.0

- [ ] Plugin system for custom sync tools
- [ ] Diff viewer for changed files
- [ ] Two-way sync conflict resolution
- [ ] Remote server management

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

## License

MIT License - Copyright (c) 2025 Jason

See [LICENSE](LICENSE) file for full text.

## Acknowledgments

- **rclone**: rsync for cloud storage ([rclone.org](https://rclone.org))
- **rsync**: Fast incremental file transfer ([rsync.samba.org](https://rsync.samba.org))
- **Electron**: Build cross-platform desktop apps ([electronjs.org](https://www.electronjs.org))
- **Vite**: Next-generation frontend tooling ([vitejs.dev](https://vitejs.dev))
- **React**: JavaScript library for user interfaces ([react.dev](https://react.dev))

## Support

- **Issues**: [GitHub Issues](https://github.com/sanchez314c/unified-sync/issues)
- **Discussions**: [GitHub Discussions](https://github.com/sanchez314c/unified-sync/discussions)
- **Documentation**: [/docs](/docs)

---

**Built with precision. Synced with confidence.**
