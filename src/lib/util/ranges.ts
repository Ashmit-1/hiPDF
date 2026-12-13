/**
 * Page range parsing: "1-3, 7, 10-12", open ended "5-" or "-3", and single pages.
 * Pages are 1-based in the UI and 0-based in the returned array.
 */

export type RangeResult = { ok: true; pages: number[] } | { ok: false; error: string; at?: string }

export function parsePageRanges(input: string, pageCount: number): RangeResult {
  const trimmed = input.trim()
  if (!trimmed) {
    return { ok: false, error: 'Enter at least one page or range.' }
  }

  const pages = new Set<number>()
  const tokens = trimmed.split(',')

  for (const raw of tokens) {
    const token = raw.trim()
    if (!token) continue

    const match = /^(\d+)?\s*(?:-\s*(\d*))?$/.exec(token)
    if (!match) {
      return { ok: false, error: `"${token}" isn't a page or range.`, at: token }
    }

    const [, startRaw, endRaw] = match
    const isRange = token.includes('-')

    let start: number
    let end: number

    if (!isRange) {
      if (!startRaw) return { ok: false, error: `"${token}" isn't a page number.`, at: token }
      start = end = Number(startRaw)
    } else {
      start = startRaw ? Number(startRaw) : 1
      end = endRaw ? Number(endRaw) : pageCount
    }

    if (!Number.isInteger(start) || start < 1) {
      return { ok: false, error: `Page numbers start at 1 ("${token}").`, at: token }
    }
    if (end < start) {
      return { ok: false, error: `"${token}" ends before it starts.`, at: token }
    }
    if (end > pageCount) {
      return {
        ok: false,
        error: `This document has ${pageCount} pages, so "${token}" is out of range.`,
        at: token,
      }
    }

    for (let page = start; page <= end; page += 1) pages.add(page - 1)
  }

  if (pages.size === 0) {
    return { ok: false, error: 'No pages selected.' }
  }

  return { ok: true, pages: [...pages].sort((a, b) => a - b) }
}

/** Compact a list of 0-based pages back into "1-3, 7" (1-based display). */
export function formatPageRanges(pages: number[]): string {
  if (pages.length === 0) return ''
  const sorted = [...pages].sort((a, b) => a - b)
  const parts: string[] = []
  let start = sorted[0]
  let previous = sorted[0]

  const flush = () => {
    const from = start + 1
    const to = previous + 1
    parts.push(from === to ? `${from}` : `${from}-${to}`)
  }

  for (const page of sorted.slice(1)) {
    if (page === previous + 1) {
      previous = page
      continue
    }
    flush()
    start = page
    previous = page
  }
  flush()
  return parts.join(', ')
}
