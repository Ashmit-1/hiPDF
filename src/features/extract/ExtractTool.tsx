import type { ToolProps } from '../../app/useWorkspace'
import { Button } from '../../components/Button'
import { PdfError } from '../../lib/pdf/errors'
import { openDocument } from '../../lib/pdf/render'
import { extractTextChunks } from '../../lib/pdf/text'
import { textBlob } from '../../lib/util/download'
import { baseName, createId, plural } from '../../lib/util/format'
import { documentToMarkdown } from '../../lib/util/markdown'

export function ExtractTool({ files, busy, runTask }: ToolProps) {
  const file = files[0]

  async function handleExtract() {
    await runTask('Reading document…', async (onProgress) => {
      const bytes = await file.file.arrayBuffer()
      const { doc, close } = await openDocument(bytes)

      try {
        const pages = await extractTextChunks(doc, (done, total) =>
          onProgress(`Extracting text · page ${done} of ${total}`),
        )
        const markdown = documentToMarkdown(pages)

        if (!markdown.trim()) {
          throw new PdfError(
            'unsupported',
            'No selectable text was found. This looks like a scanned document, which needs OCR.',
          )
        }

        return {
          id: createId(),
          tool: 'extract',
          filename: `${baseName(file.name)}.md`,
          blob: textBlob(markdown),
          summary: `${plural(pages.length, 'page')} · ${markdown.length.toLocaleString()} characters`,
          markdown,
        }
      } finally {
        await close()
      }
    })
  }

  return (
    <div className="tool">
      <div className="tool__head">
        <h2>Extract text</h2>
        <p>
          {file.name} · {plural(file.pageCount, 'page')}
        </p>
      </div>

      <p className="tool__note">
        Text is pulled out page by page and shaped into Markdown. Scanned images of text
        can&apos;t be extracted without OCR.
      </p>

      <div className="tool__actions">
        <Button variant="primary" icon="check" loading={busy} onClick={handleExtract}>
          Extract as Markdown
        </Button>
      </div>
    </div>
  )
}
