import { useCallback, useEffect, useState } from 'react'
import type { ToolProps } from '../../app/useWorkspace'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Spinner } from '../../components/Spinner'
import { PdfError, toPdfError } from '../../lib/pdf/errors'
import { openDocument, type OpenDocument, type PDFDocumentProxy } from '../../lib/pdf/render'
import { pdfWorker } from '../../lib/pdf/worker/client'
import { pdfBlob } from '../../lib/util/download'
import { createId, formatBytes, plural } from '../../lib/util/format'
import { PageCard, type PageItem } from './PageCard'

const PAGE_CHUNK = 60

function toItems(count: number): PageItem[] {
  return Array.from({ length: count }, (_, index) => ({
    uid: `p${index}`,
    index,
    rotation: 0,
  }))
}

export function OrganizeTool({ files, busy, runTask }: ToolProps) {
  const file = files[0]
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [items, setItems] = useState<PageItem[]>([])
  const [original, setOriginal] = useState<PageItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<PdfError | null>(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_CHUNK)
  const [dragging, setDragging] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    let opened: OpenDocument | null = null

    setDoc(null)
    setItems([])
    setLoadError(null)
    setLoading(true)
    setVisibleCount(PAGE_CHUNK)

    void (async () => {
      const bytes = await file.file.arrayBuffer()
      const handle = await openDocument(bytes)
      if (cancelled) {
        await handle.close()
        return
      }
      opened = handle
      setDoc(handle.doc)
      const initial = toItems(handle.doc.numPages)
      setItems(initial)
      setOriginal(initial)
      setLoading(false)
    })().catch((error: unknown) => {
      if (cancelled) return
      setLoadError(toPdfError(error))
      setLoading(false)
    })

    return () => {
      cancelled = true
      void opened?.close()
    }
  }, [file])

  const rotate = useCallback((uid: string) => {
    setItems((current) =>
      current.map((item) =>
        item.uid === uid ? { ...item, rotation: (item.rotation + 90) % 360 } : item,
      ),
    )
  }, [])

  const remove = useCallback((uid: string) => {
    setItems((current) => current.filter((item) => item.uid !== uid))
  }, [])

  const move = useCallback((uid: string, delta: number) => {
    setItems((current) => {
      const index = current.findIndex((item) => item.uid === uid)
      const target = index + delta
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }, [])

  const reorder = useCallback((from: number, to: number) => {
    setItems((current) => {
      if (from === to || from < 0 || to < 0 || from >= current.length || to >= current.length) {
        return current
      }
      const next = [...current]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }, [])

  function reset() {
    setItems(original)
  }

  async function handleApply() {
    if (!doc || items.length === 0) return
    const refs = items.map((item) => ({ index: item.index, rotation: item.rotation }))

    await runTask('Rebuilding document…', async () => {
      const bytes = await file.file.arrayBuffer()
      const output = await pdfWorker.organize(bytes, refs)
      const blob = pdfBlob(output)

      return {
        id: createId(),
        tool: 'organize',
        filename: `${file.name.replace(/\.pdf$/i, '')}-organized.pdf`,
        blob,
        summary: `${plural(items.length, 'page')} · ${formatBytes(blob.size)}`,
        markdown: [
          '# Organized PDF',
          '',
          `- **Source:** ${file.name}`,
          `- **Pages:** ${items.length}`,
          `- **Size:** ${formatBytes(blob.size)}`,
          '',
          '## Page order',
          '',
          items
            .map((item, index) => `${index + 1}. page ${item.index + 1}${item.rotation ? ` (rotated ${item.rotation}°)` : ''}`)
            .join('\n'),
        ].join('\n'),
      }
    })
  }

  if (loadError) {
    return (
      <div className="tool">
        <Alert>{loadError.message}</Alert>
      </div>
    )
  }

  const removed = doc ? doc.numPages - items.length : 0

  return (
    <div className="tool">
      <div className="tool__head tool__head--row">
        <div>
          <h2>Organize</h2>
          <p>
            Drag to reorder · {plural(items.length, 'page')}
            {removed > 0 ? ` · ${removed} removed` : ''}
          </p>
        </div>
        <div className="tool__actions tool__actions--inline">
          <Button size="sm" onClick={reset} disabled={busy || loading}>
            Reset
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon="check"
            loading={busy}
            disabled={loading || items.length === 0}
            onClick={handleApply}
          >
            Apply
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="tool__loading">
          <Spinner /> <span>Opening document…</span>
        </div>
      ) : (
        <>
          <ul className="pages">
            {items.slice(0, visibleCount).map((item, position) => (
              <PageCard
                key={item.uid}
                doc={doc!}
                page={item}
                position={position}
                total={items.length}
                disabled={Boolean(busy)}
                dragging={dragging === position}
                onRotate={rotate}
                onRemove={remove}
                onMove={move}
                onDragStart={setDragging}
                onDropAt={(target) => {
                  if (dragging !== null) reorder(dragging, target)
                  setDragging(null)
                }}
                onDragEnd={() => setDragging(null)}
              />
            ))}
          </ul>

          {visibleCount < items.length ? (
            <Button
              className="pages__more"
              onClick={() => setVisibleCount((count) => count + PAGE_CHUNK)}
            >
              Show {Math.min(PAGE_CHUNK, items.length - visibleCount)} more pages
            </Button>
          ) : null}
        </>
      )}
    </div>
  )
}
