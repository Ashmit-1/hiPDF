<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg">
  <img src="public/logo-light.svg" alt="hiPDF" width="280">
</picture>

**PDF tools that stay on your device.**

hiPDF is a small, quiet PDF toolkit that runs entirely in your browser. Merge documents,
split them apart, reorder or rotate pages, and pull the text out as Markdown. There is no
backend: the file you drop in is handled by the tab you're already looking at, and it's
gone when you close it.

No install, no account, no upload queue.

## What it does

**Organize** — reorder, rotate and delete pages on a thumbnail grid.

**Split** — keep only the pages you want (`1-3, 7, 10-12`), or break a file into one PDF
per page.

**Merge** — combine several documents into one, in the order you choose.

**Extract text** — hand the file to [PrivScan](https://privscan.pages.dev) for
OCR-backed PDF → Markdown.

## Why it works this way

Most "free PDF" sites ask you to trust them with your contracts, bank statements and
medical records. hiPDF doesn't ask. There is no upload, no account, no queue and no
retention policy, because there is nowhere for a file to go.

Everything is ordinary browser machinery: `pdf-lib` rewrites documents inside a Web
Worker, `pdf.js` draws the page previews, and React keeps the interface out of the way.

## Run it locally

Requires Node 20 or newer.

```bash
npm install
npm run dev
```

Open the URL it prints. To build a static site:

```bash
npm run build
```

`dist/` is a handful of static files. Host it anywhere.

## Good to know

- 100 MB per file, 250 MB per session, up to 20 documents at once.
- Password-protected PDFs need to be unlocked first.
- Scanned pages have no selectable text, which is why Extract hands off to PrivScan.

## License

MIT. See [LICENSE](LICENSE).
