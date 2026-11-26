import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import type { PipelineResult } from '../types'

const result: PipelineResult = {
  jd: { company: 'amazon', role: 'Backend Engineer', level: 'Mid-level', skills: ['Python'] },
  sources: [{ source: 'gfg', status: 'success', post_count: 2, message: '' }],
  post_count: 2,
  extracted_count: 2,
  verified_count: 2,
  groups: [{
    canonical: 'Explain how a database index works.',
    round_type: 'technical_conceptual',
    post_count: 2,
    sources: ['https://example.org/report', 'https://example.org/report-two'],
    evidence: [{
      quote: 'They asked me how a database index works.',
      title: 'Backend interview experience',
      url: 'https://example.org/report',
    }],
  }],
  generated_questions: ['How would you profile a Python service?'],
  elapsed_seconds: 1.2,
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function submit() {
  fireEvent.change(screen.getByLabelText('Job description'), {
    target: { value: '  Backend Engineer at Amazon  ' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Find questions' }))
}

describe('job description analysis', () => {
  it('submits to the backend and displays grouped evidence and separate practice questions', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json(result))
    vi.stubGlobal('fetch', fetch)
    render(<App />)
    expect((screen.getByRole('button', { name: 'Find questions' }) as HTMLButtonElement).disabled).toBe(true)

    submit()

    expect(fetch).toHaveBeenCalledWith('/api/analyze', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ jd_text: 'Backend Engineer at Amazon' }),
      signal: expect.any(AbortSignal),
    }))
    const reported = await screen.findByRole('region', { name: 'Reported questions' })
    expect(screen.getByText('amazon')).toBeTruthy()
    expect(screen.getByText('GeeksforGeeks')).toBeTruthy()
    expect(within(reported).getByRole('heading', { name: 'Technical concepts' })).toBeTruthy()
    expect(within(reported).getByText('Mentioned in 2 posts')).toBeTruthy()
    fireEvent.click(within(reported).getByText('View evidence'))
    expect(within(reported).getByText(result.groups[0].evidence[0].quote)).toBeTruthy()
    expect(within(reported).getByRole('link', { name: 'Backend interview experience' }).getAttribute('href')).toBe(result.groups[0].sources[0])
    const practice = screen.getByRole('region', { name: 'Generated, not from real reports' })
    expect(within(practice).getByText(result.generated_questions[0])).toBeTruthy()
    expect(within(reported).queryByText(result.generated_questions[0])).toBeNull()
  })

  it('shows loading and allows the browser to stop waiting', () => {
    const fetch = vi.fn().mockImplementation(() => new Promise<Response>(() => {}))
    vi.stubGlobal('fetch', fetch)
    render(<App />)
    submit()

    expect(screen.getByRole('status').textContent).toContain('Analyzing')
    expect((screen.getByRole('button', { name: 'Find questions' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Stop waiting' }))
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true)
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('displays API errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      Response.json({ detail: 'The analysis provider is unavailable.' }, { status: 503 }),
    ))
    render(<App />)
    submit()

    expect((await screen.findByRole('alert')).textContent).toBe('The analysis provider is unavailable.')
    expect((screen.getByRole('button', { name: 'Find questions' }) as HTMLButtonElement).disabled).toBe(false)
  })
})
