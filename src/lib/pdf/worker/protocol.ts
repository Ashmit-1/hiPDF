/** Messages exchanged between the UI and the PDF worker. */
import type { PdfErrorCode } from '../errors'

/** One page of the output: source page index (0-based) and extra rotation. */
export type PageRef = { index: number; rotation: number }

export type WorkerRequest =
  | { id: number; type: 'inspect'; bytes: ArrayBuffer }
  | { id: number; type: 'merge'; docs: ArrayBuffer[] }
  | { id: number; type: 'split'; bytes: ArrayBuffer; pages: number[] }
  | { id: number; type: 'split-each'; bytes: ArrayBuffer }
  | { id: number; type: 'organize'; bytes: ArrayBuffer; pages: PageRef[] }

export type WorkerResponse =
  | { id: number; ok: true; type: 'inspect'; pageCount: number }
  | { id: number; ok: true; type: 'bytes'; bytes: ArrayBuffer }
  | { id: number; ok: true; type: 'files'; files: ArrayBuffer[] }
  | { id: number; ok: false; error: { code: PdfErrorCode; message: string } }

export type WorkerSuccess = Extract<WorkerResponse, { ok: true }>
export type WorkerFailure = Extract<WorkerResponse, { ok: false }>
