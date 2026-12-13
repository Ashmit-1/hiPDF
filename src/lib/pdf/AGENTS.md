# src/lib/pdf/

- `errors.ts` — typed failures shared by every PDF code path.
- `validate.ts` — is this file really a PDF, and is it safe to load?
- `render.ts` — pdf.js: page thumbnails.
- `text.ts` — pdf.js: text extraction.
- `worker/` — pdf-lib processing inside a Web Worker.

pdf.js runs on the main thread (it already owns its own worker); pdf-lib runs inside
ours. See `docs/architecture.md` for why.
