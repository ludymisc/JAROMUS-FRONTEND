/**
 * components/Header.jsx  (Fase 4 — updated)
 * ============================================
 * Ditambahkan:
 *   - Tombol hamburger untuk buka sidebar
 *   - Tombol debug context window (dev only)
 */

import React from 'react'
import { Menu, Wheat, Database, DatabaseZap, Cpu } from 'lucide-react'
import clsx from 'clsx'
import useChatStore, { TOPICS } from '../store/chatStore'

export default function Header({ onReset }) {
  const {
    topic, setTopic, useRag, toggleRag,
    toggleSidebar, toggleContextDebug, showContextDebug,
  } = useChatStore()

  const isDev = import.meta.env.DEV

  return (
    <header className="
      sticky top-0 z-30 pt-safe
      bg-jawa-950/85 backdrop-blur-md
      border-b border-jawa-800/50
    ">
      {/* Top row */}
      <div className="flex items-center gap-2 px-3 py-3">
        {/* Hamburger */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-jawa-400 hover:text-jawa-100 hover:bg-jawa-800 transition-all"
          aria-label="Buka riwayat"
        >
          <Menu size={18} />
        </button>

        {/* Logo */}
        <button onClick={onReset} className="flex items-center gap-2 group flex-1">
          <div className="
            w-8 h-8 rounded-lg bg-jawa-700 flex items-center justify-center
            group-hover:bg-jawa-600 transition-colors
          ">
            <Wheat size={15} className="text-padi" strokeWidth={2} />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-jawa-100 leading-none">
              JawaChat
            </p>
            <p className="text-[10px] text-jawa-500 leading-none mt-0.5">
              AI Bahasa Jawa
            </p>
          </div>
        </button>

        {/* Context debug (dev only) */}
        {isDev && (
          <button
            onClick={toggleContextDebug}
            title="Debug context window"
            className={clsx(
              'p-2 rounded-xl transition-all',
              showContextDebug
                ? 'text-padi bg-jawa-800'
                : 'text-jawa-600 hover:text-jawa-300 hover:bg-jawa-800'
            )}
          >
            <Cpu size={15} />
          </button>
        )}

        {/* RAG toggle */}
        <button
          onClick={toggleRag}
          title={useRag ? 'RAG aktif' : 'RAG nonaktif'}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
            useRag
              ? 'bg-jawa-800 border-jawa-600 text-jawa-200'
              : 'bg-transparent border-jawa-800 text-jawa-600 hover:border-jawa-700'
          )}
        >
          {useRag
            ? <DatabaseZap size={13} className="text-padi" />
            : <Database size={13} />
          }
          <span className="hidden sm:inline">{useRag ? 'RAG' : 'No RAG'}</span>
        </button>
      </div>

      {/* Topic pills */}
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto scrollbar-none">
        {TOPICS.map(t => (
          <button
            key={t.id}
            onClick={() => setTopic(t.id)}
            className={clsx(
              'topic-pill whitespace-nowrap flex-shrink-0',
              topic === t.id ? 'topic-pill-active' : 'topic-pill-inactive'
            )}
          >
            <span className="mr-1">{t.emoji}</span>
            {t.label}
          </button>
        ))}
      </div>
    </header>
  )
}
