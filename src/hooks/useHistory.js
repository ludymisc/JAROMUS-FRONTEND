/**
 * hooks/useHistory.js
 * ====================
 * Ambil daftar session dari IndexedDB untuk ditampilkan di sidebar.
 * Mendukung: load session, delete session, search judul.
 */

import { useState, useEffect, useCallback } from 'react'
import useChatStore from '../store/chatStore'
import {
  getAllSessions, getSessionMessages, deleteSession,
  createSession, clearAll,
} from '../utils/db'

export function useHistory() {
  const [sessions, setSessions]   = useState([])
  const [loading, setLoading]     = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const { sessionId, topic } = useChatStore()

  // Load semua sessions dari IndexedDB
  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const all = await getAllSessions()
      setSessions(all)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  // Buka session lama — load pesannya ke store
  const openSession = useCallback(async (sid) => {
    const msgs = await getSessionMessages(sid)
    useChatStore.getState().loadSession(sid, msgs)
  }, [])

  // Hapus session
  const removeSession = useCallback(async (sid) => {
    await deleteSession(sid)
    // Kalau yang dihapus adalah session aktif, buat baru
    if (sid === useChatStore.getState().sessionId) {
      const newId = await createSession(topic)
      useChatStore.getState().resetSession()
      useChatStore.setState({ sessionId: newId })
    }
    await refresh()
  }, [topic, refresh])

  // Hapus semua history
  const clearHistory = useCallback(async () => {
    await clearAll()
    const newId = await createSession(topic)
    useChatStore.getState().resetSession()
    useChatStore.setState({ sessionId: newId })
    await refresh()
  }, [topic, refresh])

  // Filter berdasarkan search
  const filtered = sessions.filter(s =>
    !searchQuery || s.title?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Group: Hari ini, Kemarin, Minggu lalu, Lebih lama
  const grouped = groupByDate(filtered)

  return {
    sessions: filtered,
    grouped,
    loading,
    searchQuery,
    setSearchQuery,
    openSession,
    removeSession,
    clearHistory,
    refresh,
    activeSessionId: sessionId,
  }
}

// ── Grouping helper ────────────────────────────────────────────────────────

function groupByDate(sessions) {
  const now   = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 86400000)
  const weekAgo   = new Date(today.getTime() - 7 * 86400000)

  const groups = { today: [], yesterday: [], week: [], older: [] }

  for (const s of sessions) {
    const d = new Date(s.createdAt)
    if (d >= today)           groups.today.push(s)
    else if (d >= yesterday)  groups.yesterday.push(s)
    else if (d >= weekAgo)    groups.week.push(s)
    else                      groups.older.push(s)
  }

  return [
    { label: 'Dina iki',   items: groups.today },
    { label: 'Wingi',      items: groups.yesterday },
    { label: 'Minggu iki', items: groups.week },
    { label: 'Lawas',      items: groups.older },
  ].filter(g => g.items.length > 0)
}
