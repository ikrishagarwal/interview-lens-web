import type { Ref } from 'react'

export default function Processing({ updates, headingRef, onCancel }: {
  updates: string[]
  headingRef: Ref<HTMLHeadingElement>
  onCancel: () => void
}) {
  return (
    <section className="processing" aria-labelledby="processing-title">
      <div className="processing-hero">
        <div className="processing-mark" role="progressbar" aria-label="Analysis in progress"><span /></div>
        <h1 id="processing-title" ref={headingRef} tabIndex={-1}>Finding interview questions</h1>
        <p>Searching public candidate reports and verifying question evidence.</p>
      </div>
      <div className="processing-console">
        <aside className="console-card">
          <h2>Search sources</h2>
          <ul className="source-chips">
            {['Reddit', 'LeetCode Discuss', 'GeeksforGeeks'].map((source) => <li key={source}>{source}</li>)}
          </ul>
        </aside>
        <section className="console-card" aria-labelledby="pipeline-heading">
          <h2 id="pipeline-heading">Analysis pipeline</h2>
          <div className="progress-track" aria-hidden="true" />
          <p className="processing-source" role="status">{updates.at(-1)}</p>
          {updates.length > 1 && (
            <ol className="progress-history" aria-label="Previous updates">
              {updates.slice(0, -1).reverse().map((message, index) => <li key={index}>{message}</li>)}
            </ol>
          )}
        </section>
      </div>
      <div className="processing-footer">
        <p>This may take a few minutes. Your job description will be ready to edit if you return.</p>
        <button type="button" onClick={onCancel} className="secondary-button">Stop waiting</button>
      </div>
    </section>
  )
}
