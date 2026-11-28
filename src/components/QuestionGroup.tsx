import type { Group } from '../types'
import EvidenceList from './EvidenceList'

export default function QuestionGroup({ group }: { group: Group }) {
  return (
    <li className="question-row">
      <p className="question-count">
        Mentioned in {group.post_count} {group.post_count === 1 ? 'post' : 'posts'}
      </p>
      <h4 className="question-title">{group.canonical}</h4>
      {(group.evidence.length > 0 || group.sources.length > 0) && (
        <EvidenceList evidence={group.evidence} sources={group.sources} />
      )}
    </li>
  )
}
