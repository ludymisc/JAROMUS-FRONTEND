/**
 * components/ChatMessages.jsx
 * Daftar pesan + streaming bubble + auto-scroll.
 */

import React, { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

// Pesan selamat datang
function WelcomeScreen() {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 pb-8 text-center animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-jawa-800 border border-jawa-700 flex items-center justify-center mb-5">
        <span className="text-3xl">🌾</span>
      </div>
      <h2 className="font-display text-xl font-semibold text-jawa-100 mb-2">
        Sugeng rawuh!
      </h2>
      <p className="text-sm text-jawa-400 leading-relaxed max-w-xs">
        JawaChat siap mbantu sampeyan. Takon apa wae babagan pertanian,
        kesehatan, pendidikan, utawa informasi umum.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 w-full max-w-xs">
        {[
          'Piye cara tanam padi?',
          'Apa manfaate turu sing cukup?',
          'Tips sinau sing efektif piye?',
          'Pupuk organik iku apa?',
        ].map((hint, i) => (
          <button
            key={i}
            onClick={() => {
              // Dispatch ke ChatInput via custom event
              window.dispatchEvent(new CustomEvent('jawachat:hint', { detail: hint }))
            }}
            className="
              text-left px-3 py-2.5 rounded-xl text-xs text-jawa-300
              bg-jawa-900/60 border border-jawa-800/60
              hover:border-jawa-600 hover:text-jawa-100 hover:bg-jawa-800/60
              transition-all duration-200 leading-snug
            "
          >
            {hint}
          </button>
        ))}
      </div>
    </div>
  )
}

// Bubble streaming (real-time)
function StreamingBubble({ text }) {
  if (!text) return null
  return (
    <div className="flex justify-start animate-fade-in">
      <div className="w-7 h-7 rounded-lg bg-jawa-800 border border-jawa-700 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
        <span className="text-xs">🌾</span>
      </div>
      <div className="bubble-bot">
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
          {text}
          <span className="inline-block w-0.5 h-4 bg-jawa-400 ml-0.5 animate-pulse" />
        </p>
      </div>
    </div>
  )
}

export default function ChatMessages({ messages, isLoading, isStreaming, streamBuffer }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, streamBuffer])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
      {messages.length === 0 && !isLoading ? (
        <WelcomeScreen />
      ) : (
        <>
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {/* Streaming in progress */}
          {isStreaming && <StreamingBubble text={streamBuffer} />}

          {/* Loading (fallback non-streaming) */}
          {isLoading && !isStreaming && <TypingIndicator />}
        </>
      )}
      <div ref={bottomRef} />
    </div>
  )
}
