/** The hiPDF mark: a document with a folded corner and the "hi" glyph. */
export function BrandMark({ large = false }: { large?: boolean }) {
  return (
    <span className={`brand-mark${large ? ' brand-mark--lg' : ''}`} aria-hidden="true">
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 3h9l5 5v13H5z" />
        <path d="M14 3v5h5" />
        <path d="M9 20v-6" />
        <path d="M9 16.6c0-1.3.8-2.1 1.9-2.1s1.9.8 1.9 2.1V20" />
        <path d="M15.7 16.8V20" />
        <path d="M15.7 14.6v.01" />
      </svg>
    </span>
  )
}
