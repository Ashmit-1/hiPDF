# src/app/

- `App.tsx` — top-level layout and tool routing.
- `useWorkspace.ts` — the single state container for loaded files, results and errors.
- `useTheme.ts` — light/dark theme, persisted and synced with the system setting.
- `tools.ts` — the tool registry (id, label, hint, minimum files).

Add a new tool by registering it in `tools.ts`, wiring it into `App.tsx`, and keeping
its UI in `src/features/<tool>/`.
