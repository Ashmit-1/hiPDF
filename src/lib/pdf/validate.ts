/**
 * File intake checks. Everything is validated *before* a document is parsed,
 * so a huge or bogus file can never take the tab down.
 */
import { PdfError } from './errors'
import { formatBytes } from '../util/format'

export const LIMITS = {
  maxFileBytes: 100 * 1024 * 1024, // 100 MB
  maxFiles: 20,
  maxTotalBytes: 250 * 1024 * 1024, // 250 MB across the queue
  maxPages: 5000,
} as const

const SNIFF_BYTES = 1024
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d] // "%PDF-"

function hasPdfMagic(bytes: Uint8Array): boolean {
  // The spec allows junk before the header, so look anywhere in the first KB.
  const limit = Math.max(0, Math.min(bytes.length, SNIFF_BYTES) - PDF_MAGIC.length)
  for (let start = 0; start <= limit; start += 1) {
    let matched = true
    for (let offset = 0; offset < PDF_MAGIC.length; offset += 1) {
      if (bytes[start + offset] !== PDF_MAGIC[offset]) {
        matched = false
        break
      }
    }
    if (matched) return true
  }
  return false
}

function megabytes(bytes: number): string {
  return formatBytes(bytes)
}

/**
 * Throws a PdfError if the file is empty, too large, or not really a PDF.
 * The magic-byte check is what keeps `.exe`, `.deb`, images and the like out.
 */
export async function assertPdfFile(file: File): Promise<void> {
  if (file.size === 0) {
    throw new PdfError('empty', `"${file.name}" is empty.`)
  }
  if (file.size > LIMITS.maxFileBytes) {
    throw new PdfError(
      'too-large',
      `"${file.name}" is ${megabytes(file.size)}. The limit is ${megabytes(LIMITS.maxFileBytes)} per file.`,
    )
  }

  const head = new Uint8Array(await file.slice(0, SNIFF_BYTES).arrayBuffer())
  if (!hasPdfMagic(head)) {
    throw new PdfError('not-pdf', `"${file.name}" isn't a PDF file.`)
  }
}

/** Queue-level checks: how many files, and how much in total. */
export function assertQueueLimits(existingCount: number, incomingCount: number): void {
  if (existingCount + incomingCount > LIMITS.maxFiles) {
    throw new PdfError('too-many-files', `You can work with up to ${LIMITS.maxFiles} files at once.`)
  }
}

export function assertTotalBytes(existingBytes: number, incomingBytes: number): void {
  const total = existingBytes + incomingBytes
  if (total > LIMITS.maxTotalBytes) {
    throw new PdfError(
      'too-large',
      `That would be ${megabytes(total)} in total. The limit is ${megabytes(LIMITS.maxTotalBytes)}.`,
    )
  }
}
