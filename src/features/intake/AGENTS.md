# src/features/intake/

- `UploadZone.tsx` — drop zone, file picker, drag state.
- `FileList.tsx` — the loaded documents, with remove and clear.

Validation itself lives in `src/lib/pdf/validate.ts`; this folder only renders its
results and surfaces errors to the user.
