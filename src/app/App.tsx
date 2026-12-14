import { Alert } from '../components/Alert'
import { Icon } from '../components/Icon'
import { ResultPanel } from '../components/ResultPanel'
import { Spinner } from '../components/Spinner'
import { ToolTabs } from '../components/ToolTabs'
import { ExtractTool } from '../features/extract/ExtractTool'
import { FileList } from '../features/intake/FileList'
import { UploadZone } from '../features/intake/UploadZone'
import { MergeTool } from '../features/merge/MergeTool'
import { OrganizeTool } from '../features/organize/OrganizeTool'
import { SplitTool } from '../features/split/SplitTool'
import { TOOLS } from './tools'
import { useTheme } from './useTheme'
import { useWorkspace } from './useWorkspace'

export function App() {
  const workspace = useWorkspace()
  const { theme, toggle } = useTheme()
  const { files, activeTool, result, error, busy, adding } = workspace

  const toolProps = { files, busy: Boolean(busy), runTask: workspace.runTask }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 3h9l5 5v13H5z" />
              <path d="M14 3v5h5" />
              <path d="M9 20v-6" />
              <path d="M9 16.6c0-1.3.8-2.1 1.9-2.1s1.9.8 1.9 2.1V20" />
              <path d="M15.7 16.8V20" />
              <path d="M15.7 14.6v.01" />
            </svg>
          </span>
          <span className="brand__name">hiPDF</span>
        </div>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggle}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          <Icon name={theme === 'light' ? 'moon' : 'sun'} size={17} />
        </button>
      </header>

      <main className="main">
        {files.length === 0 ? (
          <section className="hero">
            <h1>PDF tools that stay on your device.</h1>
            <p>Merge, split, organize and extract text. Nothing is uploaded, ever.</p>
          </section>
        ) : null}

        <UploadZone
          onFiles={workspace.addFiles}
          busy={adding || Boolean(busy)}
          compact={files.length > 0}
        />

        {error ? <Alert onDismiss={workspace.dismissError}>{error.message}</Alert> : null}

        {files.length > 0 ? (
          <FileList files={files} onRemove={workspace.removeFile} onClear={workspace.clearAll} />
        ) : null}

        {files.length > 0 && activeTool ? (
          <section className="workspace">
            <ToolTabs
              tools={TOOLS}
              active={activeTool}
              fileCount={files.length}
              onChange={workspace.selectTool}
            />

            {busy ? (
              <div className="busy" role="status" aria-live="polite">
                <Spinner />
                <span className="busy__label">{busy}</span>
                <button type="button" className="link-button" onClick={workspace.cancel}>
                  Cancel
                </button>
              </div>
            ) : null}

            <div className="panel">
              {activeTool === 'organize' ? <OrganizeTool {...toolProps} /> : null}
              {activeTool === 'split' ? <SplitTool {...toolProps} /> : null}
              {activeTool === 'merge' ? <MergeTool {...toolProps} /> : null}
              {activeTool === 'extract' ? <ExtractTool {...toolProps} /> : null}
            </div>
          </section>
        ) : null}

        {result ? <ResultPanel result={result} /> : null}
      </main>

      <footer className="footer">
        <p>Everything runs in your browser. Files never leave this device.</p>
      </footer>
    </div>
  )
}
