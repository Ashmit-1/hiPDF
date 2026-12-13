import { useMemo, useState } from 'react'
import type { ToolProps } from '../../app/useWorkspace'
import { Button } from '../../components/Button'
import { pdfWorker } from '../../lib/pdf/worker/client'
import { pdfBlob, zipEntries } from '../../lib/util/download'
import { baseName, createId, formatBytes, plural } from '../../lib/util/format'
import { formatPageRanges, parsePageRanges } from '../../lib/util/ranges'

type Mode = 'keep' | 'separate'

export function SplitTool({ files, busy, runTask }: ToolProps) {
  const file = files[0]
  const [mode, setMode] = useState<Mode>('keep')
  const [ranges, setRanges] = useState('')

  const parsed = useMemo(() => {
    if (!ranges.trim()) return null
    return parsePageRanges(ranges, file.pageCount)
  }, [ranges, file.pageCount])

  const keepCount = parsed?.ok ? parsed.pages.length : 0

  function applyPreset(pages: number[]) {
    setRanges(formatPageRanges(pages))
  }

  async function handleSplit() {
    if (!parsed?.ok) return

    await runTask('Splitting document…', async () => {
      const bytes = await file.file.arrayBuffer()

      if (mode === 'separate') {
        const parts = await pdfWorker.splitEach(bytes)
        const base = baseName(file.name)
        const pad = String(parts.length).length
        const entries = parts.map((data, index) => ({
          name: `${base} - page ${String(index + 1).padStart(pad, '0')}.pdf`,
          data,
        }))
        const blob = zipEntries(entries)
        return {
          id: createId(),
          tool: 'split',
          filename: `${base}-pages.zip`,
          blob,
          summary: `${plural(parts.length, 'file')} in a ZIP · ${formatBytes(blob.size)}`,
          markdown: [
            '# Split PDF',
            '',
            `- **Source:** ${file.name}`,
            `- **Output:** ${base}-pages.zip`,
            `- **Files:** ${parts.length} (one page each)`,
            `- **Size:** ${formatBytes(blob.size)}`,
          ].join('\n'),
        }
      }

      const output = await pdfWorker.split(bytes, parsed.pages)
      const blob = pdfBlob(output)
      return {
        id: createId(),
        tool: 'split',
        filename: `${baseName(file.name)}-pages.pdf`,
        blob,
        summary: `${plural(parsed.pages.length, 'page')} kept · ${formatBytes(blob.size)}`,
        markdown: [
          '# Split PDF',
          '',
          `- **Source:** ${file.name}`,
          `- **Pages kept:** ${formatPageRanges(parsed.pages)}`,
          `- **Count:** ${plural(parsed.pages.length, 'page')}`,
          `- **Size:** ${formatBytes(blob.size)}`,
        ].join('\n'),
      }
    })
  }

  const disabled = mode === 'keep' ? !parsed?.ok : false

  return (
    <div className="tool">
      <div className="tool__head">
        <h2>Split</h2>
        <p>
          {file.name} · {plural(file.pageCount, 'page')}
        </p>
      </div>

      <div className="segmented" role="radiogroup" aria-label="Split mode">
        <button
          type="button"
          role="radio"
          aria-checked={mode === 'keep'}
          className={`segmented__option${mode === 'keep' ? ' segmented__option--active' : ''}`}
          onClick={() => setMode('keep')}
        >
          Keep selected pages
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={mode === 'separate'}
          className={`segmented__option${mode === 'separate' ? ' segmented__option--active' : ''}`}
          onClick={() => setMode('separate')}
        >
          One file per page
        </button>
      </div>

      {mode === 'keep' ? (
        <div className="field">
          <label className="field__label" htmlFor="split-ranges">
            Pages to keep
          </label>
          <input
            id="split-ranges"
            className="input"
            value={ranges}
            onChange={(event) => setRanges(event.target.value)}
            placeholder={`e.g. 1-3, 7, 10-${Math.min(file.pageCount, 12)}`}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(parsed && !parsed.ok)}
            aria-describedby="split-help"
          />
          <div className="chips">
            <button type="button" className="chip" onClick={() => applyPreset(Array.from({ length: file.pageCount }, (_, i) => i))}>
              All
            </button>
            <button type="button" className="chip" onClick={() => applyPreset(Array.from({ length: file.pageCount }, (_, i) => i).filter((i) => i % 2 === 0))}>
              Odd
            </button>
            <button type="button" className="chip" onClick={() => applyPreset(Array.from({ length: file.pageCount }, (_, i) => i).filter((i) => i % 2 === 1))}>
              Even
            </button>
          </div>
          <p id="split-help" className={`field__hint${parsed && !parsed.ok ? ' field__hint--error' : ''}`}>
            {parsed && !parsed.ok
              ? parsed.error
              : parsed?.ok
                ? `${plural(keepCount, 'page')} selected`
                : 'Use commas and ranges, like 1-3, 7, 10-12.'}
          </p>
        </div>
      ) : (
        <p className="tool__note">
          Every page becomes its own PDF, delivered as a ZIP with {file.pageCount} files.
        </p>
      )}

      <div className="tool__actions">
        <Button variant="primary" icon="check" loading={busy} disabled={disabled} onClick={handleSplit}>
          {mode === 'separate' ? `Split into ${file.pageCount} files` : 'Extract pages'}
        </Button>
      </div>
    </div>
  )
}
