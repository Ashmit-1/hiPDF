export type ToolId = 'organize' | 'split' | 'merge' | 'extract'

export type ToolMeta = {
  id: ToolId
  label: string
  hint: string
  /** How many documents must be loaded before the tool makes sense. */
  minFiles: number
}

export const TOOLS: ToolMeta[] = [
  { id: 'organize', label: 'Organize', hint: 'Reorder, rotate or delete pages', minFiles: 1 },
  { id: 'split', label: 'Split', hint: 'Keep only the pages you need', minFiles: 1 },
  { id: 'merge', label: 'Merge', hint: 'Combine several PDFs into one', minFiles: 2 },
  { id: 'extract', label: 'Extract text', hint: 'Turn the document into Markdown', minFiles: 1 },
]

export function toolMeta(id: ToolId): ToolMeta {
  return TOOLS.find((tool) => tool.id === id) ?? TOOLS[0]
}
