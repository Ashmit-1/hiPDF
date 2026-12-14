import { Icon } from '../../components/Icon'

export const PRIVSCAN_URL = 'https://privscan.pages.dev'

/**
 * Extraction is delegated to PrivScan: it does OCR as well as digital text and
 * runs in the browser, so the file still never leaves the device.
 */
export function ExtractTool() {
  return (
    <div className="tool">
      <div className="tool__head">
        <h2>Extract text</h2>
        <p>
          Turn PDFs and scans into clean Markdown with PrivScan. It handles OCR for
          scanned pages and runs entirely in your browser.
        </p>
      </div>

      <p className="tool__note">
        <Icon name="file" size={14} />
        Opens in a new tab. Your document is never uploaded.
      </p>

      <div className="tool__actions">
        <a
          className="btn btn--primary btn--md"
          href={PRIVSCAN_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="external" size={17} />
          <span>Open PrivScan</span>
        </a>
      </div>
    </div>
  )
}
