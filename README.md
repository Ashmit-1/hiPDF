# hiPDF

**PDF tools that stay on your device.**

hiPDF is a small, quiet PDF toolkit that runs entirely in your browser. Merge documents,
split them apart, reorder or rotate pages, and turn them into Markdown for OCR — without
uploading a single byte to a server.

Most online PDF sites ask you to trust them with your contracts, statements, medical
records and passports. hiPDF doesn't ask. There is no backend: the file you drop in is
processed by the tab you're already looking at, and it's gone when you close it.

## What you can do

- **Merge** — combine several PDFs into one, in the order you choose.
- **Split** — keep just the pages you want (`1-3, 7, 10-12`) or break a document
  into one file per page.
- **Organize** — drag pages into a new order, rotate them, or delete the ones you
  don't need.
- **Extract text** — OCR a PDF or scan into clean Markdown with [PrivScan](https://privscan.pages.dev).

Everything is client-side, so it works offline once the page has loaded, and there is
no file size limit imposed by an upload endpoint.

## Getting started

Open the site, drop a PDF onto the page (or press the upload button), pick a tool, and
download the result.

To run it locally:

```bash
npm install
npm run dev
```

Then open the URL it prints. `npm run build` produces a static site you can host
anywhere.

## A few details

- Light and dark themes, following your system preference by default.
- Works on phones, tablets and desktops.
- Only real PDF files are accepted; anything else is rejected before it's read.
- Your files never leave the browser. Nothing is uploaded, logged or stored.

## License

MIT
