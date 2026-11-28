import { useState } from 'react'
import type { ReactNode, Ref } from 'react'
import type { Group, PipelineResult, RoundType } from '../types'
import QuestionGroup from './QuestionGroup'
import { exportBrief } from './exportBrief'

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

export default function Results({ result, headingRef, editor }: {
  result: PipelineResult
  headingRef: Ref<HTMLHeadingElement>
  editor: ReactNode
}) {
  const [query, setQuery] = useState('')
  const [sortByMentions, setSortByMentions] = useState(false)
  const search = query.trim().toLowerCase()
  const rounds = new Map<RoundType, Group[]>()
  for (const group of result.groups) {
    const groups = rounds.get(group.round_type) ?? []
    groups.push(group)
    rounds.set(group.round_type, groups)
  }

  return (
    <>
      <nav className="workspace-nav" aria-label="Report navigation">
        <span>Intelligence workspace</span>
        <a href="#report-title" aria-current="location">Overview</a>
        {rounds.size > 0 && <a href="#report-rounds">Interview rounds</a>}
        <a href="#reported-heading">Question bank</a>
        {result.sources.length > 0 && <a href="#report-sources">Source citations</a>}
        {result.generated_questions.length > 0 && <a href="#practice-heading">Practice questions</a>}
      </nav>
      <article className="report" aria-labelledby="report-title">
        <header className="report-header">
          <p className="report-kicker">Interview preparation brief</p>
          <h1 id="report-title" tabIndex={-1} ref={headingRef}>{result.jd.role || 'Analysis summary'}</h1>
          <dl className="report-metadata">
            <div><dt>Company</dt><dd>{result.jd.company ?? 'Unknown'}</dd></div>
            <div><dt>Level</dt><dd>{result.jd.level ?? 'Unknown'}</dd></div>
            <div><dt>Posts fetched</dt><dd>{result.post_count}</dd></div>
            <div><dt>Questions found</dt><dd>{result.groups.length}</dd></div>
          </dl>
          <div className="report-actions">
            <button type="button" className="secondary-button export-button" onClick={() => exportBrief(result, roundLabels)}>
              Export prep brief
            </button>
          </div>
          <details className="description-disclosure">
            <summary>Edit job description</summary>
            {editor}
          </details>
        </header>

        <div className="report-layout">
          <aside className="report-sidebar">
            {rounds.size > 0 && (
              <nav aria-label="Interview rounds" className="round-navigation" id="report-rounds">
                <h2>Interview rounds</h2>
                <ul>
                  {Array.from(rounds, ([round, groups]) => (
                    <li key={round}>
                      <a href={`#round-${round}`}>{roundLabels[round]}</a>
                      <span className="round-count">{groups.length} {groups.length === 1 ? 'question' : 'questions'}</span>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {result.sources.length > 0 && (
              <details className="source-disclosure" id="report-sources" open>
                <summary>Source citations</summary>
                <ul aria-label="Sources" className="source-list">
                  {result.sources.map((source) => (
                    <li key={source.source}>
                      <strong>{sourceLabels[source.source] ?? source.source}</strong>
                      <p>{source.status} · {source.post_count} {source.post_count === 1 ? 'post' : 'posts'}</p>
                      {source.message && <p>{source.message}</p>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </aside>

          <div className="report-findings">
            <section aria-labelledby="reported-heading">
              <div className="findings-toolbar">
                <h2 id="reported-heading">Reported questions</h2>
                {rounds.size > 0 && (
                  <div className="findings-controls">
                    <input type="search" aria-label="Search questions" placeholder="Search questions…" value={query}
                      onChange={(event) => setQuery(event.target.value)} />
                    <button type="button" className="secondary-button" aria-pressed={sortByMentions}
                      onClick={() => setSortByMentions(!sortByMentions)}>Sort by mentions</button>
                  </div>
                )}
              </div>
              {rounds.size === 0 && <p className="empty-findings">No questions passed quote verification.</p>}
              {Array.from(rounds, ([round, groups]) => {
                const matches = groups.filter((group) => [
                  group.canonical, roundLabels[round], ...group.evidence.map((item) => item.title),
                ].some((value) => value.toLowerCase().includes(search)))
                if (sortByMentions) matches.sort((first, second) => second.post_count - first.post_count)
                return (
                  <section className="round-section" key={round} aria-labelledby={`round-${round}`}>
                    <div className="round-header">
                      <h3 id={`round-${round}`} tabIndex={-1}>{roundLabels[round]}</h3>
                      <span className="round-count">{groups.length} {groups.length === 1 ? 'question' : 'questions'}</span>
                    </div>
                    {matches.length > 0 ? (
                      <ul className="question-list">
                        {matches.map((group) => <QuestionGroup key={groups.indexOf(group)} group={group} />)}
                      </ul>
                    ) : <p className="empty-findings">No matching questions in this round.</p>}
                  </section>
                )
              })}
            </section>

            {result.generated_questions.length > 0 && (
              <section aria-labelledby="practice-heading" className="practice">
                <h2>Practice questions</h2>
                <p id="practice-heading">Generated, not from real reports</p>
                <ul>
                  {result.generated_questions.map((question, index) => <li key={index}>{question}</li>)}
                </ul>
              </section>
            )}
          </div>
        </div>
      </article>
    </>
  )
}
