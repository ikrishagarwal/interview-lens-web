import type { Group } from '../types'
import EvidenceList from './EvidenceList'

export default function QuestionGroup({ group }: { group: Group }) {
  return (
    <li className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h4 className="font-semibold text-slate-50">{group.canonical}</h4>
      <p className="mt-1 text-sm text-slate-300">
        Mentioned in {group.post_count} {group.post_count === 1 ? 'post' : 'posts'}
      </p>
      {group.evidence.length > 0 && <EvidenceList evidence={group.evidence} />}
    </li>
  )
}
