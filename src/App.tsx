import { useEffect, useRef, useState } from 'react'
import { analyze } from './api/client'
import JDForm, { MAX_JD_LENGTH } from './components/JDForm'
import Results from './components/Results'
import Processing from './components/Processing'
import type { PipelineResult } from './types'

export default function App() {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<PipelineResult | null>(null)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)

  const reportHeading = useRef<HTMLHeadingElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const restoreEditorFocus = useRef(false)
  const processingHeading = useRef<HTMLHeadingElement>(null)
  const [updates, setUpdates] = useState<string[]>([])

  useEffect(() => () => active.current?.abort(), [])

  useEffect(() => {
    if (result) reportHeading.current?.focus()
    if (busy) processingHeading.current?.focus()
    if (!busy && (error || restoreEditorFocus.current)) {
      editor.current?.focus()
      restoreEditorFocus.current = false
    }
  }, [result, error, busy])

  async function submit(description: string) {
    const jdText = description.trim()
    if (!jdText || Array.from(jdText).length > MAX_JD_LENGTH || active.current) return

    const controller = new AbortController()
    active.current = controller
    setText(description)
    setUpdates(['Connecting to the analysis server…'])
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const analysis = await analyze(jdText, controller.signal, (message) => {
        setUpdates((previous) => [...previous.slice(-5), message])
      })
      if (!controller.signal.aborted) setResult(analysis)
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure instanceof Error ? failure.message : 'Analysis failed. Please try again.')
      }
    } finally {
      if (active.current === controller) {
        active.current = null
        if (!controller.signal.aborted) setBusy(false)
      }
    }
  }

  function cancel() {
    active.current?.abort()
    active.current = null
    restoreEditorFocus.current = true
    setBusy(false)
  }

  const descriptionForm = (
    <JDForm text={text} error={error} editorRef={editor} onChange={setText} onSubmit={submit} />
  )

  return (
    <div className="deck">
      <header className="masthead">
        <span className="wordmark"><span className="brand-mark" aria-hidden="true" />InterviewLens</span>
      </header>
      <main className={result ? 'shell workspace' : 'shell'}>
        {busy ? (
          <Processing updates={updates} headingRef={processingHeading} onCancel={cancel} />
        ) : result ? (
          <Results result={result} headingRef={reportHeading} editor={descriptionForm} />
        ) : (
          <div className="entry">
            <div className="entry-intro">
              <h1>Prepare for your interview</h1>
              <p>Find interview questions cited in public candidate reports using a job description.</p>
            </div>
            {descriptionForm}
            <section className="feature-grid" aria-label="What the report includes">
              <div><h2>Verified community evidence</h2><p>Read candidate quotes alongside links to the original reports.</p></div>
              <div><h2>Round-by-round breakdown</h2><p>Browse questions by interview round and see how often they were reported.</p></div>
              <div><h2>Targeted AI practice</h2><p>Use generated practice questions when they’re available, in a separate section of the report.</p></div>
            </section>
          </div>
        )}
        {!busy && <div role="status" className="sr-only">{result && 'Analysis complete.'}</div>}
      </main>
    </div>
  )
}
