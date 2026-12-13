import { useCallback, useMemo, useReducer } from 'react'
import { isPdfError, PdfError, toPdfError } from '../lib/pdf/errors'
import { assertPdfFile, assertQueueLimits, assertTotalBytes, LIMITS } from '../lib/pdf/validate'
import { pdfWorker } from '../lib/pdf/worker/client'
import { createId } from '../lib/util/format'
import type { ToolId } from './tools'

export type LoadedFile = {
  id: string
  file: File
  name: string
  size: number
  pageCount: number
}

export type ToolResult = {
  id: string
  tool: ToolId
  /** Suggested download name. */
  filename: string
  blob: Blob
  /** Short human summary: pages, files, size. */
  summary: string
  /** Markdown the user can copy. */
  markdown: string
}

export type RunTask = (
  label: string,
  task: (onProgress: (label: string) => void) => Promise<ToolResult>,
) => Promise<void>

export type ToolProps = {
  files: LoadedFile[]
  busy: boolean
  runTask: RunTask
}

type State = {
  files: LoadedFile[]
  activeTool: ToolId | null
  result: ToolResult | null
  error: PdfError | null
  busy: string | null
  adding: boolean
}

type Action =
  | { type: 'adding'; adding: boolean }
  | { type: 'files-added'; files: LoadedFile[] }
  | { type: 'file-removed'; id: string }
  | { type: 'all-cleared' }
  | { type: 'tool'; tool: ToolId | null }
  | { type: 'result'; result: ToolResult | null }
  | { type: 'error'; error: PdfError | null }
  | { type: 'busy'; busy: string | null }

const initialState: State = {
  files: [],
  activeTool: null,
  result: null,
  error: null,
  busy: null,
  adding: false,
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'adding':
      return { ...state, adding: action.adding }
    case 'files-added': {
      const files = [...state.files, ...action.files]
      return {
        ...state,
        files,
        activeTool: state.activeTool ?? 'organize',
        result: null,
      }
    }
    case 'file-removed': {
      const files = state.files.filter((file) => file.id !== action.id)
      return {
        ...state,
        files,
        result: null,
        activeTool: files.length === 0 ? null : state.activeTool,
      }
    }
    case 'all-cleared':
      return { ...initialState }
    case 'tool':
      return { ...state, activeTool: action.tool, result: null, error: null }
    case 'result':
      return { ...state, result: action.result }
    case 'error':
      return { ...state, error: action.error }
    case 'busy':
      return { ...state, busy: action.busy }
    default:
      return state
  }
}

export function useWorkspace() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const totalBytes = useMemo(
    () => state.files.reduce((sum, file) => sum + file.size, 0),
    [state.files],
  )

  const addFiles = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return
      dispatch({ type: 'error', error: null })

      try {
        assertQueueLimits(state.files.length, incoming.length)
        assertTotalBytes(totalBytes, incoming.reduce((sum, file) => sum + file.size, 0))
      } catch (error) {
        dispatch({ type: 'error', error: toPdfError(error) })
        return
      }

      dispatch({ type: 'adding', adding: true })
      const accepted: LoadedFile[] = []
      const problems: PdfError[] = []

      for (const file of incoming) {
        try {
          await assertPdfFile(file)
          // The worker takes ownership of these bytes; they are not kept around.
          const bytes = await file.arrayBuffer()
          const pageCount = await pdfWorker.inspect(bytes)
          if (pageCount > LIMITS.maxPages) {
            throw new PdfError(
              'too-large',
              `"${file.name}" has ${pageCount} pages. The limit is ${LIMITS.maxPages}.`,
            )
          }
          accepted.push({ id: createId(), file, name: file.name, size: file.size, pageCount })
        } catch (error) {
          problems.push(toPdfError(error))
        }
      }

      dispatch({ type: 'adding', adding: false })
      if (accepted.length > 0) dispatch({ type: 'files-added', files: accepted })
      if (problems.length > 0) {
        const [first] = problems
        const extra = problems.length > 1 ? ` (and ${problems.length - 1} more)` : ''
        dispatch({ type: 'error', error: new PdfError(first.code, `${first.message}${extra}`) })
      }
    },
    [state.files.length, totalBytes],
  )

  const removeFile = useCallback((id: string) => dispatch({ type: 'file-removed', id }), [])
  const clearAll = useCallback(() => dispatch({ type: 'all-cleared' }), [])
  const selectTool = useCallback((tool: ToolId | null) => dispatch({ type: 'tool', tool }), [])
  const dismissError = useCallback(() => dispatch({ type: 'error', error: null }), [])

  const runTask = useCallback(
    async (
      label: string,
      task: (onProgress: (label: string) => void) => Promise<ToolResult>,
    ) => {
      dispatch({ type: 'error', error: null })
      dispatch({ type: 'result', result: null })
      dispatch({ type: 'busy', busy: label })
      try {
        const result = await task((next) => dispatch({ type: 'busy', busy: next }))
        dispatch({ type: 'result', result })
      } catch (error) {
        if (!isPdfError(error) || error.code !== 'cancelled') {
          dispatch({ type: 'error', error: toPdfError(error) })
        }
      } finally {
        dispatch({ type: 'busy', busy: null })
      }
    },
    [],
  )

  const cancel = useCallback(() => pdfWorker.cancel(), [])

  return {
    ...state,
    totalBytes,
    addFiles,
    removeFile,
    clearAll,
    selectTool,
    dismissError,
    runTask,
    cancel,
  }
}

export type Workspace = ReturnType<typeof useWorkspace>
