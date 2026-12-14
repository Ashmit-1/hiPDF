# src/features/

One folder per tool. Each folder owns the UI for that tool and calls into
`src/lib/pdf/` for the actual work.

- `intake/` — upload, drag & drop, file validation feedback.
- `merge/` — combine multiple PDFs.
- `split/` — keep page ranges, or one file per page.
- `organize/` — reorder, rotate and delete pages.
- `rotate/` — turn pages by 90°, 180° or 270°, all or a range.
- `extract/` — pull text out as Markdown.

Shared UI between tools goes up into `src/components/`, not sideways between
feature folders.
