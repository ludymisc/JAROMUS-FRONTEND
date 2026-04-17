/**
 * components/ChatInput.jsx
 * Textarea + tombol kirim / stop + hint listener.
 */

import React, { useState, useRef, useEffect } from 'react'
import { Send, Square } from 'lucide-react'
import { useChat } from '../hooks/useChat'

export default function ChatInput() {
  const [text, setText] = useState('')
  const textareaRef = useRef(null)
  const { sendMessage, stopStreaming, isLoading, isStreaming } = useChat()

  const busy = isLoading || isStreaming

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
  }, [text])

  // Terima hint dari WelcomeScreen
  useEffect(() => {
    const handler = (e) => {
      setText(e.detail)
      textareaRef.current?.focus()
    }
    window.addEventListener('jawachat:hint', handler)
    return () => window.removeEventListener('jawachat:hint', handler)
  }, [])

  const handleSubmit = () => {
    if (!text.trim() || busy) return
    sendMessage(text)
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="
      sticky bottom-0 pb-safe
      bg-gradient-to-t from-jawa-950 via-jawa-950/95 to-transparent
      px-4 pt-3 pb-4
    ">
      <div className="flex items-end gap-2 glass-card p-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={busy}
          rows={1}
          placeholder="Takon apa wae nganggo basa Jawa…"
          className="chat-input flex-1 min-h-[40px]"
          style={{ maxHeight: 120 }}
        />

        {isStreaming ? (
          <button
            onClick={stopStreaming}
            className="btn-send bg-jawa-700 hover:bg-jawa-600 flex-shrink-0"
            title="Hentikan"
          >
            <Square size={16} strokeWidth={2.5} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || busy}
            className="btn-send flex-shrink-0"
            title="Kirim (Enter)"
          >
            <Send size={16} strokeWidth={2.5} />
          </button>
        )}
      </div>
      <p className="text-center text-[10px] text-jawa-600 mt-1.5">
        Enter kirim · Shift+Enter baris baru
      </p>
    </div>
  )
}
