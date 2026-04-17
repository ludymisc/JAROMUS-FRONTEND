/**
 * components/ContextDebugOverlay.jsx
 * ====================================
 * Overlay debug untuk melihat penggunaan context window secara real-time.
 * Muncul hanya jika showContextDebug = true di store.
 *
 * Berguna saat development untuk memastikan context window manager
 * tidak mengirim terlalu banyak / terlalu sedikit pesan ke API.
 */

import React from 'react'
import { X, Cpu } from 'lucide-react'
import useChatStore from '../store/chatStore'

export default function ContextDebugOverlay() {
  const { messages, showContextDebug, toggleContextDebug } = useChatStore()

  if (!showContextDebug) return null

  const stats = useChatStore.getState().getContextStats('')
  const pct   = parseInt(stats.budgetUsed)

  const barColor = pct > 85 ? 'bg-red-500' : pct > 60 ? 'bg-yellow-500' : 'bg-jawa-500'

  return (
    <div className="
      fixed bottom-28 right-4 z-50 w-56
      bg-jawa-900/95 backdrop-blur-md border border-jawa-700/60
      rounded-2xl p-3.5 shadow-xl
      animate-fade-in
    ">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <Cpu size={12} className="text-padi" />
          <span className="text-[11px] font-medium text-jawa-200">Context Window</span>
        </div>
        <button onClick={toggleContextDebug} className="text-jawa-500 hover:text-jawa-300">
          <X size={13} />
        </button>
      </div>

      {/* Token bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-jawa-500 mb-1">
          <span>Token dipakai</span>
          <span className={pct > 85 ? 'text-red-400' : 'text-jawa-300'}>
            {stats.estimatedTokens.toLocaleString()} / 6,000
          </span>
        </div>
        <div className="h-1.5 bg-jawa-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
        <p className="text-[10px] text-jawa-500 mt-1 text-right">{stats.budgetUsed} budget</p>
      </div>

      {/* Stats */}
      <div className="space-y-1.5">
        {[
          ['Total pesan',    stats.totalMessages],
          ['Dikirim ke API', stats.selectedMessages],
          ['Pesan dipangkas', stats.totalMessages - stats.selectedMessages],
        ].map(([label, val]) => (
          <div key={label} className="flex justify-between">
            <span className="text-[10px] text-jawa-500">{label}</span>
            <span className={`text-[10px] font-mono ${
              label === 'Pesan dipangkas' && val > 0 ? 'text-yellow-400' : 'text-jawa-300'
            }`}>
              {val}
            </span>
          </div>
        ))}
      </div>

      {pct > 85 && (
        <p className="mt-2.5 text-[10px] text-red-400 bg-red-950/40 rounded-lg px-2 py-1.5 leading-snug">
          ⚠ Context hampir penuh. Pesan lama mulai dipangkas.
        </p>
      )}
    </div>
  )
}
