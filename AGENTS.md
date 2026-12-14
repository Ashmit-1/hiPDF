# AGENTS.md

hiPDF is a browser-only PDF toolkit (React + TypeScript + Vite). There is no backend:
files are processed in the tab, with heavy work pushed into Web Workers.

## Where to go next

- `src/` — all application code. Start here for any change.
- `docs/` — architecture notes and decisions that don't belong in code.
- `public/` — static assets served as-is (favicon, logo).
- `README.md` — user-facing description of the product.

## Ground rules

- Never add a server, an upload path, or analytics that touches file contents.
- Anything that parses or rewrites PDF bytes belongs in `src/lib/pdf/`.
- Anything that renders UI belongs in `src/features/` or `src/components/`.
- Keep this AI-navigation tree honest: if you add or remove a folder or a major file,
  update the `AGENTS.md` of its parent in the same change.

## Git

The machine is already configured with the user's name and email. Never set
`user.name` / `user.email`, and never pass `--author`.

- Commit after every meaningful step. Do not leave finished work uncommitted.
- Stage everything: `git add -A`, then commit.
- Use conventional, single-purpose messages: `feat:`, `fix:`, `docs:`, `chore:`,
  `refactor:`, `test:` followed by a short lowercase summary.
- One concern per commit. Don't mix a refactor with a feature, or docs with a rewrite.
- Never commit `node_modules/` or `dist/` (already ignored), and never force-push.

## Before committing

- `npm run lint` passes.
- `npm run build` passes (it runs `tsc -b`, so this is the typecheck too).
- For anything user-visible, exercise it in a browser with `npm run dev`.
