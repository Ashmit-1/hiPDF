/**
 * pdf.js is used for reading: page thumbnails and text extraction.
 * It owns its own worker for parsing; rendering stays small and lazy.
 */
import * as pdfjs from 'pdfjs-dist'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { PdfError, toPdfError } from './errors'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export type { PDFDocumentProxy }

export type OpenDocument = {
  doc: PDFDocumentProxy
  /** Release the document and its worker-side resources. */
  close: () => Promise<void>
}

/**
 * Open a document for reading.
 * `data` is handed to pdf.js, which may transfer it: pass a copy if you still need it.
 */
export async function openDocument(data: ArrayBuffer): Promise<OpenDocument> {
  try {
    const task = pdfjs.getDocument({
      data: new Uint8Array(data),
      useSystemFonts: true,
    })
    const doc = await task.promise
    return {
      doc,
      close: async () => {
        try {
          await task.destroy()
        } catch {
          // Already destroyed is fine.
        }
      },
    }
  } catch (error) {
    throw toPdfError(error)
  }
}

/** Render cap: a huge document should never queue dozens of canvases at once. */
const MAX_CONCURRENT_RENDERS = 3
let activeRenders = 0
const waiting: (() => void)[] = []

async function withRenderSlot<T>(work: () => Promise<T>): Promise<T> {
  if (activeRenders >= MAX_CONCURRENT_RENDERS) {
    await new Promise<void>((resolve) => waiting.push(resolve))
  }
  activeRenders += 1
  try {
    return await work()
  } finally {
    activeRenders -= 1
    waiting.shift()?.()
  }
}

export type ThumbnailOptions = {
  /** CSS pixels the page should be wide. */
  width: number
  /** Extra rotation on top of the page's own, in degrees. */
  rotation?: number
}

/**
 * Draw one page into a canvas, sized for the device pixel ratio.
 * Returns the canvas' CSS height so layouts can reserve space.
 */
export async function renderThumbnail(
  doc: PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  { width, rotation = 0 }: ThumbnailOptions,
): Promise<number> {
  return withRenderSlot(async () => {
    const page = await doc.getPage(pageNumber)
    const pageRotation = (page.rotate + rotation + 360) % 360
    const base = page.getViewport({ scale: 1, rotation: pageRotation })
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const scale = (width * dpr) / base.width
    const viewport = page.getViewport({ scale, rotation: pageRotation })

    canvas.width = Math.max(1, Math.floor(viewport.width))
    canvas.height = Math.max(1, Math.floor(viewport.height))
    canvas.style.width = `${Math.round(viewport.width / dpr)}px`
    canvas.style.height = `${Math.round(viewport.height / dpr)}px`

    let task: RenderTask | null = null
    try {
      task = page.render({ canvas, viewport })
      await task.promise
    } catch (error) {
      // Cancelled renders are expected when pages scroll out of view.
      if (error instanceof Error && error.name === 'RenderingCancelledException') return 0
      throw new PdfError('corrupt', 'This page could not be displayed.')
    } finally {
      page.cleanup()
    }
    return Math.round(viewport.height / dpr)
  })
}
