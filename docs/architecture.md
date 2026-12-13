# Architecture

## Shape

A static single-page app. No server, no storage, no network calls at runtime.

```
index.html
└── src/main.tsx
    └── app/App.tsx               shell, theme, tool routing
        ├── features/intake/      drop zone + file list
        ├── features/<tool>/      merge · split · organize · extract
        ├── components/           shared presentational UI
        └── lib/
            ├── pdf/validate.ts  magic-byte sniffing, size limits
            ├── pdf/render.ts    pdf.js thumbnails
            ├── pdf/text.ts      pdf.js text extraction
            └── pdf/worker/      pdf-lib work inside a Web Worker
```

## Why two PDF engines

- **pdf-lib** is a pure-JS PDF *writer*. It is the right tool for page-tree surgery
  (merge, split, reorder, rotate, delete) and runs anywhere, including a worker.
- **pdf.js** is a PDF *reader/renderer*. It is the right tool for drawing page
  thumbnails and extracting text.

They do different jobs, so both are present. pdf.js already runs its own worker for
parsing, so it is used from the main thread and kept to small, lazy, low-resolution
renders. pdf-lib work is dispatched to our own worker (`pdf.worker.ts`) so that a
100-page merge never blocks input.

## Keeping the tab alive with big documents

- Files are capped by size and count before anything is parsed (`validate.ts`).
- Bytes are transferred to the worker, not copied, and the worker is the only place
  that holds a full parsed document.
- Thumbnails render lazily (IntersectionObserver) with a small concurrency limit and
  a capped canvas size.
- Every operation is cancellable; the worker can be terminated if a user leaves a
  tool mid-run.

## Error handling

Failures are typed, not strings: validation errors, parse errors (including
password-protected files), and worker errors are distinguished so the UI can say
something useful instead of "something went wrong".
