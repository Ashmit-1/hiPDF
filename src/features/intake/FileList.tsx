import type { LoadedFile } from '../../app/useWorkspace'
import { Icon } from '../../components/Icon'
import { formatBytes, plural } from '../../lib/util/format'

type FileListProps = {
  files: LoadedFile[]
  onRemove: (id: string) => void
  onClear: () => void
}

export function FileList({ files, onRemove, onClear }: FileListProps) {
  const total = files.reduce((sum, file) => sum + file.size, 0)

  return (
    <section className="filelist" aria-label="Loaded documents">
      <header className="filelist__head">
        <span>
          {plural(files.length, 'document')} · {formatBytes(total)}
        </span>
        <button type="button" className="link-button" onClick={onClear}>
          Clear all
        </button>
      </header>

      <ul className="filelist__items">
        {files.map((file) => (
          <li key={file.id} className="file-row">
            <span className="file-row__icon" aria-hidden="true">
              <Icon name="file" size={16} />
            </span>
            <span className="file-row__name" title={file.name}>
              {file.name}
            </span>
            <span className="file-row__meta">
              {plural(file.pageCount, 'page')} · {formatBytes(file.size)}
            </span>
            <button
              type="button"
              className="icon-button"
              onClick={() => onRemove(file.id)}
              aria-label={`Remove ${file.name}`}
              title={`Remove ${file.name}`}
            >
              <Icon name="close" size={15} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
