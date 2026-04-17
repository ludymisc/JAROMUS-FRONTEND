import React from 'react'
import { AlertTriangle, X } from 'lucide-react'
import useChatStore from '../store/chatStore'

export default function ErrorBanner() {
  const { error, clearError } = useChatStore()
  if (!error) return null

  return (
    <div className="mx-4 mb-2 px-4 py-2.5 rounded-xl bg-red-950/60 border border-red-800/50 flex items-start gap-2 animate-fade-in">
      <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
      <p className="text-xs text-red-300 flex-1 leading-snug">{error}</p>
      <button onClick={clearError} className="text-red-500 hover:text-red-300 flex-shrink-0">
        <X size={13} />
      </button>
    </div>
  )
}
