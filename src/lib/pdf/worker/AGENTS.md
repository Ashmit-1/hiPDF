# src/lib/pdf/worker/

- `protocol.ts` — the typed request/response messages shared with the UI.
- `engine.ts` — pure pdf-lib functions (merge, split, organize).
- `pdf.worker.ts` — the worker entry point; dispatches messages to the engine.
- `client.ts` — the main-thread wrapper: request ids, promises, cancellation.

When adding an operation: extend `protocol.ts`, implement it in `engine.ts`,
dispatch it in `pdf.worker.ts`. The UI should only ever talk to `client.ts`.
