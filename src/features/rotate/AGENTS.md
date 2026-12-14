# src/features/rotate/

- `RotateTool.tsx` — turn pages by 90°, 180° or 270°, for all pages or a range.

It reuses `organizePdf` from `src/lib/pdf/worker/engine.ts` (a rebuild with extra
rotation), so there is no separate worker operation. Per-page rotation also lives in
`src/features/organize/`.
