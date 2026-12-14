import { Alert } from '../components/Alert'
import { BrandMark } from '../components/BrandMark'
import { Icon } from '../components/Icon'
import { ResultPanel } from '../components/ResultPanel'
import { Spinner } from '../components/Spinner'
import { ToolTabs } from '../components/ToolTabs'
import { ExtractTool, PRIVSCAN_URL } from '../features/extract/ExtractTool'
import { FileList } from '../features/intake/FileList'
import { UploadZone } from '../features/intake/UploadZone'
import { MergeTool } from '../features/merge/MergeTool'
import { OrganizeTool } from '../features/organize/OrganizeTool'
import { RotateTool } from '../features/rotate/RotateTool'
import { SplitTool } from '../features/split/SplitTool'
import type { IconName } from '../components/Icon'
import { TOOLS } from './tools'
import { useTheme } from './useTheme'
import { useWorkspace } from './useWorkspace'

const TOOL_ICONS: Record<string, IconName> = {
  organize: 'grid',
  rotate: 'rotate',
  split: 'scissors',
  merge: 'layers',
  extract: 'text',
}

export function App() {
  const workspace = useWorkspace()
  const { theme, toggle } = useTheme()
  const { files, activeTool, result, error, busy, adding } = workspace

  const toolProps = { files, busy: Boolean(busy), runTask: workspace.runTask }

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true">
        {files.length === 0 ? (
          <>
            <span className="sheet sheet--1 sheet--scan" />
            <span className="sheet sheet--2" />
            <span className="sheet sheet--3 sheet--scan" />
            <span className="sheet sheet--4" />
            <span className="sheet sheet--5" />
            <span className="sheet sheet--6" />
            <span className="sheet sheet--7 sheet--scan" />
          </>
        ) : null}
      </div>

      <header className="topbar">
        <div className="brand">
          <BrandMark />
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
            <div className="hero__lockup">
              <BrandMark large />
              <span className="hero__eyebrow">Local PDF toolkit</span>
            </div>
            <h1>PDF tools that stay on your device.</h1>
            <p className="hero__lede">
              Merge, split, organize and extract text. Nothing is uploaded, ever.
            </p>
          </section>
        ) : null}

        <UploadZone
          onFiles={workspace.addFiles}
          busy={adding || Boolean(busy)}
          compact={files.length > 0}
        />

        {files.length === 0 ? (
          <ul className="features" aria-label="Available tools">
            {TOOLS.map((tool) => (
              <li key={tool.id}>
                {tool.id === 'extract' ? (
                  <a
                    className="features__item features__item--link"
                    href={PRIVSCAN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Extract text with PrivScan (opens in a new tab)"
                  >
                    <Icon name={TOOL_ICONS[tool.id]} size={15} />
                    {tool.label}
                    <Icon name="external" size={12} />
                  </a>
                ) : (
                  <span className="features__item">
                    <Icon name={TOOL_ICONS[tool.id]} size={15} />
                    {tool.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : null}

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
              {activeTool === 'rotate' ? <RotateTool {...toolProps} /> : null}
              {activeTool === 'split' ? <SplitTool {...toolProps} /> : null}
              {activeTool === 'merge' ? <MergeTool {...toolProps} /> : null}
              {activeTool === 'extract' ? <ExtractTool /> : null}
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
