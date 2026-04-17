/**
 * hooks/usePWAInstall.js
 * ======================
 * Mengelola prompt "Add to Home Screen" untuk PWA.
 * Simpan beforeinstallprompt event dan ekspos fungsi install().
 */

import { useState, useEffect } from 'react'

export function usePWAInstall() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled]     = useState(false)
  const [isInstallable, setIsInstallable] = useState(false)

  useEffect(() => {
    // Cek apakah sudah diinstall (standalone mode)
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true

    if (standalone) { setIsInstalled(true); return }

    const handler = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
      setIsInstallable(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setInstallPrompt(null)
    })

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!installPrompt) return false
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setIsInstalled(true)
      setIsInstallable(false)
    }
    setInstallPrompt(null)
    return outcome === 'accepted'
  }

  return { isInstallable, isInstalled, install }
}
