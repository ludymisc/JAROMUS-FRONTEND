/**
 * hooks/useChat.js  (Fase 4 — updated)
 * ======================================
 * Perubahan dari Fase 3:
 *   - getApiHistory() sekarang memanggil context window manager
 *   - Kirim currentQuery ke getApiHistory agar budget lebih akurat
 */

import { useCallback, useRef } from 'react'
import useChatStore from '../store/chatStore'
import { streamChat, sendChat } from '../services/api'
import { db, updateSessionTitle } from '../utils/db'

export function useChat() {
  const store = useChatStore
  const abortRef = useRef(null)

  const {
    messages, topic, useRag, isLoading, isStreaming, streamBuffer, error, sessionId,
  } = useChatStore()

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading || isStreaming) return

    const userMsg = { role: 'user', content: text.trim() }

    // Pakai context window manager — kirim query agar budget lebih akurat
    const history = useChatStore.getState().getApiHistory(text)

    store.setState({ isLoading: true, error: null })
    useChatStore.getState().addMessage(userMsg)

    await db.messages.add({
      ...userMsg, id: Date.now(),
      timestamp: new Date().toISOString(), sessionId,
    }).catch(() => {})

    if (messages.length === 0 && sessionId) {
      updateSessionTitle(sessionId, text).catch(() => {})
    }

    let sources = []
    store.setState({ isLoading: false, isStreaming: true, streamBuffer: '' })

    abortRef.current = streamChat(
      { message: text, history, topic, useRag },
      {
        onSources: (s) => { sources = s },
        onToken:   (token) => useChatStore.getState().appendStream(token),
        onDone:    () => useChatStore.getState().commitStream(sources),
        onError:   async (err) => {
          console.warn('Streaming gagal, fallback ke non-streaming:', err.message)
          store.setState({ isStreaming: false, streamBuffer: '' })
          try {
            const res = await sendChat({ message: text, history, topic, useRag })
            useChatStore.getState().addMessage({
              role: 'assistant', content: res.answer,
              sources: res.sources || [], tokens: res.tokens_used,
            })
          } catch (fe) {
            store.setState({
              error: `Ora bisa nyambung: ${fe.message}`,
              isLoading: false, isStreaming: false,
            })
          }
        },
      }
    )
  }, [isLoading, isStreaming, topic, useRag, sessionId, messages.length])

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort()
    useChatStore.getState().commitStream()
  }, [])

  return {
    messages, streamBuffer, isLoading, isStreaming, error,
    sendMessage, stopStreaming,
  }
}
