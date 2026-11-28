import type { PipelineResult } from '../types'

type AnalysisEvent =
  | { type: 'progress'; message: string }
  | { type: 'result'; result: PipelineResult }
  | { type: 'error'; code: string; message: string }

export function analyze(
  jdText: string,
  signal: AbortSignal,
  onProgress: (message: string) => void,
): Promise<PipelineResult> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const url = new URL('/api/analyze', window.location.href)
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
    const socket = new WebSocket(url.href)

    function cleanup() {
      signal.removeEventListener('abort', abort)
      window.removeEventListener('pagehide', interrupt)
      socket.onopen = null
      socket.onmessage = null
      socket.onerror = null
      socket.onclose = null
      if (socket.readyState < WebSocket.CLOSING) socket.close()
    }

    function fail(error: Error) {
      cleanup()
      reject(error)
    }

    function abort() {
      fail(signal.reason)
    }

    function interrupt() {
      fail(new Error('The analysis connection was interrupted. Please try again.'))
    }

    signal.addEventListener('abort', abort, { once: true })
    window.addEventListener('pagehide', interrupt, { once: true })

    socket.onopen = () => {
      try {
        socket.send(JSON.stringify({ jd_text: jdText }))
      } catch {
        interrupt()
      }
    }

    socket.onmessage = ({ data }) => {
      try {
        const event = JSON.parse(data) as AnalysisEvent | null
        if (event?.type === 'progress' && typeof event.message === 'string') {
          onProgress(event.message)
          return
        }
        if (event?.type === 'result' && event.result && typeof event.result === 'object') {
          cleanup()
          resolve(event.result)
          return
        }
        if (event?.type === 'error' && typeof event.message === 'string') {
          fail(new Error(event.message))
          return
        }
      } catch {
        // Invalid messages are handled with the same error as unknown event types.
      }
      fail(new Error('The analysis server sent an unexpected response. Please try again.'))
    }

    socket.onerror = interrupt
    socket.onclose = interrupt
  })
}
