/** Text extraction with pdf.js, converted into positioned chunks for Markdown. */
import type { PDFDocumentProxy } from './render'
import type { TextChunk } from '../util/markdown'

export type ExtractProgress = (done: number, total: number) => void

/** Lets the browser paint between pages so a long document never freezes the tab. */
function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

export async function extractTextChunks(
  doc: PDFDocumentProxy,
  onProgress?: ExtractProgress,
): Promise<TextChunk[][]> {
  const pages: TextChunk[][] = []

  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber)
    const content = await page.getTextContent()
    const chunks: TextChunk[] = []

    for (const item of content.items) {
      if (!('str' in item) || !item.str) continue
      const transform = item.transform
      chunks.push({
        str: item.str,
        x: transform[4],
        y: transform[5],
        width: item.width,
        height: item.height || Math.hypot(transform[2], transform[3]) || 10,
      })
    }

    pages.push(chunks)
    page.cleanup()
    onProgress?.(pageNumber, doc.numPages)
    await yieldToBrowser()
  }

  return pages
}
