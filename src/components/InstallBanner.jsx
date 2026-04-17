/**
 * components/InstallBanner.jsx
 * ============================
 * Banner "Pasang JawaChat" yang muncul saat PWA bisa diinstall.
 * Otomatis hilang setelah diinstall atau ditutup user.
 */

import React, { useState } from 'react'
import { Download, X } from 'lucide-react'
import { usePWAInstall } from '../hooks/usePWAInstall'

export default function InstallBanner() {
  const { isInstallable, install } = usePWAInstall()
  const [dismissed, setDismissed] = useState(false)

  if (!isInstallable || dismissed) return null

  return (
    <div className="
      mx-4 mb-2 px-4 py-3 rounded-xl
      bg-jawa-800/80 border border-jawa-600/50
      flex items-center gap-3 animate-fade-up
    ">
      <div className="w-8 h-8 rounded-lg bg-jawa-700 flex items-center justify-center flex-shrink-0">
        <span className="text-base">🌾</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-jawa-100">Pasang JawaChat</p>
        <p className="text-[11px] text-jawa-400 leading-snug">
          Akses langsung tanpa buka browser
        </p>
      </div>
      <button
        onClick={install}
        className="
          flex items-center gap-1.5 px-3 py-1.5 rounded-lg
          bg-jawa-600 hover:bg-jawa-500 text-white text-xs font-medium
          transition-colors flex-shrink-0
        "
      >
        <Download size={12} />
        Pasang
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="text-jawa-500 hover:text-jawa-300 flex-shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  )
}
