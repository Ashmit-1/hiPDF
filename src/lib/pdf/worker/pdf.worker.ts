/** Worker entry point: receive a request, run it off the main thread, reply. */
import { toPdfError } from '../errors'
import { inspectPdf, mergePdfs, organizePdf, splitEachPage, splitPdf } from './engine'
import type { WorkerRequest, WorkerResponse } from './protocol'

type WorkerScope = {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null
  postMessage: (message: WorkerResponse, transfer?: Transferable[]) => void
}

const scope = self as unknown as WorkerScope

async function handle(request: WorkerRequest): Promise<[WorkerResponse, Transferable[]]> {
  switch (request.type) {
    case 'inspect': {
      const pageCount = await inspectPdf(request.bytes)
      return [{ id: request.id, ok: true, type: 'inspect', pageCount }, []]
    }
    case 'merge': {
      const bytes = await mergePdfs(request.docs)
      const buffer = bytes.buffer as ArrayBuffer
      return [{ id: request.id, ok: true, type: 'bytes', bytes: buffer }, [buffer]]
    }
    case 'split': {
      const bytes = await splitPdf(request.bytes, request.pages)
      const buffer = bytes.buffer as ArrayBuffer
      return [{ id: request.id, ok: true, type: 'bytes', bytes: buffer }, [buffer]]
    }
    case 'split-each': {
      const files = await splitEachPage(request.bytes)
      const buffers = files.map((file) => file.buffer as ArrayBuffer)
      return [{ id: request.id, ok: true, type: 'files', files: buffers }, buffers]
    }
    case 'organize': {
      const bytes = await organizePdf(request.bytes, request.pages)
      const buffer = bytes.buffer as ArrayBuffer
      return [{ id: request.id, ok: true, type: 'bytes', bytes: buffer }, [buffer]]
    }
  }
}

scope.onmessage = async (event) => {
  const request = event.data
  try {
    const [response, transfer] = await handle(request)
    scope.postMessage(response, transfer)
  } catch (error) {
    const pdfError = toPdfError(error)
    const response: WorkerResponse = {
      id: request.id,
      ok: false,
      error: { code: pdfError.code, message: pdfError.message },
    }
    scope.postMessage(response)
  }
}
