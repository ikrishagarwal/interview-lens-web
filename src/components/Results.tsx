import type { Group, PipelineResult, RoundType } from '../types'
import QuestionGroup from './QuestionGroup'

const roundLabels: Record<RoundType, string> = {
  coding: 'Coding',
  system_design: 'System design',
  behavioral: 'Behavioral',
  technical_conceptual: 'Technical concepts',
  hr: 'HR',
  other: 'Other',
}

const sourceLabels: Record<string, string> = {
  reddit: 'Reddit',
  leetcode: 'LeetCode Discuss',
  gfg: 'GeeksforGeeks',
}

export default function Results({ result }: { result: PipelineResult }) {
  const rounds = new Map<RoundType, Group[]>()
  for (const group of result.groups) {
    const groups = rounds.get(group.round_type) ?? []
    groups.push(group)
    rounds.set(group.round_type, groups)
  }

  return (
    <div className="mt-10 space-y-8">
      <section aria-labelledby="results-summary" className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
        <h2 id="results-summary" className="text-2xl font-semibold">Analysis summary</h2>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ['Company', result.jd.company ?? 'Unknown'],
            ['Role', result.jd.role ?? 'Unknown'],
            ['Level', result.jd.level ?? 'Unknown'],
            ['Posts fetched', result.post_count],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-slate-300">{label}</dt>
              <dd className="break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {result.sources.length > 0 && (
          <ul aria-label="Sources" className="mt-5 space-y-2 border-t border-slate-700 pt-4 text-sm text-slate-300">
            {result.sources.map((source) => (
              <li key={source.source}>
                <span className="font-semibold text-slate-50">{sourceLabels[source.source] ?? source.source}</span>
                {' · '}{source.status}{' · '}{source.post_count} {source.post_count === 1 ? 'post' : 'posts'}
                {source.message && <p className="mt-1">{source.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="reported-heading">
        <h2 id="reported-heading" className="text-2xl font-semibold">Reported questions</h2>
        {rounds.size === 0 && <p className="mt-3 text-slate-300">No questions passed quote verification.</p>}
        {Array.from(rounds, ([round, groups]) => (
          <section key={round} aria-labelledby={`round-${round}`} className="mt-5">
            <h3 id={`round-${round}`} className="text-lg font-semibold text-cyan-200">{roundLabels[round]}</h3>
            <ul className="mt-3 space-y-3">
              {groups.map((group, index) => <QuestionGroup key={index} group={group} />)}
            </ul>
          </section>
        ))}
      </section>

      {result.generated_questions.length > 0 && (
        <section aria-labelledby="practice-heading" className="rounded-2xl border border-amber-400/50 bg-amber-400/10 p-5 sm:p-8">
          <h2 id="practice-heading" className="text-xl font-semibold text-amber-200">Generated, not from real reports</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            {result.generated_questions.map((question, index) => <li key={index}>{question}</li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
