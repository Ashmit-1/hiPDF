/** A typed failure, so the UI can explain what happened instead of "something went wrong". */

export type PdfErrorCode =
  | 'not-pdf'
  | 'empty'
  | 'too-large'
  | 'too-many-files'
  | 'encrypted'
  | 'corrupt'
  | 'unsupported'
  | 'cancelled'
  | 'worker'
  | 'unknown'

export class PdfError extends Error {
  readonly code: PdfErrorCode

  constructor(code: PdfErrorCode, message: string) {
    super(message)
    this.name = 'PdfError'
    this.code = code
  }
}

export function isPdfError(value: unknown): value is PdfError {
  return value instanceof PdfError
}

/** Normalise anything thrown by pdf-lib, pdf.js or a worker into a PdfError. */
export function toPdfError(value: unknown): PdfError {
  if (isPdfError(value)) return value
  if (value && typeof value === 'object' && 'code' in value) {
    const { code, message } = value as { code: PdfErrorCode; message?: string }
    return new PdfError(code, message ?? 'The document could not be processed.')
  }

  const name = value instanceof Error ? value.name : ''
  const message = value instanceof Error ? value.message : String(value)

  if (name === 'EncryptedPDFError' || name === 'PasswordException') {
    return new PdfError(
      'encrypted',
      'This PDF is password protected. Unlock it first, then try again.',
    )
  }
  if (name === 'InvalidPDFException' || name === 'InvalidPDFError') {
    return new PdfError('corrupt', 'This file looks like a PDF but could not be read.')
  }
  if (name === 'AbortError') {
    return new PdfError('cancelled', 'Cancelled.')
  }
  return new PdfError('unknown', message || 'Something went wrong while processing the document.')
}
