import { useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { Icon } from '../../components/Icon'
import { renderThumbnail, type PDFDocumentProxy } from '../../lib/pdf/render'

export type PageItem = {
  uid: string
  /** 0-based source page index. */
  index: number
  /** Extra rotation applied on top of the page's own, in degrees. */
  rotation: number
}

type PageCardProps = {
  doc: PDFDocumentProxy
  page: PageItem
  position: number
  total: number
  disabled: boolean
  dragging: boolean
  onRotate: (uid: string) => void
  onRemove: (uid: string) => void
  onMove: (uid: string, delta: number) => void
  onDragStart: (position: number) => void
  onDropAt: (position: number) => void
  onDragEnd: () => void
}

export function PageCard({
  doc,
  page,
  position,
  total,
  disabled,
  dragging,
  onRotate,
  onRemove,
  onMove,
  onDragStart,
  onDropAt,
  onDragEnd,
}: PageCardProps) {
  const holderRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)

  // Only render pages that are near the viewport.
  useEffect(() => {
    const holder = holderRef.current
    if (!holder) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    observer.observe(holder)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!visible || !canvas) return
    void renderThumbnail(doc, page.index + 1, canvas, {
      width: 150,
      rotation: page.rotation,
    }).catch(() => {
      // A page that fails to draw simply stays blank; the document itself is fine.
    })
  }, [visible, doc, page.index, page.rotation])

  function handleDragStart(event: DragEvent) {
    event.dataTransfer.effectAllowed = 'move'
    // Firefox needs some data set for the drag to begin.
    event.dataTransfer.setData('text/plain', page.uid)
    onDragStart(position)
  }

  return (
    <li
      className={`page-card${dragging ? ' page-card--dragging' : ''}`}
      draggable={!disabled}
      onDragStart={handleDragStart}
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(event) => {
        event.preventDefault()
        onDropAt(position)
      }}
      onDragEnd={onDragEnd}
    >
      <div className="page-card__canvas" ref={holderRef}>
        <canvas ref={canvasRef} aria-label={`Page ${page.index + 1}`} />
        <span className="page-card__badge">{position + 1}</span>
      </div>

      <div className="page-card__bar">
        <button
          type="button"
          className="icon-button"
          onClick={() => onMove(page.uid, -1)}
          disabled={disabled || position === 0}
          aria-label={`Move page ${position + 1} left`}
        >
          <Icon name="chevron-left" size={14} />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => onMove(page.uid, 1)}
          disabled={disabled || position === total - 1}
          aria-label={`Move page ${position + 1} right`}
        >
          <Icon name="chevron-right" size={14} />
        </button>
        <span className="page-card__source">p{page.index + 1}</span>
        <button
          type="button"
          className="icon-button"
          onClick={() => onRotate(page.uid)}
          disabled={disabled}
          aria-label={`Rotate page ${position + 1}`}
        >
          <Icon name="rotate" size={14} />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => onRemove(page.uid)}
          disabled={disabled}
          aria-label={`Delete page ${position + 1}`}
        >
          <Icon name="trash" size={14} />
        </button>
      </div>
    </li>
  )
}
