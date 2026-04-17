/**
 * components/Sidebar.jsx
 * =======================
 * Sidebar riwayat percakapan — slide in dari kiri.
 *
 * Fitur:
 *   - Daftar session dikelompokkan per hari
 *   - Search judul percakapan
 *   - Buka / hapus session
 *   - Tombol "Percakapan baru"
 *   - Hapus semua history
 */

import React, { useState } from 'react'
import { X, Search, Trash2, Plus, MessageSquare, Clock, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'
import useChatStore from '../store/chatStore'
import { useHistory } from '../hooks/useHistory'
import { createSession } from '../utils/db'

// ── Topic badge ────────────────────────────────────────────────────────────
const TOPIC_COLORS = {
  pertanian:  'bg-green-900/60 text-green-300 border-green-700/40',
  kesehatan:  'bg-blue-900/60 text-blue-300 border-blue-700/40',
  pendidikan: 'bg-amber-900/60 text-amber-300 border-amber-700/40',
  umum:       'bg-jawa-900/60 text-jawa-400 border-jawa-700/40',
}
const TOPIC_EMOJI = { pertanian: '🌾', kesehatan: '🏥', pendidikan: '📚', umum: '💬' }

function SessionItem({ session, isActive, onOpen, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const fmt = new Date(session.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className={clsx(
      'group relative flex items-start gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer',
      'transition-all duration-150',
      isActive
        ? 'bg-jawa-700/50 border border-jawa-600/50'
        : 'hover:bg-jawa-800/50 border border-transparent hover:border-jawa-700/30'
    )}
      onClick={() => !confirmDelete && onOpen(session.id)}
    >
      {/* Icon */}
      <div className={clsx(
        'w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 text-sm',
        'bg-jawa-800 border border-jawa-700/50'
      )}>
        {TOPIC_EMOJI[session.topic] || '💬'}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={clsx(
          'text-xs font-medium truncate leading-snug',
          isActive ? 'text-jawa-100' : 'text-jawa-200'
        )}>
          {session.title || 'Percakapan baru'}
        </p>
        <p className="text-[10px] text-jawa-500 mt-0.5 flex items-center gap-1">
          <Clock size={9} />
          {fmt}
        </p>
      </div>

      {/* Delete button */}
      {confirmDelete ? (
        <div className="flex gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onDelete(session.id)}
            className="p-1 rounded-md bg-red-800/70 text-red-300 hover:bg-red-700/70 text-[10px] px-1.5"
          >
            Hapus
          </button>
          <button
            onClick={() => setConfirmDelete(false)}
            className="p-1 rounded-md bg-jawa-700 text-jawa-300 hover:bg-jawa-600 text-[10px] px-1.5"
          >
            Batal
          </button>
        </div>
      ) : (
        <button
          onClick={e => { e.stopPropagation(); setConfirmDelete(true) }}
          className="
            opacity-0 group-hover:opacity-100 flex-shrink-0
            p-1 rounded-md text-jawa-500 hover:text-red-400
            hover:bg-red-950/50 transition-all
          "
        >
          <Trash2 size={12} />
        </button>
      )}
    </div>
  )
}

// ── Main Sidebar ───────────────────────────────────────────────────────────

export default function Sidebar() {
  const { sidebarOpen, closeSidebar, topic } = useChatStore()
  const {
    grouped, loading, searchQuery, setSearchQuery,
    openSession, removeSession, clearHistory, activeSessionId,
  } = useHistory()

  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const handleNewChat = async () => {
    const newId = await createSession(topic)
    useChatStore.getState().resetSession()
    useChatStore.setState({ sessionId: newId })
    closeSidebar()
  }

  const handleOpen = async (sid) => {
    await openSession(sid)
  }

  return (
    <>
      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-jawa-950/60 backdrop-blur-sm"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar panel */}
      <aside className={clsx(
        'fixed top-0 left-0 h-full z-50',
        'w-72 flex flex-col',
        'bg-jawa-950/95 backdrop-blur-xl',
        'border-r border-jawa-800/60',
        'transition-transform duration-300 ease-in-out',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-safe pb-0 py-4 border-b border-jawa-800/50">
          <div className="flex items-center gap-2">
            <MessageSquare size={15} className="text-jawa-400" />
            <span className="text-sm font-medium text-jawa-100">Riwayat</span>
          </div>
          <button
            onClick={closeSidebar}
            className="p-1.5 rounded-lg text-jawa-500 hover:text-jawa-200 hover:bg-jawa-800 transition-all"
          >
            <X size={15} />
          </button>
        </div>

        {/* New chat button */}
        <div className="px-3 py-3">
          <button
            onClick={handleNewChat}
            className="
              w-full flex items-center justify-center gap-2
              py-2.5 rounded-xl text-sm font-medium
              bg-jawa-700 hover:bg-jawa-600 text-jawa-100
              border border-jawa-600/50
              transition-all duration-150 active:scale-[0.98]
            "
          >
            <Plus size={14} />
            Percakapan Baru
          </button>
        </div>

        {/* Search */}
        <div className="px-3 pb-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-jawa-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Golèk percakapan…"
              className="
                w-full bg-jawa-900/60 border border-jawa-700/50 rounded-lg
                pl-8 pr-3 py-2 text-xs text-jawa-200 placeholder-jawa-600
                focus:outline-none focus:border-jawa-500
                transition-colors
              "
            />
          </div>
        </div>

        {/* Session list */}
        <div className="flex-1 overflow-y-auto px-3 pb-2 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 rounded-full border-2 border-jawa-600 border-t-jawa-300 animate-spin" />
            </div>
          ) : grouped.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare size={24} className="text-jawa-700 mb-2" />
              <p className="text-xs text-jawa-600">
                {searchQuery ? 'Ora ketemu' : 'Durung ana riwayat'}
              </p>
            </div>
          ) : (
            grouped.map(group => (
              <div key={group.label}>
                <p className="text-[10px] font-medium text-jawa-600 uppercase tracking-wider px-1 mb-1.5">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map(s => (
                    <SessionItem
                      key={s.id}
                      session={s}
                      isActive={s.id === activeSessionId}
                      onOpen={handleOpen}
                      onDelete={removeSession}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: clear all */}
        <div className="px-3 py-3 border-t border-jawa-800/50">
          {showClearConfirm ? (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-950/50 border border-red-800/40">
              <AlertTriangle size={13} className="text-red-400 flex-shrink-0" />
              <p className="text-[11px] text-red-300 flex-1">Hapus kabeh?</p>
              <button
                onClick={() => { clearHistory(); setShowClearConfirm(false) }}
                className="text-[11px] px-2 py-1 rounded-md bg-red-800/70 text-red-200 hover:bg-red-700"
              >
                Ya
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="text-[11px] px-2 py-1 rounded-md bg-jawa-700 text-jawa-300"
              >
                Ora
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="
                w-full flex items-center justify-center gap-1.5 py-2 rounded-xl
                text-xs text-jawa-600 hover:text-red-400
                hover:bg-red-950/30 border border-transparent hover:border-red-900/40
                transition-all
              "
            >
              <Trash2 size={12} />
              Hapus kabeh riwayat
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
