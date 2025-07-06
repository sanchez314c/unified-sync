# Development Workflow

## Branching Strategy

```
main ─── stable release branch
  └── feature/<name> ─── new features
  └── fix/<name> ─── bug fixes
  └── docs/<name> ─── documentation updates
```

## Development Cycle

1. **Branch**: Create feature branch from `main`
2. **Develop**: Run `npm run dev` for hot-reload development
3. **Test**: Verify rclone and rsync operations manually
4. **Build**: Run `npm run build` to verify production build
5. **Commit**: Use conventional commit format (`feat:`, `fix:`, `docs:`)
6. **PR**: Open pull request against `main`
7. **Review**: Code review, verify build passes
8. **Merge**: Squash and merge into `main`

## Common Development Tasks

### Adding a New Sync Tool Option

1. Update `src/types/index.ts` with the new option type
2. Add UI control in `src/components/OptionsPanel.tsx`
3. Update `src/utils/commandBuilder.ts` to include the flag
4. Update `src/utils/progressParser.ts` if output format changes
5. Test with dry-run mode first

### Adding a New IPC Channel

1. Define handler in `electron/main.ts` under `setupIPC()`
2. Expose in `electron/preload.ts` via `contextBridge`
3. Update `src/types/index.ts` with the channel signature
4. Call from React components via `window.electronAPI`

### Modifying the UI Theme

1. Edit CSS custom properties in `src/index.css`
2. Update Tailwind config in `tailwind.config.js` if adding new tokens
3. Apply classes in component TSX files

## Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md` with new version entry
3. Run `npm run build` to verify
4. Run `npm run package` to create distributables
5. Output goes to `release/` directory
6. Tag the release: `git tag v1.x.x`

## Commit Message Format

```
<type>: <short description>

[optional body]
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`
