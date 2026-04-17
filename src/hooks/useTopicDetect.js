/**
 * hooks/useTopicDetect.js
 * =======================
 * Auto-detect topik dari teks input user,
 * lalu update store jika topik berubah.
 *
 * Dipakai di ChatInput dengan debounce 600ms.
 */

import { useEffect, useRef } from 'react'
import { detectTopic } from '../utils/langDetect'
import useChatStore from '../store/chatStore'

export function useTopicDetect(text) {
  const { topic, setTopic } = useChatStore()
  const timerRef = useRef(null)

  useEffect(() => {
    if (!text || text.length < 8) return

    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const detected = detectTopic(text)
      // Hanya auto-switch jika user belum pilih topik spesifik
      // (tetap di 'umum' berarti belum dipilih manual)
      if (topic === 'umum' && detected !== 'umum') {
        setTopic(detected)
      }
    }, 600)

    return () => clearTimeout(timerRef.current)
  }, [text])
}
