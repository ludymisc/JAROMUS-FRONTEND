/**
 * store/chatStore.js  (Fase 4 — updated)
 * ========================================
 * Ditambahkan:
 *   - sidebarOpen state
 *   - activeSessionId (session yang sedang dibuka dari sidebar)
 *   - getApiHistory() sekarang pakai buildContextWindow()
 *   - contextStats untuk debug overlay
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { db } from '../utils/db'
import { buildContextWindow, contextWindowStats } from '../utils/contextWindow'

export const TOPICS = [
  { id: 'umum',       label: 'Umum',       emoji: '💬' },
  { id: 'pertanian',  label: 'Pertanian',  emoji: '🌾' },
  { id: 'kesehatan',  label: 'Kesehatan',  emoji: '🏥' },
  { id: 'pendidikan', label: 'Pendidikan', emoji: '📚' },
]

const useChatStore = create(
  persist(
    (set, get) => ({
      // ── Chat state ────────────────────────────────────────────────────
      messages:     [],
      topic:        'umum',
      isLoading:    false,
      isStreaming:  false,
      streamBuffer: '',
      error:        null,
      sessionId:    null,
      useRag:       true,
      showSources:  false,

      // ── Fase 4: Sidebar + context ─────────────────────────────────────
      sidebarOpen:  false,
      showContextDebug: false,   // debug overlay token usage

      // ── Actions ───────────────────────────────────────────────────────
      setTopic:           (topic)   => set({ topic }),
      toggleRag:          ()        => set(s => ({ useRag: !s.useRag })),
      toggleSources:      ()        => set(s => ({ showSources: !s.showSources })),
      clearError:         ()        => set({ error: null }),
      toggleSidebar:      ()        => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      closeSidebar:       ()        => set({ sidebarOpen: false }),
      toggleContextDebug: ()        => set(s => ({ showContextDebug: !s.showContextDebug })),

      addMessage: (msg) => set(s => ({
        messages: [...s.messages, { id: Date.now(), timestamp: new Date().toISOString(), ...msg }]
      })),

      appendStream: (token) => set(s => ({ streamBuffer: s.streamBuffer + token })),

      commitStream: (sources = [], tokens = 0) => set(s => {
        const msg = {
          id: Date.now(), role: 'assistant',
          content: s.streamBuffer, sources, tokens,
          timestamp: new Date().toISOString(),
        }
        db.messages.add({ ...msg, sessionId: s.sessionId }).catch(() => {})
        return { messages: [...s.messages, msg], streamBuffer: '', isStreaming: false }
      }),

      resetSession: () => set({
        messages: [], streamBuffer: '', error: null, sessionId: null
      }),

      loadSession: (sessionId, messages) => set({
        sessionId, messages, streamBuffer: '', error: null, sidebarOpen: false
      }),

      // ── Context window ────────────────────────────────────────────────
      /** Kembalikan history yang sudah dipilih context window manager */
      getApiHistory: (currentQuery = '') => {
        return buildContextWindow(get().messages, currentQuery)
      },

      /** Info debug token usage */
      getContextStats: (currentQuery = '') => {
        return contextWindowStats(get().messages, currentQuery)
      },
    }),
    {
      name: 'jawachat-store-v4',
      partialize: s => ({
        topic: s.topic, useRag: s.useRag,
        showSources: s.showSources, showContextDebug: s.showContextDebug,
      }),
    }
  )
)

export default useChatStore
