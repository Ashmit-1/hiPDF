# src/lib/util/

Pure, framework-free helpers:

- `format.ts` — bytes, counts, time.
- `ranges.ts` — parse and validate page ranges like `1-3, 7, 10-12`.
- `markdown.ts` — text extraction output → Markdown.
- `download.ts` — trigger a browser download / build a ZIP.

Keep these side-effect free where possible so they stay easy to test.
