import type { Evidence } from '../types'

export default function EvidenceList({ evidence, sources }: { evidence: Evidence[], sources: string[] }) {
  const citations = new Map<string, string>()
  for (const item of evidence) {
    if (/^https?:\/\//i.test(item.url)) citations.set(item.url, item.title || item.url)
  }
  for (const url of sources) {
    if (/^https?:\/\//i.test(url) && !citations.has(url)) citations.set(url, url)
  }

  return (
    <div className="evidence">
      {citations.size > 0 && (
        <ul className="citations" aria-label="Citations">
          {Array.from(citations, ([url, title]) => (
            <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>
          ))}
        </ul>
      )}
      {evidence.length > 0 && (
        <details className="evidence-quotes">
          <summary className="evidence-toggle">View evidence</summary>
          <ul className="evidence-list">
            {evidence.map((item, index) => (
              <li key={index} className="evidence-item">
                <blockquote className="evidence-quote">{item.quote}</blockquote>
                {item.title && <cite className="evidence-source">{item.title}</cite>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
