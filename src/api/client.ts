import type { PipelineResult } from '../types'

export async function analyze(jdText: string, signal: AbortSignal): Promise<PipelineResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jd_text: jdText }),
    signal,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { detail?: unknown } | null
    const detail = body?.detail
    throw new Error(typeof detail === 'string' ? detail : 'Analysis failed. Please try again.')
  }
  return response.json() as Promise<PipelineResult>
}
