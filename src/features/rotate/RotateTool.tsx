import { useMemo, useState } from 'react'
import type { ToolProps } from '../../app/useWorkspace'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { pdfWorker } from '../../lib/pdf/worker/client'
import { pdfBlob } from '../../lib/util/download'
import { baseName, createId, formatBytes, plural } from '../../lib/util/format'
import { formatPageRanges, parsePageRanges } from '../../lib/util/ranges'

/** Degrees added to each page. PDF page rotation is clockwise. */
type Turn = 90 | 180 | 270

const TURNS: { value: Turn; label: string; short: string }[] = [
  { value: 270, label: 'Left 90°', short: 'counter-clockwise' },
  { value: 90, label: 'Right 90°', short: 'clockwise' },
  { value: 180, label: '180°', short: 'upside down' },
]

export function RotateTool({ files, busy, runTask }: ToolProps) {
  const file = files[0]
  const [turn, setTurn] = useState<Turn>(90)
  const [ranges, setRanges] = useState('')

  const parsed = useMemo(() => {
    if (!ranges.trim()) return null
    return parsePageRanges(ranges, file.pageCount)
  }, [ranges, file.pageCount])

  const allPages = useMemo(
    () => Array.from({ length: file.pageCount }, (_, index) => index),
    [file.pageCount],
  )

  const selected = parsed === null ? allPages : parsed.ok ? parsed.pages : []
  const invalid = parsed !== null && !parsed.ok
  const turnLabel = TURNS.find((option) => option.value === turn) ?? TURNS[1]

  async function handleRotate() {
    if (invalid || selected.length === 0) return

    const targets = new Set(selected)
    const refs = allPages.map((index) => ({
      index,
      rotation: targets.has(index) ? turn : 0,
    }))

    await runTask('Rotating pages…', async () => {
      const bytes = await file.file.arrayBuffer()
      const output = await pdfWorker.organize(bytes, refs)
      const blob = pdfBlob(output)

      return {
        id: createId(),
        tool: 'rotate',
        filename: `${baseName(file.name)}-rotated.pdf`,
        blob,
        summary: `${plural(selected.length, 'page')} turned ${turnLabel.short} · ${formatBytes(blob.size)}`,
        markdown: [
          '# Rotated PDF',
          '',
          `- **Source:** ${file.name}`,
          `- **Pages:** ${parsed === null ? 'all' : formatPageRanges(selected)} (${selected.length} of ${file.pageCount})`,
          `- **Rotation:** ${turn}° ${turnLabel.short}`,
          `- **Size:** ${formatBytes(blob.size)}`,
        ].join('\n'),
      }
    })
  }

  return (
    <div className="tool">
      <div className="tool__head">
        <h2>Rotate</h2>
        <p>
          {file.name} · {plural(file.pageCount, 'page')}
        </p>
      </div>

      <div className="rotate-row">
        <div className="segmented" role="radiogroup" aria-label="Rotation">
          {TURNS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={turn === option.value}
              className={`segmented__option${turn === option.value ? ' segmented__option--active' : ''}`}
              onClick={() => setTurn(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <span
          className="turn-preview"
          style={{ transform: `rotate(${turn}deg)` }}
          aria-hidden="true"
        >
          <Icon name="file" size={22} />
        </span>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="rotate-ranges">
          Pages <span className="field__optional">optional</span>
        </label>
        <input
          id="rotate-ranges"
          className="input"
          value={ranges}
          onChange={(event) => setRanges(event.target.value)}
          placeholder="All pages"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby="rotate-help"
        />
        <p
          id="rotate-help"
          className={`field__hint${invalid ? ' field__hint--error' : ''}`}
        >
          {parsed && !parsed.ok
            ? parsed.error
            : parsed?.ok
              ? `${plural(selected.length, 'page')} selected`
              : 'Leave empty to rotate every page, or use ranges like 1-3, 7.'}
        </p>
      </div>

      <div className="tool__actions">
        <Button
          variant="primary"
          icon="rotate"
          loading={busy}
          disabled={invalid || selected.length === 0}
          onClick={handleRotate}
        >
          Rotate {plural(selected.length, 'page')} {turnLabel.label.toLowerCase()}
        </Button>
      </div>
    </div>
  )
}
