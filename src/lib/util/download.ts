import { zipSync } from 'fflate'

/** Trigger a browser download for a blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  // Give the browser a moment to start the download before revoking.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export type ZipEntry = { name: string; data: Uint8Array }

/** A PDF blob from raw bytes. */
export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

/** A Markdown/text blob. */
export function textBlob(text: string, type = 'text/markdown;charset=utf-8'): Blob {
  return new Blob([text], { type })
}

/** Bundle files into a ZIP. PDFs are already compressed, so store without deflate. */
export function zipEntries(entries: ZipEntry[]): Blob {
  const files: Record<string, Uint8Array> = {}
  for (const entry of entries) files[entry.name] = entry.data
  const zipped = zipSync(files, { level: 0 })
  return new Blob([zipped as BlobPart], { type: 'application/zip' })
}

/** Copy text to the clipboard, with a fallback for older/insecure contexts. */
export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.append(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  if (!ok) throw new Error('Copying to the clipboard was blocked by the browser.')
}
