/**
 * Turns positioned text chunks (as reported by pdf.js) into readable Markdown.
 * Pure functions: no PDF library involved, which keeps this easy to reason about.
 */

export type TextChunk = {
  str: string
  /** Left edge of the chunk, in PDF user units. */
  x: number
  /** Baseline, in PDF user units (grows upward). */
  y: number
  width: number
  height: number
}

type Line = {
  y: number
  height: number
  items: TextChunk[]
}

const BULLET = /^[•·▪◦‣⁃]\s*/
const DASH = /^[-–—]\s+/
const NUMBERED = /^\d{1,3}[.)]\s+/
const MAX_HEADING_LENGTH = 120

function groupLines(chunks: TextChunk[]): Line[] {
  const usable = chunks.filter((chunk) => chunk.str.trim().length > 0)
  const sorted = [...usable].sort((a, b) => b.y - a.y || a.x - b.x)
  const lines: Line[] = []

  for (const chunk of sorted) {
    const tolerance = Math.max(2, chunk.height * 0.5)
    const line = lines.find((candidate) => Math.abs(candidate.y - chunk.y) <= tolerance)
    if (line) {
      line.items.push(chunk)
      line.height = Math.max(line.height, chunk.height)
    } else {
      lines.push({ y: chunk.y, height: chunk.height, items: [chunk] })
    }
  }

  return lines
}

function lineText(line: Line): string {
  const items = [...line.items].sort((a, b) => a.x - b.x)
  let text = ''
  let previousEnd: number | null = null

  for (const item of items) {
    const gap = previousEnd === null ? 0 : item.x - previousEnd
    const needsSpace =
      text.length > 0 && gap > item.height * 0.2 && !text.endsWith(' ') && !item.str.startsWith(' ')

    text += (needsSpace ? ' ' : '') + item.str
    previousEnd = item.x + item.width
  }

  return text.replace(/[ \t]+/g, ' ').trim()
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
}

/** One page's worth of chunks -> Markdown-ish text. */
export function pageToMarkdown(chunks: TextChunk[]): string {
  const lines = groupLines(chunks)
  if (lines.length === 0) return ''

  const bodyHeight = median(lines.map((line) => line.height)) || 1
  const blocks: string[] = []
  let paragraph: string[] = []
  let previous: Line | null = null

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push(paragraph.join('\n'))
      paragraph = []
    }
  }

  for (const line of lines) {
    const text = lineText(line)
    if (!text) continue

    // A big vertical gap means a new block of text rather than a wrapped line.
    if (previous && previous.y - line.y > Math.max(previous.height, line.height) * 1.7) {
      flush()
    }

    const ratio = line.height / bodyHeight
    const isShort = text.length <= MAX_HEADING_LENGTH
    const heading =
      isShort && ratio >= 1.55 ? '#' : isShort && ratio >= 1.22 && !/^[.,;:!?]/.test(text) ? '##' : null

    if (heading) {
      flush()
      blocks.push(`${heading} ${text}`)
    } else if (BULLET.test(text) || DASH.test(text)) {
      paragraph.push(`- ${text.replace(BULLET, '').replace(DASH, '')}`)
    } else if (NUMBERED.test(text)) {
      paragraph.push(text)
    } else {
      paragraph.push(text)
    }

    previous = line
  }

  flush()
  return blocks.join('\n\n')
}

/** Whole document -> one Markdown string, page by page. */
export function documentToMarkdown(pages: TextChunk[][]): string {
  return pages
    .map((page) => pageToMarkdown(page))
    .filter((page) => page.trim().length > 0)
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
