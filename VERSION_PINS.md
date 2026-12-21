# Version Pins

Packages intentionally held back from latest. Each entry documents WHY the upgrade is deferred.

## Held Back (Major Version Jumps)

| Package | Current | Latest | Reason |
|---------|---------|--------|--------|
| electron | ^25.0.0 | ^41.5.0 | Major API changes across 16 versions. Requires testing window creation, IPC, sandbox, transparency. contextBridge behavior changed in v28+. |
| react | ^18.2.0 | ^19.2.5 | React 19 removes forwardRef pattern, changes hook semantics. All 9 components need migration testing. |
| react-dom | ^18.2.0 | ^19.2.5 | Paired with react. |
| @types/react | ^18.2.0 | ^19.2.14 | Paired with react. |
| @types/react-dom | ^18.2.0 | ^19.2.3 | Paired with react. |
| vite | ^4.4.0 | ^8.0.10 | Vite 5+ changed config format, plugin API. vite-plugin-electron compatibility unclear above Vite 4. |
| @vitejs/plugin-react | ^4.0.0 | ^6.0.1 | Paired with Vite major. |
| vite-plugin-electron | ^0.14.0 | ^0.29.1 | Higher versions may require Vite 5+. Needs compatibility testing. |
| tailwindcss | ^3.3.0 | ^4.2.4 | Tailwind 4 is a ground-up rewrite. Config format, @apply behavior, and plugin system all changed. |
| typescript | ^5.0.0 | ^6.0.3 | TS 6 introduces new strict behaviors that may surface type errors across the codebase. |
| electron-builder | ^24.0.0 | ^26.8.1 | Major config changes in v25+. Packaging workflow needs revalidation. |
| concurrently | ^8.2.0 | ^9.2.1 | API changes in v9. Low risk but no benefit for current usage. |
| lucide-react | ^0.263.1 | ^1.14.0 | Import paths changed in 1.0. All icon imports need updating. |
| wait-on | ^7.0.0 | ^9.0.5 | API changes across 2 majors. Currently works fine. |
| @types/node | ^20.0.0 | ^25.6.0 | Should align with .nvmrc Node version (24.x). Holding until Electron upgrade. |

## Upgrade Path

Recommended order when upgrading:
1. TypeScript 5 → 6 (fix type errors first)
2. Electron 25 → 41 (biggest risk, test IPC + window)
3. React 18 → 19 (component migration)
4. Vite 4 → 8 + plugins (build system)
5. Tailwind 3 → 4 (CSS rewrite)
6. Remaining minor packages

## Security Notes

12 npm audit vulnerabilities are all in held-back packages:
- Electron 25: multiple CVEs (heap overflow, ASAR bypass, IPC issues)
- electron-builder 24: transitive via @tootallnate/once, tar
- Vite 4/esbuild: dev server request forgery

Risk assessment: LOW for a local-only desktop sync utility. No network-facing attack surface. Electron vulns require specific attack vectors (malicious protocol handlers, crafted clipboard data) not present in normal usage.

## Last Reviewed

2026-05-04
