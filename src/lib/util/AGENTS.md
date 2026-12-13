# src/lib/util/

Pure, framework-free helpers:

- `format.ts` — bytes, counts, filenames, ids.
- `ranges.ts` — parse and validate page ranges like `1-3, 7, 10-12`.
- `markdown.ts` — positioned text chunks → Markdown.
- `download.ts` — blobs, browser downloads, ZIPs, clipboard.

Keep these side-effect free where possible so they stay easy to test.
