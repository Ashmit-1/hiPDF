import { useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { Icon } from '../../components/Icon'
import { LIMITS } from '../../lib/pdf/validate'
import { formatBytes } from '../../lib/util/format'

type UploadZoneProps = {
  onFiles: (files: File[]) => void
  busy: boolean
  compact: boolean
}

export function UploadZone({ onFiles, busy, compact }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  // dragenter/dragleave fire for every child element, so count them.
  const depth = useRef(0)

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    const files = Array.from(event.dataTransfer.files)
    if (files.length > 0) onFiles(files)
  }

  return (
    <div
      className={`drop${dragging ? ' drop--dragging' : ''}${compact ? ' drop--compact' : ''}`}
      onDragEnter={(event) => {
        event.preventDefault()
        depth.current += 1
        setDragging(true)
      }}
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'copy'
      }}
      onDragLeave={(event) => {
        event.preventDefault()
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging(false)
      }}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          if (files.length > 0) onFiles(files)
          event.target.value = ''
        }}
      />

      <button
        type="button"
        className="drop__area"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        <span className="drop__icon" aria-hidden="true">
          <Icon name="upload" size={compact ? 18 : 22} />
        </span>
        <span className="drop__text">
          <span className="drop__title">{compact ? 'Add more PDFs' : 'Drop PDFs here'}</span>
          <span className="drop__hint">
            or <span className="drop__browse">choose a file</span> · up to{' '}
            {formatBytes(LIMITS.maxFileBytes)} each
          </span>
        </span>
      </button>
    </div>
  )
}
