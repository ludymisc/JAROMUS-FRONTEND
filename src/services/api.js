/**
 * services/api.js
 * ===============
 * Layer komunikasi ke JawaChat backend (Fase 2).
 * Mendukung: chat biasa, streaming SSE, ingest dokumen.
 *
 * Base URL: /api → diproxy Vite ke http://localhost:8000
 * (di production, ganti BASE_URL ke URL backend yang deploy)
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

// ── Helpers ─────────────────────────────────────────────────────────────────

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

// ── Health ───────────────────────────────────────────────────────────────────

export async function checkHealth() {
  const res = await fetch(`${BASE_URL}/health`)
  return handleResponse(res)
}

// ── Chat (non-streaming) ─────────────────────────────────────────────────────

/**
 * @param {string} message
 * @param {Array}  history  - [{ role, content }, ...]
 * @param {string} topic    - 'umum' | 'pertanian' | 'kesehatan' | 'pendidikan'
 * @param {boolean} useRag
 * @returns {Promise<{ answer, sources, tokens_used, rag_used, turn }>}
 */
export async function sendChat({ message, history = [], topic = 'umum', useRag = true }) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, topic, use_rag: useRag }),
  })
  return handleResponse(res)
}

// ── Chat Streaming (SSE) ──────────────────────────────────────────────────────

/**
 * Streaming chat — panggil onToken setiap ada token baru,
 * panggil onSources waktu sources diterima, onDone waktu selesai.
 *
 * @param {object}   params
 * @param {Function} onToken    - (token: string) => void
 * @param {Function} onSources  - (sources: Array) => void
 * @param {Function} onDone     - () => void
 * @param {Function} onError    - (err: Error) => void
 * @returns {AbortController} — panggil .abort() untuk cancel
 */
export function streamChat({ message, history = [], topic = 'umum', useRag = true },
                            { onToken, onSources, onDone, onError }) {
  const controller = new AbortController()

  ;(async () => {
    try {
      const res = await fetch(`${BASE_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({ message, history, topic, use_rag: useRag }),
        signal: controller.signal,
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() // sisa belum lengkap

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') { onDone?.(); return }

          try {
            const parsed = JSON.parse(data)
            if (parsed.type === 'token') onToken?.(parsed.content)
            if (parsed.type === 'sources') onSources?.(parsed.sources)
          } catch { /* partial JSON, skip */ }
        }
      }
      onDone?.()
    } catch (err) {
      if (err.name !== 'AbortError') onError?.(err)
    }
  })()

  return controller
}

// ── Ingest ────────────────────────────────────────────────────────────────────

/**
 * @param {Array<{ content, source, topic }>} documents
 */
export async function ingestDocuments(documents) {
  const res = await fetch(`${BASE_URL}/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ documents }),
  })
  return handleResponse(res)
}
