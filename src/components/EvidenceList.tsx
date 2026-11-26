import type { Evidence } from '../types'

export default function EvidenceList({ evidence }: { evidence: Evidence[] }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="w-fit cursor-pointer rounded font-medium text-cyan-300">View evidence</summary>
      <ul className="mt-3 space-y-4">
        {evidence.map((item, index) => (
          <li key={index} className="border-l-2 border-slate-600 pl-4">
            <blockquote className="whitespace-pre-wrap break-words text-slate-200">{item.quote}</blockquote>
            {/^https?:\/\//i.test(item.url) ? (
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block break-all text-cyan-300 underline underline-offset-4"
              >
                {item.title || item.url}
              </a>
            ) : (
              <span className="mt-2 inline-block text-slate-300">{item.title}</span>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}
