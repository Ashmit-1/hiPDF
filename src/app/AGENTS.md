# src/app/

- `App.tsx` — top-level layout and tool routing.
- `useWorkspace.ts` — the single state container for loaded files and results.
- `useTheme.ts` — light/dark theme, persisted and synced with the system setting.

Add a new tool by wiring it into `App.tsx` and `useWorkspace.ts`; keep the tool's UI
in `src/features/<tool>/`.
