/**
 * Main-thread handle on the PDF worker.
 *
 * Every call takes ownership of the buffers it is given (they are transferred,
 * which detaches them), so callers must pass copies if they still need the bytes.
 */
import { PdfError, toPdfError } from '../errors'
import type { PageRef, WorkerRequest, WorkerResponse, WorkerSuccess } from './protocol'

type Pending = {
  resolve: (response: WorkerSuccess) => void
  reject: (error: unknown) => void
}

export class PdfWorkerClient {
  private worker: Worker | null = null
  private pending = new Map<number, Pending>()
  private nextId = 1

  private ensureWorker(): Worker {
    if (this.worker) return this.worker

    const worker = new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.handle(event.data)
    worker.onerror = (event) => {
      event.preventDefault()
      this.failAll(new PdfError('worker', event.message || 'The PDF engine stopped unexpectedly.'))
      this.reset()
    }
    this.worker = worker
    return worker
  }

  private handle(response: WorkerResponse): void {
    const pending = this.pending.get(response.id)
    if (!pending) return
    this.pending.delete(response.id)
    if (response.ok) pending.resolve(response)
    else pending.reject(new PdfError(response.error.code, response.error.message))
  }

  private failAll(error: unknown): void {
    for (const pending of this.pending.values()) pending.reject(error)
    this.pending.clear()
  }

  private reset(): void {
    this.worker?.terminate()
    this.worker = null
  }

  private send(
    request: WorkerRequest,
    transfer: Transferable[] = [],
  ): Promise<WorkerSuccess> {
    const worker = this.ensureWorker()
    return new Promise((resolve, reject) => {
      this.pending.set(request.id, { resolve, reject })
      try {
        worker.postMessage(request, transfer)
      } catch (error) {
        this.pending.delete(request.id)
        reject(toPdfError(error))
      }
    })
  }

  /** Page count of a document. Takes ownership of `bytes`. */
  async inspect(bytes: ArrayBuffer): Promise<number> {
    const response = await this.send({ id: this.nextId++, type: 'inspect', bytes }, [bytes])
    if (response.type !== 'inspect') throw new PdfError('worker', 'Unexpected worker response.')
    return response.pageCount
  }

  /** Takes ownership of every buffer in `docs`. */
  async merge(docs: ArrayBuffer[]): Promise<Uint8Array> {
    const response = await this.send({ id: this.nextId++, type: 'merge', docs }, docs)
    if (response.type !== 'bytes') throw new PdfError('worker', 'Unexpected worker response.')
    return new Uint8Array(response.bytes)
  }

  /** Takes ownership of `bytes`. */
  async split(bytes: ArrayBuffer, pages: number[]): Promise<Uint8Array> {
    const response = await this.send({ id: this.nextId++, type: 'split', bytes, pages }, [bytes])
    if (response.type !== 'bytes') throw new PdfError('worker', 'Unexpected worker response.')
    return new Uint8Array(response.bytes)
  }

  /** Takes ownership of `bytes`. */
  async splitEach(bytes: ArrayBuffer): Promise<Uint8Array[]> {
    const response = await this.send({ id: this.nextId++, type: 'split-each', bytes }, [bytes])
    if (response.type !== 'files') throw new PdfError('worker', 'Unexpected worker response.')
    return response.files.map((file) => new Uint8Array(file))
  }

  /** Takes ownership of `bytes`. */
  async organize(bytes: ArrayBuffer, pages: PageRef[]): Promise<Uint8Array> {
    const response = await this.send({ id: this.nextId++, type: 'organize', bytes, pages }, [bytes])
    if (response.type !== 'bytes') throw new PdfError('worker', 'Unexpected worker response.')
    return new Uint8Array(response.bytes)
  }

  /** Abandon in-flight work. The worker is recreated on the next call. */
  cancel(): void {
    if (this.pending.size === 0) return
    this.failAll(new PdfError('cancelled', 'Cancelled.'))
    this.reset()
  }

  dispose(): void {
    this.failAll(new PdfError('cancelled', 'Cancelled.'))
    this.reset()
  }
}

/** One worker shared by the whole app; it is cheap to keep and expensive to spawn. */
export const pdfWorker = new PdfWorkerClient()
