export type RoundType =
  | 'coding'
  | 'system_design'
  | 'behavioral'
  | 'technical_conceptual'
  | 'hr'
  | 'other'

export interface Evidence {
  quote: string
  url: string
  title: string
}

export interface Group {
  canonical: string
  round_type: RoundType
  post_count: number
  sources: string[]
  evidence: Evidence[]
}

export interface PipelineResult {
  jd: {
    company: string | null
    role: string | null
    level: string | null
    skills: string[]
  }
  sources: {
    source: string
    status: 'success' | 'empty' | 'blocked' | 'unavailable' | 'failed' | 'skipped'
    post_count: number
    message: string
  }[]
  post_count: number
  extracted_count: number
  verified_count: number
  groups: Group[]
  generated_questions: string[]
  elapsed_seconds: number
}
