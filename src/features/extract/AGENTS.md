# src/features/extract/

- `ExtractTool.tsx` — a launcher for PrivScan (`https://privscan.pages.dev`), which
  does OCR and PDF → Markdown in the browser.

hiPDF deliberately does not extract text itself. Don't reintroduce a local
extraction pipeline here without a reason; PrivScan is the source of truth.
