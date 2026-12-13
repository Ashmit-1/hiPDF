import { useEffect, useState } from 'react'
import type { ToolProps } from '../../app/useWorkspace'
import { Button, IconButton } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { pdfWorker } from '../../lib/pdf/worker/client'
import { pdfBlob } from '../../lib/util/download'
import { createId, formatBytes, plural } from '../../lib/util/format'

export function MergeTool({ files, busy, runTask }: ToolProps) {
  const [order, setOrder] = useState<string[]>(() => files.map((file) => file.id))

  // Keep the queue in sync without dropping a user's ordering.
  useEffect(() => {
    setOrder((current) => {
      const ids = files.map((file) => file.id)
      const kept = current.filter((id) => ids.includes(id))
      const added = ids.filter((id) => !kept.includes(id))
      return [...kept, ...added]
    })
  }, [files])

  const ordered = order
    .map((id) => files.find((file) => file.id === id))
    .filter((file): file is NonNullable<typeof file> => Boolean(file))

  function move(index: number, delta: number) {
    setOrder((current) => {
      const target = index + delta
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function handleMerge() {
    await runTask('Merging documents…', async () => {
      const docs: ArrayBuffer[] = []
      for (const entry of ordered) docs.push(await entry.file.arrayBuffer())

      const bytes = await pdfWorker.merge(docs)
      const blob = pdfBlob(bytes)
      const pages = ordered.reduce((sum, file) => sum + file.pageCount, 0)

      return {
        id: createId(),
        tool: 'merge',
        filename: 'merged.pdf',
        blob,
        summary: `${plural(ordered.length, 'document')} · ${plural(pages, 'page')} · ${formatBytes(blob.size)}`,
        markdown: [
          '# Merged PDF',
          '',
          `- **Output:** merged.pdf`,
          `- **Sources:** ${plural(ordered.length, 'document')}`,
          `- **Pages:** ${pages}`,
          `- **Size:** ${formatBytes(blob.size)}`,
          '',
          '## Source files',
          '',
          ...ordered.map((file, index) => `${index + 1}. ${file.name} (${plural(file.pageCount, 'page')})`),
        ].join('\n'),
      }
    })
  }

  return (
    <div className="tool">
      <div className="tool__head">
        <h2>Merge</h2>
        <p>Combine the documents below into one PDF. The order matters.</p>
      </div>

      <ol className="queue">
        {ordered.map((file, index) => (
          <li key={file.id} className="queue__item">
            <span className="queue__index">{index + 1}</span>
            <span className="queue__name" title={file.name}>
              {file.name}
            </span>
            <span className="queue__meta">{plural(file.pageCount, 'page')}</span>
            <span className="queue__moves">
              <IconButton
                label="Move up"
                icon="chevron-up"
                size="sm"
                disabled={busy || index === 0}
                onClick={() => move(index, -1)}
              />
              <IconButton
                label="Move down"
                icon="chevron-down"
                size="sm"
                disabled={busy || index === ordered.length - 1}
                onClick={() => move(index, 1)}
              />
            </span>
          </li>
        ))}
      </ol>

      <div className="tool__actions">
        <Button
          variant="primary"
          icon="check"
          loading={busy}
          disabled={ordered.length < 2}
          onClick={handleMerge}
        >
          Merge {ordered.length} PDFs
        </Button>
        <span className="tool__note">
          <Icon name="file" size={14} /> Output is a single PDF
        </span>
      </div>
    </div>
  )
}
