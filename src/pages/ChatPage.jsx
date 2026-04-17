/**
 * pages/ChatPage.jsx  (Fase 4 — updated)
 * =========================================
 * Ditambahkan:
 *   - <Sidebar /> untuk history
 *   - <ContextDebugOverlay /> untuk dev debug
 *   - Gesture swipe kanan untuk buka sidebar (mobile)
 */

import React, { useEffect, useRef } from 'react'
import Header from '../components/Header'
import ChatMessages from '../components/ChatMessages'
import ChatInput from '../components/ChatInput'
import ErrorBanner from '../components/ErrorBanner'
import InstallBanner from '../components/InstallBanner'
import OfflineIndicator from '../components/OfflineIndicator'
import Sidebar from '../components/Sidebar'
import ContextDebugOverlay from '../components/ContextDebugOverlay'
import useChatStore from '../store/chatStore'
import { createSession } from '../utils/db'
import { useChat } from '../hooks/useChat'

export default function ChatPage() {
  const { sessionId, resetSession, topic, toggleSidebar } = useChatStore()
  const { messages, isLoading, isStreaming, streamBuffer } = useChat()
  const touchStartX = useRef(null)

  // Buat session baru jika belum ada
  useEffect(() => {
    if (!sessionId) {
      createSession(topic).then(id => useChatStore.setState({ sessionId: id }))
    }
  }, [sessionId])

  const handleReset = async () => {
    const newId = await createSession(useChatStore.getState().topic)
    useChatStore.setState({ sessionId: newId })
    resetSession()
  }

  // Swipe kanan dari tepi kiri untuk buka sidebar (mobile UX)
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (touchStartX.current < 24 && dx > 60) toggleSidebar()
    touchStartX.current = null
  }

  return (
    <>
      <Sidebar />

      <div
        className="flex flex-col h-[100dvh] w-full max-w-2xl mx-auto relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Background radial glow */}
        <div className="
          absolute top-0 left-1/2 -translate-x-1/2
          w-96 h-96 rounded-full pointer-events-none
          bg-jawa-800/10 blur-3xl
        " />

        <Header onReset={handleReset} />

        <ChatMessages
          messages={messages}
          isLoading={isLoading}
          isStreaming={isStreaming}
          streamBuffer={streamBuffer}
        />

        <div className="space-y-1.5">
          <ErrorBanner />
          <OfflineIndicator />
          <InstallBanner />
        </div>

        <ChatInput />
      </div>

      {/* Debug overlay — hanya muncul di mode dev jika diaktifkan */}
      <ContextDebugOverlay />
    </>
  )
}
