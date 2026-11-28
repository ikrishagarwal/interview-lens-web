import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

class MockWebSocket {
  static readonly CLOSING = 2
  static instances: MockWebSocket[] = []

  readyState = 0
  onopen: (() => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: (() => void) | null = null
  onclose: (() => void) | null = null
  send = vi.fn()
  close = vi.fn(() => { this.readyState = 2 })

  constructor(readonly url: string) {
    MockWebSocket.instances.push(this)
  }

  open() {
    this.readyState = 1
    this.onopen?.()
  }

  receive(payload: object) {
    this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(payload) }))
  }

  disconnect() {
    this.readyState = 3
    this.onclose?.()
  }
}

beforeEach(() => {
  MockWebSocket.instances = []
  vi.stubGlobal('WebSocket', MockWebSocket)
})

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
    render(<App />)
    expect((screen.getByRole('button', { name: 'Find questions' }) as HTMLButtonElement).disabled).toBe(true)

    submit()

    const [socket] = MockWebSocket.instances
    expect(socket.url).toBe(`ws://${window.location.host}/api/analyze`)
    expect(socket.send).not.toHaveBeenCalled()
    socket.open()
    expect(socket.send).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ jd_text: 'Backend Engineer at Amazon' }))
    const message = 'Extracting and verifying post 3 of 12...'
    socket.receive({ type: 'progress', message })
    await screen.findByText(message)
    expect(screen.getByRole('progressbar').hasAttribute('aria-valuenow')).toBe(false)
    socket.receive({ type: 'result', result })
    socket.disconnect()
    const reported = await screen.findByRole('region', { name: 'Reported questions' })
    expect(screen.getByText('amazon')).toBeTruthy()
    expect(screen.getByText('GeeksforGeeks')).toBeTruthy()
    expect(within(reported).getByRole('heading', { name: 'Technical concepts' })).toBeTruthy()
    expect(within(reported).getByText('Mentioned in 2 posts')).toBeTruthy()
    expect(within(screen.getByRole('navigation', { name: 'Interview rounds' })).getByText('1 question')).toBeTruthy()
    expect(within(reported).getByRole('link', { name: 'Backend interview experience' })).toBeTruthy()
    fireEvent.click(within(reported).getByText('View evidence'))
    expect(within(reported).getByText(result.groups[0].evidence[0].quote)).toBeTruthy()
    expect(within(reported).getByRole('link', { name: 'Backend interview experience' }).getAttribute('href')).toBe(result.groups[0].sources[0])
    const practice = screen.getByRole('region', { name: 'Generated, not from real reports' })
    expect(within(practice).getByText(result.generated_questions[0])).toBeTruthy()
    expect(within(reported).queryByText(result.generated_questions[0])).toBeNull()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search questions' }), {
      target: { value: 'missing topic' },
    })
    expect(within(reported).getByText('No matching questions in this round.')).toBeTruthy()
    expect(within(reported).queryByText(result.groups[0].canonical)).toBeNull()
  })

  it('shows loading and allows the browser to stop waiting', () => {
    render(<App />)
    submit()

    const [socket] = MockWebSocket.instances
    expect(screen.getByRole('status').textContent).toContain('Connecting')
    expect(screen.queryByRole('button', { name: 'Find questions' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Finding interview questions' }))
    fireEvent.click(screen.getByRole('button', { name: 'Stop waiting' }))
    expect(socket.close).toHaveBeenCalledOnce()
    socket.open()
    expect(socket.send).not.toHaveBeenCalled()
    expect(screen.getByRole('status').textContent).toBe('')
    expect((screen.getByLabelText('Job description') as HTMLTextAreaElement).value).toBe('  Backend Engineer at Amazon  ')
  })

  it('fills an example description for review before starting an analysis', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Senior Backend at Stripe' }))
    expect((screen.getByLabelText('Job description') as HTMLTextAreaElement).value).toContain('Stripe')
    expect(MockWebSocket.instances).toHaveLength(0)
  })

  it('starts processing when a job description is pasted', () => {
    render(<App />)

    fireEvent.paste(screen.getByLabelText('Job description'), {
      clipboardData: { getData: () => 'Backend Engineer at Amazon' },
    })

    expect(MockWebSocket.instances).toHaveLength(1)
    const [socket] = MockWebSocket.instances
    socket.open()
    expect(socket.send).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ jd_text: 'Backend Engineer at Amazon' }))
  })

  it('focuses the report and keeps the submitted description available for editing', async () => {
    render(<App />)
    submit()
    const [socket] = MockWebSocket.instances
    socket.open()
    socket.receive({ type: 'result', result: {
      ...result,
      jd: { ...result.jd, role: null },
      groups: [],
      sources: [{ ...result.sources[0], status: 'failed', post_count: 0, message: 'Source unavailable.' }],
    } })

    const heading = await screen.findByRole('heading', { name: 'Analysis summary' })
    expect(document.activeElement).toBe(heading)
    expect(screen.queryByRole('navigation', { name: 'Interview rounds' })).toBeNull()
    expect(screen.getByText('No questions passed quote verification.')).toBeTruthy()
    expect(screen.getByText('Source unavailable.')).toBeTruthy()
    expect(screen.getByText(result.generated_questions[0])).toBeTruthy()

    const disclosure = screen.getByText('Edit job description').closest('details')
    expect(disclosure?.open).toBe(false)
    fireEvent.click(screen.getByText('Edit job description'))
    expect(disclosure?.open).toBe(true)
    expect((screen.getByLabelText('Job description') as HTMLTextAreaElement).value).toBe('  Backend Engineer at Amazon  ')
  })

  it('displays API errors', async () => {
    render(<App />)
    submit()
    const [socket] = MockWebSocket.instances
    socket.open()
    socket.receive({ type: 'error', code: 'provider_unavailable', message: 'The analysis provider is unavailable.' })
    socket.disconnect()

    expect((await screen.findByRole('alert')).textContent).toBe('The analysis provider is unavailable.')
    fireEvent.click(screen.getByRole('button', { name: 'Find questions' }))
    expect(MockWebSocket.instances).toHaveLength(2)
  })

  it('treats a premature close as an interruption', async () => {
    render(<App />)
    submit()
    const [socket] = MockWebSocket.instances
    socket.open()
    socket.disconnect()

    expect((await screen.findByRole('alert')).textContent).toContain('connection was interrupted')
    expect((screen.getByRole('button', { name: 'Find questions' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('closes an active socket when leaving the processing screen', () => {
    const { unmount } = render(<App />)
    submit()
    const [socket] = MockWebSocket.instances
    socket.open()
    unmount()
    expect(socket.close).toHaveBeenCalledOnce()
  })
})
