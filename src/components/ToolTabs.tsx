import type { ToolId, ToolMeta } from '../app/tools'

type ToolTabsProps = {
  tools: ToolMeta[]
  active: ToolId | null
  fileCount: number
  onChange: (tool: ToolId) => void
}

export function ToolTabs({ tools, active, fileCount, onChange }: ToolTabsProps) {
  return (
    <div className="tabs" role="tablist" aria-label="PDF tools">
      {tools.map((tool) => {
        const disabled = fileCount < tool.minFiles
        return (
          <button
            key={tool.id}
            type="button"
            role="tab"
            aria-selected={active === tool.id}
            disabled={disabled}
            className={`tab${active === tool.id ? ' tab--active' : ''}`}
            onClick={() => onChange(tool.id)}
            title={disabled ? `${tool.hint} (load more files first)` : tool.hint}
          >
            {tool.label}
          </button>
        )
      })}
    </div>
  )
}
