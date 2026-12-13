# src/features/organize/

- `OrganizeTool.tsx` — loads the document, owns the page list, applies the result.
- `PageCard.tsx` — one page: lazy thumbnail, rotate, delete, move, drag handle.

Thumbnails come from `src/lib/pdf/render.ts`. The final rewrite is `organizePdf`
in `src/lib/pdf/worker/engine.ts`.
