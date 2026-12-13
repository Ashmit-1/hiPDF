/**
 * Pure pdf-lib operations. No DOM, no messaging: this is the part that is easy
 * to reason about (and to test) in isolation.
 */
import { degrees, PDFDocument } from 'pdf-lib'
import type { PageRef } from './protocol'

const LOAD_OPTIONS = { updateMetadata: false } as const
const SAVE_OPTIONS = { useObjectStreams: true } as const

async function load(bytes: ArrayBuffer): Promise<PDFDocument> {
  return PDFDocument.load(bytes, LOAD_OPTIONS)
}

function stamp(document: PDFDocument): void {
  document.setProducer('Folio')
  document.setCreator('Folio')
}

export async function inspectPdf(bytes: ArrayBuffer): Promise<number> {
  const document = await load(bytes)
  return document.getPageCount()
}

/** Concatenate documents, in the order given. */
export async function mergePdfs(docs: ArrayBuffer[]): Promise<Uint8Array> {
  if (docs.length === 0) throw new Error('Nothing to merge.')

  const output = await PDFDocument.create()
  for (const bytes of docs) {
    const source = await load(bytes)
    const pages = await output.copyPages(source, source.getPageIndices())
    for (const page of pages) output.addPage(page)
  }
  stamp(output)
  return output.save(SAVE_OPTIONS)
}

/** Keep only `pages` (0-based), in the order given. */
export async function splitPdf(bytes: ArrayBuffer, pages: number[]): Promise<Uint8Array> {
  if (pages.length === 0) throw new Error('No pages selected.')

  const source = await load(bytes)
  const output = await PDFDocument.create()
  const copied = await output.copyPages(source, pages)
  for (const page of copied) output.addPage(page)
  stamp(output)
  return output.save(SAVE_OPTIONS)
}

/** One single-page document per page, in page order. */
export async function splitEachPage(bytes: ArrayBuffer): Promise<Uint8Array[]> {
  const source = await load(bytes)
  const results: Uint8Array[] = []

  for (let index = 0; index < source.getPageCount(); index += 1) {
    const single = await PDFDocument.create()
    const [page] = await single.copyPages(source, [index])
    single.addPage(page)
    stamp(single)
    results.push(await single.save(SAVE_OPTIONS))
  }

  return results
}

/** Rebuild a document from an explicit page list, applying extra rotation. */
export async function organizePdf(bytes: ArrayBuffer, pages: PageRef[]): Promise<Uint8Array> {
  if (pages.length === 0) throw new Error('The document would have no pages left.')

  const source = await load(bytes)
  const output = await PDFDocument.create()
  const copied = await output.copyPages(
    source,
    pages.map((page) => page.index),
  )

  copied.forEach((page, position) => {
    const extra = pages[position].rotation
    if (extra) {
      page.setRotation(degrees((page.getRotation().angle + extra + 360) % 360))
    }
    output.addPage(page)
  })

  stamp(output)
  return output.save(SAVE_OPTIONS)
}
