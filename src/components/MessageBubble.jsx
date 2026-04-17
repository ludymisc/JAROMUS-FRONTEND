/**
 * components/MessageBubble.jsx
 * Tampilkan satu pesan (user atau bot) + sources opsional.
 */

import React, { useState } from 'react'
import clsx from 'clsx'
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react'
import useChatStore from '../store/chatStore'

function SourcesPanel({ sources }) {
  if (!sources?.length) return null
  return (
    <div className="mt-2 pt-2 border-t border-jawa-700/40 space-y-1">
      <p className="text-[10px] text-jawa-500 uppercase tracking-wide mb-1.5">Sumber referensi</p>
      {sources.map((s, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <BookOpen size={11} className="text-soil-400 mt-0.5 flex-shrink-0" />
          <div>
            <span className="source-chip">{s.source}</span>
            <span className="ml-1.5 text-[11px] text-jawa-500">
              {Math.round(s.score * 100)}% relevan
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function MessageBubble({ message }) {
  const { showSources } = useChatStore()
  const [expanded, setExpanded] = useState(false)
  const isUser = message.role === 'user'
  const hasSources = message.sources?.length > 0

  return (
    <div className={clsx(
      'flex w-full animate-fade-up',
      isUser ? 'justify-end' : 'justify-start'
    )}>
      {/* Avatar bot */}
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-jawa-800 border border-jawa-700 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
          <span className="text-xs">🌾</span>
        </div>
      )}

      <div className={isUser ? 'bubble-user' : 'bubble-bot'}>
        {/* Konten pesan */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </p>

        {/* Meta: token + toggle sources */}
        <div className="flex items-center justify-between mt-2 gap-2">
          <span className="text-[10px] text-jawa-500/70">
            {new Date(message.timestamp).toLocaleTimeString('id-ID', {
              hour: '2-digit', minute: '2-digit'
            })}
            {message.tokens > 0 && ` · ${message.tokens} tok`}
          </span>

          {hasSources && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1 text-[10px] text-soil-400 hover:text-soil-300 transition-colors"
            >
              {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              {message.sources.length} sumber
            </button>
          )}
        </div>

        {/* Sources panel */}
        {hasSources && (showSources || expanded) && (
          <SourcesPanel sources={message.sources} />
        )}
      </div>
    </div>
  )
}
