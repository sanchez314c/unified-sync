# Contributing to UnifiedSync

Thanks for your interest in contributing to UnifiedSync — the rclone/rsync GUI for desktop.

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm 8.x or higher
- Git
- Either `rclone` or `rsync` installed for testing sync operations

### Dev Setup

```bash
git clone https://github.com/sanchez314c/unified-sync.git
cd unified-sync
npm install
npm run dev
```

This starts the Vite dev server on port 51187 and launches Electron pointing at it. You can also use the platform script:

```bash
./run-source-linux.sh   # Linux
./run-source-mac.sh     # macOS
```

## How to Contribute

### Reporting Bugs

Before opening an issue, check existing ones to avoid duplicates. Include:

- Clear description of what went wrong
- Steps to reproduce
- Expected vs actual behavior
- OS, Node version, whether you're using rclone or rsync
- Any errors from the terminal or Electron DevTools console

### Suggesting Features

Open an issue describing the feature, its use case, and how you'd expect it to work. Check `docs/TODO.md` to see if it's already on the roadmap.

### Submitting Code

1. Fork and create a feature branch: `git checkout -b feature/your-feature`
2. Make changes following the code style guidelines below
3. Test manually with both rclone and rsync
4. Commit with a clear message: `git commit -m "feat: add sync profile support"`
5. Push and open a Pull Request against `main`

## Code Style

### TypeScript

- Use TypeScript for all code — no plain `.js` in `src/` or `electron/`
- Use `camelCase` for variables and functions
- Use `PascalCase` for React components, interfaces, and type aliases
- Add JSDoc comments for exported functions in utility modules
- Prefer `unknown` over `any` in catch blocks, then narrow the type

### React Components

- Functional components with hooks only
- Define prop interfaces with TypeScript — no implicit `any` props
- Keep components under 300 lines; extract sub-components if needed
- Co-locate component-specific types with the component file

### File Organization

The project has a flat structure:

```
electron/          - Electron main process and preload
src/
  components/      - React UI components
  utils/           - Pure utility functions (commandBuilder, progressParser, preflightChecks)
  types/           - Shared TypeScript types (index.ts)
  App.tsx          - Root component
  main.tsx         - React entry point
  index.css        - Design system + global styles
```

Do not create deeply nested subdirectories. Keep it flat.

### Electron IPC

All communication between main and renderer goes through the preload bridge (`electron/preload.ts`). Do not add new IPC channels without updating the `ElectronAPI` interface in `src/types/index.ts`.

### Security Rules

- Never pass user-provided strings to `child_process.exec()` — always use `execFile()` or `spawn()` to avoid shell injection
- Do not hardcode credentials or passwords in scripts
- Any new IPC channel must be whitelisted in preload — no arbitrary channel exposure

## Testing

There is currently no automated test suite. When adding new utility logic (especially in `commandBuilder.ts`, `progressParser.ts`, or `preflightChecks.ts`), manually verify the output with real rclone/rsync runs and document expected outputs.

Setting up vitest for unit tests is tracked in `docs/TODO.md` and contributions in this area are welcome.

## Building

```bash
npm run build     # Compile Vite + Electron TypeScript
npm run package   # Create .deb and AppImage packages
```

Build output goes to `release/`. Do not commit the `release/` or `dist/` directories — they are gitignored.

## Commit Format

Use conventional commit format:

```
feat: add saved sync profiles
fix: prevent crash when destination path is empty
refactor: extract formatBytes to shared utility
docs: update installation steps for Windows
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`

## Code of Conduct

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Questions

Open a GitHub Discussion or file an issue with the `question` label.
