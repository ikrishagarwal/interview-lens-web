import { useState } from 'react'
import type { ClipboardEvent, Ref } from 'react'

export const MAX_JD_LENGTH = 20_000

const examples = [
  ['Senior Backend at Stripe', 'Senior Backend Engineer at Stripe. Build reliable payments services and APIs using Java, SQL, and distributed systems.'],
  ['Staff Distributed Systems at Uber', 'Staff Distributed Systems Engineer at Uber. Design large-scale real-time infrastructure and lead cross-team reliability improvements.'],
  ['Frontend Lead at Airbnb', 'Frontend Lead at Airbnb. Lead the development of accessible React and TypeScript experiences and mentor frontend engineers.'],
]

interface Props {
  text: string
  error: string
  editorRef: Ref<HTMLTextAreaElement>
  onChange: (text: string) => void
  onSubmit: (text: string) => void
}

export default function JDForm({ text, error, editorRef, onChange, onSubmit }: Props) {
  const length = Array.from(text.trim()).length
  const [clipboardError, setClipboardError] = useState('')

  function pasteDescription(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = event.clipboardData.getData('text')
    if (!pasted.trim()) return

    const { selectionStart, selectionEnd } = event.currentTarget
    const description = text.slice(0, selectionStart) + pasted + text.slice(selectionEnd)
    if (Array.from(description.trim()).length > MAX_JD_LENGTH) return

    event.preventDefault()
    onSubmit(description)
  }

  async function pasteFromClipboard() {
    setClipboardError('')
    try {
      const pasted = await navigator.clipboard.readText()
      if (!pasted.trim()) {
        setClipboardError('The clipboard is empty.')
        return
      }
      if (Array.from(pasted.trim()).length <= MAX_JD_LENGTH) onSubmit(pasted)
      else onChange(pasted)
    } catch {
      setClipboardError('Clipboard access is unavailable. Paste directly into the job description field.')
    }
  }

  return (
    <form onSubmit={(event) => {
      event.preventDefault()
      onSubmit(text)
    }} className="editor">
      <div className="editor-tools">
        <button type="button" className="secondary-button" onClick={pasteFromClipboard}>Paste clipboard</button>
        <div className="example-list" aria-label="Example descriptions">
          {examples.map(([label, description]) => (
            <button type="button" key={label} onClick={() => onChange(description)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="editor-frame">
        <div className="editor-label-row">
          <label htmlFor="jd" className="editor-label">Job description</label>
          <span id="jd-length" className={length > MAX_JD_LENGTH ? 'editor-count over-limit' : 'editor-count'}>
            {length.toLocaleString()} / {MAX_JD_LENGTH.toLocaleString()} characters
          </span>
        </div>
        <textarea
          id="jd"
          ref={editorRef}
          aria-describedby="jd-hint jd-length"
          rows={8}
          placeholder="Paste the job description here…"
          value={text}
          onChange={(event) => onChange(event.target.value)}
          onPaste={pasteDescription}
          required
          className="editor-input"
        />
        <p id="jd-hint" className="editor-hint">Pasting a job description starts the search automatically.</p>
      </div>
      <div className="editor-actions">
        <button type="submit" disabled={length === 0 || length > MAX_JD_LENGTH} className="primary-button">
          Find questions <span aria-hidden="true">→</span>
        </button>
      </div>
      {(error || clipboardError) && <p role="alert" className="analysis-error">{error || clipboardError}</p>}
    </form>
  )
}
