import type { PipelineResult, RoundType } from '../types'

export function exportBrief(result: PipelineResult, roundLabels: Record<RoundType, string>) {
  const { jd, groups, generated_questions } = result
  const lines = [
    jd.role || 'Interview preparation brief',
    jd.company ?? 'Company unknown',
    jd.level ?? 'Level unknown',
    '',
    'Reported questions',
  ]

  if (groups.length === 0) lines.push('No questions passed quote verification.')
  for (const group of groups) {
    lines.push('', `${roundLabels[group.round_type]} · ${group.canonical}`)
    lines.push(`Mentioned in ${group.post_count} ${group.post_count === 1 ? 'post' : 'posts'}`)
    for (const item of group.evidence) lines.push(`“${item.quote}”`)
    const urls = new Set([...group.sources, ...group.evidence.map(({ url }) => url)])
    for (const url of urls) {
      if (/^https?:\/\//i.test(url)) lines.push(url)
    }
  }
  if (generated_questions.length > 0) {
    lines.push('', 'Practice questions', 'Generated, not from real reports', ...generated_questions)
  }

  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }))
  const download = document.createElement('a')
  download.href = url
  download.download = 'interviewlens-prep-brief.txt'
  download.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
