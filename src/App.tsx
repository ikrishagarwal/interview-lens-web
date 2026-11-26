import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { analyze } from './api/client'
import JDForm, { MAX_JD_LENGTH } from './components/JDForm'
import Results from './components/Results'
import type { PipelineResult } from './types'

export default function App() {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<PipelineResult | null>(null)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)

  useEffect(() => () => active.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const jdText = text.trim()
    if (!jdText || Array.from(jdText).length > MAX_JD_LENGTH || active.current) return

    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const analysis = await analyze(jdText, controller.signal)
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
    setBusy(false)
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <header className="mb-8">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Interview<span className="text-cyan-300">Lens</span></h1>
        <p className="mt-4 max-w-xl text-lg text-slate-300">
          Find interview questions cited in public candidate reports using a job description.
        </p>
      </header>
      <JDForm text={text} busy={busy} onChange={setText} onSubmit={submit} onCancel={cancel} />
      <div role="status" className="mt-4 text-slate-300">
        {busy && 'Analyzing the job description and checking public candidate reports. This may take a few minutes.'}
        {result && 'Analysis complete.'}
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-400/50 bg-rose-400/10 p-4 text-rose-200">{error}</p>}
      {result && <Results result={result} />}
    </main>
  )
}
