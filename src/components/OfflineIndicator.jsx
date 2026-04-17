/**
 * components/OfflineIndicator.jsx
 * Tampilkan banner kecil saat koneksi offline.
 * Service Worker masih bisa serve halaman dari cache.
 */

import React, { useState, useEffect } from 'react'
import { WifiOff, Wifi } from 'lucide-react'

export default function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [showOnline, setShowOnline] = useState(false)

  useEffect(() => {
    const goOffline = () => setIsOffline(true)
    const goOnline  = () => {
      setIsOffline(false)
      setShowOnline(true)
      setTimeout(() => setShowOnline(false), 2500)
    }

    window.addEventListener('offline', goOffline)
    window.addEventListener('online',  goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online',  goOnline)
    }
  }, [])

  if (!isOffline && !showOnline) return null

  return (
    <div className={`
      mx-4 mb-1 px-3 py-2 rounded-lg flex items-center gap-2 text-xs
      animate-fade-in transition-all
      ${isOffline
        ? 'bg-yellow-950/70 border border-yellow-700/40 text-yellow-300'
        : 'bg-jawa-900/70 border border-jawa-700/40 text-jawa-300'
      }
    `}>
      {isOffline
        ? <><WifiOff size={12} /> Offline — riwayat chat tetap bisa diakses</>
        : <><Wifi size={12} className="text-jawa-400" /> Sambungan pulih</>
      }
    </div>
  )
}
