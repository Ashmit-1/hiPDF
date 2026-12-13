import type { ReactNode } from 'react'
import { Icon } from './Icon'

type Tone = 'error' | 'info' | 'success'

type AlertProps = {
  tone?: Tone
  children: ReactNode
  onDismiss?: () => void
}

export function Alert({ tone = 'error', children, onDismiss }: AlertProps) {
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="alert__icon">
        <Icon name={tone === 'success' ? 'check' : tone === 'error' ? 'warning' : 'file'} size={16} />
      </span>
      <div className="alert__body">{children}</div>
      {onDismiss ? (
        <button type="button" className="alert__close" onClick={onDismiss} aria-label="Dismiss">
          <Icon name="close" size={15} />
        </button>
      ) : null}
    </div>
  )
}
