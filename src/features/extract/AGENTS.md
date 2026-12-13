# src/features/extract/

- `ExtractTool.tsx` — runs extraction and reports per-page progress.

Text is pulled with pdf.js in `src/lib/pdf/text.ts` and shaped into Markdown in
`src/lib/util/markdown.ts`.
