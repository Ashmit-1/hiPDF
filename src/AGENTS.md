# src/

- `app/` — application shell, theme, top-level workspace state.
- `components/` — shared presentational UI used by more than one feature.
- `features/` — one folder per tool: intake, merge, split, organize, extract.
- `lib/` — non-UI logic: PDF processing, workers, utilities.
- `styles/` — design tokens and global styles.

Rule of thumb: UI lives in `features/` and `components/`; anything that touches PDF
bytes lives in `lib/pdf/`.
