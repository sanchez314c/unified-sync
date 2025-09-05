# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **[2026-04-11]** Repo Pipeline — Documentation Standardization
  - Merged docs/DOCUMENTATION_INDEX.md into docs/README.md (canonical index)
  - Moved AUDIT_REPORT.md to archive/
  - Updated PRD.md with comprehensive 14-section product requirements document
  - All 27 standard documentation files verified present

### Changed

- **[2026-03-14 20:12]** Neo-Noir Glass Monitor Restyle
  - Applied Neo-Noir Glass Monitor design system (IQON cyberpunk dark dashboard aesthetic)
  - Added Settings gear icon (flat, no circle background) to title bar — grouped with About icon at gap:2px, margin-right:10px from window controls
  - Removed orphaned Header.tsx component (duplicate content header, not used in App.tsx)
  - Replaced all card headings with canonical `card-section-title` class (16px, 600 weight, heading color)
  - Replaced flat option rows in OptionsPanel with glass mini-card items (glass-border, glass-bg, ::before highlight, hover transition)
  - Replaced flat option row in FilterOptions textarea block with glass mini-card item pattern
  - Updated PreflightPanel check items to floating card layout with consistent gap spacing
  - Added `options-tab-content` container (flex-col, gap 6px, max-height 420px scrollable)
  - Added `option-item` and `option-input-item` CSS classes to design token system
  - Verified: body padding:16px, transparent bg, app-container border-radius:20px overflow:hidden
  - Verified: Electron config frame:false transparent:true hasShadow:false disable-gpu-compositing
  - Verified: All three window controls wired via IPC, drag handle z-index:50, controls z-index:200
  - Verified: About modal complete with overlay+blur, glass card, layered shadow, GitHub badge, email
  - Verified: Status bar left=status dot+text+pipe+count, right=version-only teal
  - Verified: Glass card system with ::before inner highlights, hover lift+shadow escalation
  - Verified: Scrollbars invisible at rest, visible on hover (6px, Rule 13)
  - Build: npm run build:vite passed with zero errors (175.82 kB JS, 24.60 kB CSS)

### Fixed

- **[2026-03-14]** Forensic code audit (repo-audit) with full remediation
  - CRITICAL: Replaced exec() with execFile() in preflightChecks.ts to prevent shell injection via crafted directory names
  - CRITICAL: Removed hardcoded sudo password from run-source-linux.sh
  - HIGH: Removed unused dependencies (node-pty, electron-store) to reduce attack surface
  - HIGH: Fixed IPC listener leak by returning unsubscribe functions from preload bridge
  - HIGH: Fixed sync cancel race condition where syncProcess was nulled before process terminated
  - HIGH: Added guard to prevent starting new sync while one is still running
  - HIGH: Ran npm audit fix (reduced vulnerabilities from 18 to 14; remaining require major version upgrades)
  - MEDIUM: Eliminated duplicate formatBytes() function across files
  - MEDIUM: Added numeric input validation clamping (transfers 1-128, checkers 1-256, compress 1-9)
  - MEDIUM: Added 400ms debounce on preflight checks to prevent rapid filesystem operations
  - MEDIUM: Replaced all remaining "RapidCopyAI" branding references with "UnifiedSync"
  - MEDIUM: Removed external Google Fonts CDN dependency from index.html
  - MEDIUM: Added --max-size and --min-size support to rsync command builder
  - MEDIUM: Fixed favicon reference to use existing project icon instead of missing vite.svg
  - MEDIUM: Fixed $? exit code capture issue in scripts/build.sh
  - LOW: Replaced `any` type casts with proper types (Electron File extension, unknown error types)
  - LOW: Added set -e to root run scripts for consistent error handling
  - LOW: Made pkill patterns more specific to avoid killing unrelated vite processes
  - LOW: Fixed rsync include/exclude rule ordering (includes now come before excludes)
  - LOW: Updated TODO.md to reflect features already implemented
  - LOW: Fixed unused React import in App.tsx

### Changed

- **[2026-03-14]** Repository compliance audit (repo-prep fix mode)
  - Consolidated `assets/` folder into `resources/` (standardized resource path)
  - Updated package.json: fixed doubled GitHub URLs, added `bugs` field, added `start` script
  - Updated package.json build.linux.icon path from `assets/icons` to `resources/icons`
  - Synced AGENTS.md with CLAUDE.md
  - Created `.nvmrc` (Node 24)
  - Created `docs/DOCUMENTATION_INDEX.md` linking all 12 docs
  - Updated VERSION_MAP.md with legacy version inventory and archive backups
  - Removed 65 macOS resource fork files (`._*`)
  - Added `.gitkeep` to 30+ protected empty directories
  - Removed empty non-protected directories (`public/`, `.vscode/`)
  - Fixed `.editorconfig` and `.gitignore` project name references (RapidCopyAI -> UnifiedSync)
  - Added missing `.gitignore` patterns (`dist_electron/`, `*.tmp`)

### Added

- **[2026-02-13]** Repository audit and structural compliance improvements (Phase 1 Repo Prep)
  - Created comprehensive README.md aligned with actual project purpose (UnifiedSync - rclone/rsync GUI)
  - Added .env.example template with all configuration options documented
  - Updated LICENSE copyright to reflect correct ownership (Jason, 2025)
  - Documented technology stack with version badges and detailed architecture
  - Added environment variable documentation and port assignment reference
- Repository standardization with professional structure
- Cross-platform run scripts for macOS, Linux, and Windows
- Comprehensive documentation suite
- GitHub CI/CD workflows
- Git best practices configuration

### Changed

- Reorganized directory structure following industry standards
- Moved development documentation to proper locations
- Applied consistent naming conventions
- **[2026-02-08]** Port configuration updated to prevent conflicts (DEV_SERVER: 51187, DEBUG: 54133, INSPECT: 57928)
- **[2026-02-08]** Enhanced launch scripts with automatic port cleanup and dependency checks
- **[2026-02-08]** Added Linux sandbox fix with automated sudo handling
- **[2026-02-08 14:44 EST]** Complete Dark Neo Glass theme restyle applied:
  - Frameless transparent window with floating glass container (16px body padding float gap)
  - Custom window controls (minimize/maximize/close) wired via IPC contextBridge
  - Drag handle with z-index layering (drag: z-50, controls: z-200)
  - Complete CSS design token system (70+ variables: backgrounds, typography, accents, borders, gradients, layered shadows, glass effects, radii, spacing, transitions)
  - Glass card system with ::before inner highlights, layered shadows, and hover escalation (translateY + shadow depth)
  - Ambient gradient mesh (triple radial-gradient) on hero/feature cards (Path Selection, Progress Panel)
  - All hardcoded hex/rgb/Tailwind color classes replaced with theme variables
  - Input focus states with teal border + glow shadow
  - Themed scrollbars (6px, dark thumb, transparent track)
  - Inter font with webkit/moz font-smoothing
  - Linux flags: enable-transparent-visuals, disable-gpu-compositing, no-sandbox
  - 27-point validation checklist passed

### Fixed

- File organization for better maintainability
- **[2026-02-08]** Electron sandbox permissions for Linux environments
- **[2026-02-08]** Port conflicts resolved with randomized port assignments
- **[2026-02-08]** Vite config port mismatch corrected (5173 → 51187)

## [0.1.0] - 2024-11-21

### Added

- Initial Electron + React + TypeScript application
- AI-powered file copying utility
- Fast copy operations with worker threads
- Progress tracking and status display
- Path selection interface
- TailwindCSS styling with custom slate palette

### Features

- Cross-platform desktop support (Windows, macOS, Linux)
- Efficient file copy operations with progress tracking
- User-friendly interface with clear status indicators
- Developer starter kit with boilerplate code

[Unreleased]: https://github.com/sanchez314c/unified-sync/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/sanchez314c/unified-sync/releases/tag/v0.1.0
