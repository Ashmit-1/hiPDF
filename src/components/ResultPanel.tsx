import { useEffect, useState } from 'react'
import type { ToolResult } from '../app/useWorkspace'
import { copyText, downloadBlob } from '../lib/util/download'
import { Button } from './Button'
import { Icon } from './Icon'

export function ResultPanel({ result }: { result: ToolResult }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  useEffect(() => {
    setCopied(false)
    setCopyError(false)
  }, [result.id])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    try {
      await copyText(result.markdown)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  const isMarkdown = result.tool === 'extract'

  return (
    <section className="result" aria-label="Result">
      <header className="result__head">
        <span className="result__badge" aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
        <div className="result__meta">
          <h2 className="result__title">{result.filename}</h2>
          <p className="result__summary">{result.summary}</p>
        </div>
      </header>

      <div className="result__actions">
        <Button variant="primary" icon="download" onClick={() => downloadBlob(result.blob, result.filename)}>
          Download
        </Button>
        <Button
          icon={copied ? 'check' : 'copy'}
          onClick={handleCopy}
          aria-live="polite"
        >
          {copied ? 'Copied' : copyError ? 'Copy failed' : 'Copy Markdown'}
        </Button>
      </div>

      {isMarkdown ? (
        <details className="result__preview">
          <summary>Preview Markdown</summary>
          <pre>{result.markdown}</pre>
        </details>
      ) : null}
    </section>
  )
}
