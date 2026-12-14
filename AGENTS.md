# AGENTS.md

hiPDF is a browser-only PDF toolkit (React + TypeScript + Vite). There is no backend:
files are processed in the tab, with heavy work pushed into Web Workers.

## Where to go next

- `src/` — all application code. Start here for any change.
- `docs/` — architecture notes and decisions that don't belong in code.
- `README.md` — user-facing description of the product.

## Ground rules

- Never add a server, an upload path, or analytics that touches file contents.
- Anything that parses or rewrites PDF bytes belongs in `src/lib/pdf/`.
- Anything that renders UI belongs in `src/features/` or `src/components/`.
