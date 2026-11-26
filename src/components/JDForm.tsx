import type { FormEvent } from 'react'

export const MAX_JD_LENGTH = 20_000

interface Props {
  text: string
  busy: boolean
  onChange: (text: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}

export default function JDForm({ text, busy, onChange, onSubmit, onCancel }: Props) {
  const length = Array.from(text.trim()).length

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
      <label htmlFor="jd" className="block text-lg font-semibold">Job description</label>
      <p id="jd-hint" className="mt-1 text-sm text-slate-300">
        Include the company and role to search for relevant interview reports.
      </p>
      <textarea
        id="jd"
        aria-describedby="jd-hint jd-length"
        rows={9}
        placeholder="Paste the job description here…"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        disabled={busy}
        required
        className="mt-5 block w-full resize-y rounded-lg border border-slate-600 bg-slate-950 p-4 leading-relaxed text-slate-50 placeholder:text-slate-400"
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy || length === 0 || length > MAX_JD_LENGTH}
          className="rounded-lg bg-cyan-300 px-5 py-2.5 font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-50"
        >
          Find questions
        </button>
        {busy && (
          <button type="button" onClick={onCancel} className="rounded-lg border border-slate-500 px-4 py-2.5">
            Stop waiting
          </button>
        )}
        <span id="jd-length" className={length > MAX_JD_LENGTH ? 'text-sm text-rose-300' : 'text-sm text-slate-300'}>
          {length.toLocaleString()} / {MAX_JD_LENGTH.toLocaleString()} characters
        </span>
      </div>
    </form>
  )
}
